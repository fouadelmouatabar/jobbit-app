<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleAuthRegister() {
    global $db;
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate input
    if (!$input['email'] || !$input['password'] || !$input['firstName'] || !$input['lastName'] || !$input['role']) {
        http_response_code(400);
        echo json_encode(['message' => 'Missing required fields']);
        return;
    }
    
    // Validate email format
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['message' => 'Invalid email format']);
        return;
    }
    
    // Validate password length
    if (strlen($input['password']) < 6) {
        http_response_code(400);
        echo json_encode(['message' => 'Password must be at least 6 characters']);
        return;
    }
    
    // Validate role
    if (!in_array($input['role'], ['job_seeker', 'employer'])) {
        http_response_code(400);
        echo json_encode(['message' => 'Invalid role']);
        return;
    }
    
    try {
        // Check if user already exists
        $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$input['email']]);
        
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['message' => 'User already exists']);
            return;
        }
        
        // Hash password
        $hashedPassword = hashPassword($input['password']);
        
        // Insert user
        $stmt = $db->prepare("
            INSERT INTO users (email, password, first_name, last_name, role, phone, location, company, company_description) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['email'],
            $hashedPassword,
            $input['firstName'],
            $input['lastName'],
            $input['role'],
            $input['phone'] ?? null,
            $input['location'] ?? null,
            $input['company'] ?? null,
            $input['companyDescription'] ?? null
        ]);
        
        $userId = $db->lastInsertId();
        
        // Get the created user
        $stmt = $db->prepare("SELECT id, email, first_name, last_name, role, phone, location, company, company_description, avatar, created_at FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        
        // Generate token
        $token = AuthMiddleware::generateToken($user);
        
        http_response_code(201);
        echo json_encode([
            'user' => [
                'id' => (int)$user['id'],
                'email' => $user['email'],
                'firstName' => $user['first_name'],
                'lastName' => $user['last_name'],
                'role' => $user['role'],
                'phone' => $user['phone'],
                'location' => $user['location'],
                'company' => $user['company'],
                'companyDescription' => $user['company_description'],
                'avatar' => $user['avatar'],
                'createdAt' => $user['created_at']
            ],
            'token' => $token
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Registration failed', 'error' => $e->getMessage()]);
    }
}

function handleAuthLogin() {
    global $db;
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input['email'] || !$input['password']) {
        http_response_code(400);
        echo json_encode(['message' => 'Email and password required']);
        return;
    }
    
    try {
        // Get user by email
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$input['email']]);
        $user = $stmt->fetch();
        
        if (!$user || !verifyPassword($input['password'], $user['password'])) {
            http_response_code(401);
            echo json_encode(['message' => 'Invalid credentials']);
            return;
        }
        
        // Generate token
        $token = AuthMiddleware::generateToken($user);
        
        echo json_encode([
            'user' => [
                'id' => (int)$user['id'],
                'email' => $user['email'],
                'firstName' => $user['first_name'],
                'lastName' => $user['last_name'],
                'role' => $user['role'],
                'phone' => $user['phone'],
                'location' => $user['location'],
                'company' => $user['company'],
                'companyDescription' => $user['company_description'],
                'avatar' => $user['avatar'],
                'createdAt' => $user['created_at']
            ],
            'token' => $token
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Login failed', 'error' => $e->getMessage()]);
    }
}

function handleAuthMe() {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    
    try {
        // Get fresh user data
        $stmt = $db->prepare("SELECT id, email, first_name, last_name, role, phone, location, company, company_description, avatar, created_at FROM users WHERE id = ?");
        $stmt->execute([$user['user_id']]);
        $userData = $stmt->fetch();
        
        if (!$userData) {
            http_response_code(404);
            echo json_encode(['message' => 'User not found']);
            return;
        }
        
        echo json_encode([
            'id' => (int)$userData['id'],
            'email' => $userData['email'],
            'firstName' => $userData['first_name'],
            'lastName' => $userData['last_name'],
            'role' => $userData['role'],
            'phone' => $userData['phone'],
            'location' => $userData['location'],
            'company' => $userData['company'],
            'companyDescription' => $userData['company_description'],
            'avatar' => $userData['avatar'],
            'createdAt' => $userData['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to get user data', 'error' => $e->getMessage()]);
    }
}
?>