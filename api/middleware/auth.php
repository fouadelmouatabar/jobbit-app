<?php
require_once 'vendor/autoload.php';
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware {
    private static $jwt_secret = 'your-secret-key'; // In production, use environment variable
    
    public static function generateToken($user) {
        $payload = [
            'user_id' => $user['id'],
            'email' => $user['email'],
            'role' => $user['role'],
            'iat' => time(),
            'exp' => time() + (24 * 60 * 60) // 24 hours
        ];
        
        return JWT::encode($payload, self::$jwt_secret, 'HS256');
    }
    
    public static function verifyToken($token) {
        try {
            $decoded = JWT::decode($token, new Key(self::$jwt_secret, 'HS256'));
            return (array) $decoded;
        } catch (Exception $e) {
            return false;
        }
    }
    
    public static function authenticate() {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        
        if (!$authHeader || !preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            http_response_code(401);
            echo json_encode(['message' => 'Access token required']);
            exit();
        }
        
        $token = $matches[1];
        $user = self::verifyToken($token);
        
        if (!$user) {
            http_response_code(403);
            echo json_encode(['message' => 'Invalid token']);
            exit();
        }
        
        return $user;
    }
    
    public static function requireRole($role) {
        $user = self::authenticate();
        
        if ($user['role'] !== $role) {
            http_response_code(403);
            echo json_encode(['message' => 'Insufficient permissions']);
            exit();
        }
        
        return $user;
    }
}

function hashPassword($password) {
    return password_hash($password, PASSWORD_DEFAULT);
}

function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}
?>