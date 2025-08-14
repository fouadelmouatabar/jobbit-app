<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleGetConversations() {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    
    try {
        $stmt = $db->prepare("
            SELECT c.*, 
                   u1.first_name as user1_first_name, u1.last_name as user1_last_name, u1.avatar as user1_avatar, u1.role as user1_role,
                   u2.first_name as user2_first_name, u2.last_name as user2_last_name, u2.avatar as user2_avatar, u2.role as user2_role,
                   m.content as last_message, m.created_at as last_message_time
            FROM conversations c
            JOIN users u1 ON c.user1_id = u1.id
            JOIN users u2 ON c.user2_id = u2.id
            LEFT JOIN messages m ON m.id = (
                SELECT id FROM messages 
                WHERE conversation_id = c.id 
                ORDER BY created_at DESC 
                LIMIT 1
            )
            WHERE c.user1_id = ? OR c.user2_id = ?
            ORDER BY c.updated_at DESC
        ");
        
        $stmt->execute([$user['user_id'], $user['user_id']]);
        $conversations = $stmt->fetchAll();
        
        $formattedConversations = array_map(function($conv) use ($user) {
            $otherUser = $conv['user1_id'] == $user['user_id'] ? [
                'id' => (int)$conv['user2_id'],
                'firstName' => $conv['user2_first_name'],
                'lastName' => $conv['user2_last_name'],
                'avatar' => $conv['user2_avatar'],
                'role' => $conv['user2_role']
            ] : [
                'id' => (int)$conv['user1_id'],
                'firstName' => $conv['user1_first_name'],
                'lastName' => $conv['user1_last_name'],
                'avatar' => $conv['user1_avatar'],
                'role' => $conv['user1_role']
            ];
            
            return [
                'id' => (int)$conv['id'],
                'user1Id' => (int)$conv['user1_id'],
                'user2Id' => (int)$conv['user2_id'],
                'otherUser' => $otherUser,
                'lastMessage' => $conv['last_message'],
                'lastMessageTime' => $conv['last_message_time'],
                'createdAt' => $conv['created_at'],
                'updatedAt' => $conv['updated_at']
            ];
        }, $conversations);
        
        echo json_encode($formattedConversations);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch conversations', 'error' => $e->getMessage()]);
    }
}

function handleCreateConversation() {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input['otherUserId']) {
        http_response_code(400);
        echo json_encode(['message' => 'Other user ID required']);
        return;
    }
    
    try {
        // Check if conversation already exists
        $stmt = $db->prepare("
            SELECT id FROM conversations 
            WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)
        ");
        $stmt->execute([$user['user_id'], $input['otherUserId'], $input['otherUserId'], $user['user_id']]);
        $existingConv = $stmt->fetch();
        
        if ($existingConv) {
            echo json_encode(['id' => (int)$existingConv['id']]);
            return;
        }
        
        // Create new conversation
        $user1Id = min($user['user_id'], $input['otherUserId']);
        $user2Id = max($user['user_id'], $input['otherUserId']);
        
        $stmt = $db->prepare("INSERT INTO conversations (user1_id, user2_id) VALUES (?, ?)");
        $stmt->execute([$user1Id, $user2Id]);
        
        $conversationId = $db->lastInsertId();
        
        echo json_encode(['id' => (int)$conversationId]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to create conversation', 'error' => $e->getMessage()]);
    }
}

function handleGetMessages($conversationId) {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    
    try {
        // Verify user is part of conversation
        $stmt = $db->prepare("SELECT id FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)");
        $stmt->execute([$conversationId, $user['user_id'], $user['user_id']]);
        
        if (!$stmt->fetch()) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $limit = (int)($_GET['limit'] ?? 50);
        $offset = (int)($_GET['offset'] ?? 0);
        
        $stmt = $db->prepare("
            SELECT m.*, u.first_name, u.last_name, u.avatar
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at DESC
            LIMIT ? OFFSET ?
        ");
        
        $stmt->execute([$conversationId, $limit, $offset]);
        $messages = $stmt->fetchAll();
        
        $formattedMessages = array_map(function($msg) {
            return [
                'id' => (int)$msg['id'],
                'conversationId' => (int)$msg['conversation_id'],
                'senderId' => (int)$msg['sender_id'],
                'content' => $msg['content'],
                'attachmentUrl' => $msg['attachment_url'],
                'attachmentName' => $msg['attachment_name'],
                'attachmentType' => $msg['attachment_type'],
                'isRead' => (bool)$msg['is_read'],
                'createdAt' => $msg['created_at'],
                'sender' => [
                    'firstName' => $msg['first_name'],
                    'lastName' => $msg['last_name'],
                    'avatar' => $msg['avatar']
                ]
            ];
        }, $messages);
        
        echo json_encode(array_reverse($formattedMessages)); // Reverse to show oldest first
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch messages', 'error' => $e->getMessage()]);
    }
}

function handleCreateMessage($conversationId) {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input['content']) {
        http_response_code(400);
        echo json_encode(['message' => 'Message content required']);
        return;
    }
    
    try {
        // Verify user is part of conversation
        $stmt = $db->prepare("SELECT id FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)");
        $stmt->execute([$conversationId, $user['user_id'], $user['user_id']]);
        
        if (!$stmt->fetch()) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $db->beginTransaction();
        
        // Insert message
        $stmt = $db->prepare("
            INSERT INTO messages (conversation_id, sender_id, content, attachment_url, attachment_name, attachment_type)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $conversationId,
            $user['user_id'],
            $input['content'],
            $input['attachmentUrl'] ?? null,
            $input['attachmentName'] ?? null,
            $input['attachmentType'] ?? null
        ]);
        
        $messageId = $db->lastInsertId();
        
        // Update conversation timestamp
        $stmt = $db->prepare("UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$conversationId]);
        
        $db->commit();
        
        // Get created message with sender info
        $stmt = $db->prepare("
            SELECT m.*, u.first_name, u.last_name, u.avatar
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        ");
        $stmt->execute([$messageId]);
        $message = $stmt->fetch();
        
        http_response_code(201);
        echo json_encode([
            'id' => (int)$message['id'],
            'conversationId' => (int)$message['conversation_id'],
            'senderId' => (int)$message['sender_id'],
            'content' => $message['content'],
            'attachmentUrl' => $message['attachment_url'],
            'attachmentName' => $message['attachment_name'],
            'attachmentType' => $message['attachment_type'],
            'isRead' => (bool)$message['is_read'],
            'createdAt' => $message['created_at'],
            'sender' => [
                'firstName' => $message['first_name'],
                'lastName' => $message['last_name'],
                'avatar' => $message['avatar']
            ]
        ]);
        
    } catch (Exception $e) {
        $db->rollback();
        http_response_code(500);
        echo json_encode(['message' => 'Failed to create message', 'error' => $e->getMessage()]);
    }
}
?>