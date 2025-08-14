<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleUpdateUserProfile() {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    $input = json_decode(file_get_contents('php://input'), true);
    
    try {
        $stmt = $db->prepare("
            UPDATE users SET 
                first_name = ?, last_name = ?, phone = ?, location = ?, bio = ?,
                skills = ?, experience = ?, company = ?, company_description = ?, avatar = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        
        $stmt->execute([
            $input['firstName'] ?? '',
            $input['lastName'] ?? '',
            $input['phone'] ?? null,
            $input['location'] ?? null,
            $input['bio'] ?? null,
            isset($input['skills']) ? json_encode($input['skills']) : null,
            $input['experience'] ?? null,
            $input['company'] ?? null,
            $input['companyDescription'] ?? null,
            $input['avatar'] ?? null,
            $user['user_id']
        ]);
        
        // Get updated user
        $stmt = $db->prepare("SELECT id, email, first_name, last_name, role, phone, location, bio, skills, experience, company, company_description, avatar, created_at FROM users WHERE id = ?");
        $stmt->execute([$user['user_id']]);
        $updatedUser = $stmt->fetch();
        
        echo json_encode([
            'id' => (int)$updatedUser['id'],
            'email' => $updatedUser['email'],
            'firstName' => $updatedUser['first_name'],
            'lastName' => $updatedUser['last_name'],
            'role' => $updatedUser['role'],
            'phone' => $updatedUser['phone'],
            'location' => $updatedUser['location'],
            'bio' => $updatedUser['bio'],
            'skills' => $updatedUser['skills'] ? json_decode($updatedUser['skills'], true) : [],
            'experience' => $updatedUser['experience'],
            'company' => $updatedUser['company'],
            'companyDescription' => $updatedUser['company_description'],
            'avatar' => $updatedUser['avatar'],
            'createdAt' => $updatedUser['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to update profile', 'error' => $e->getMessage()]);
    }
}

function handleGetUser($userId) {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT id, email, first_name, last_name, role, phone, location, bio, skills, experience, company, company_description, avatar, created_at FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        
        if (!$user) {
            http_response_code(404);
            echo json_encode(['message' => 'User not found']);
            return;
        }
        
        echo json_encode([
            'id' => (int)$user['id'],
            'email' => $user['email'],
            'firstName' => $user['first_name'],
            'lastName' => $user['last_name'],
            'role' => $user['role'],
            'phone' => $user['phone'],
            'location' => $user['location'],
            'bio' => $user['bio'],
            'skills' => $user['skills'] ? json_decode($user['skills'], true) : [],
            'experience' => $user['experience'],
            'company' => $user['company'],
            'companyDescription' => $user['company_description'],
            'avatar' => $user['avatar'],
            'createdAt' => $user['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch user', 'error' => $e->getMessage()]);
    }
}
?>