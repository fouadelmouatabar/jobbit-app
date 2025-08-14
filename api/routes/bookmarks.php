<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleGetBookmarks() {
    global $db;
    
    $user = AuthMiddleware::requireRole('job_seeker');
    
    try {
        $limit = (int)($_GET['limit'] ?? 10);
        $offset = (int)($_GET['offset'] ?? 0);
        
        $stmt = $db->prepare("
            SELECT b.*, j.title, j.description, j.company, j.location, j.category, j.type, 
                   j.work_arrangement, j.average_salary, j.created_at as job_created_at,
                   u.first_name as employer_first_name, u.last_name as employer_last_name, u.avatar as employer_avatar
            FROM bookmarks b
            JOIN jobs j ON b.job_id = j.id
            JOIN users u ON j.employer_id = u.id
            WHERE b.user_id = ? AND j.is_active = 1
            ORDER BY b.created_at DESC
            LIMIT ? OFFSET ?
        ");
        
        $stmt->execute([$user['user_id'], $limit, $offset]);
        $bookmarks = $stmt->fetchAll();
        
        $formattedBookmarks = array_map(function($bookmark) {
            return [
                'id' => (int)$bookmark['id'],
                'userId' => (int)$bookmark['user_id'],
                'jobId' => (int)$bookmark['job_id'],
                'createdAt' => $bookmark['created_at'],
                'job' => [
                    'id' => (int)$bookmark['job_id'],
                    'title' => $bookmark['title'],
                    'description' => $bookmark['description'],
                    'company' => $bookmark['company'],
                    'location' => $bookmark['location'],
                    'category' => $bookmark['category'],
                    'type' => $bookmark['type'],
                    'workArrangement' => $bookmark['work_arrangement'],
                    'averageSalary' => $bookmark['average_salary'] ? (int)$bookmark['average_salary'] : null,
                    'createdAt' => $bookmark['job_created_at'],
                    'employer' => [
                        'firstName' => $bookmark['employer_first_name'],
                        'lastName' => $bookmark['employer_last_name'],
                        'avatar' => $bookmark['employer_avatar']
                    ]
                ]
            ];
        }, $bookmarks);
        
        echo json_encode($formattedBookmarks);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch bookmarks', 'error' => $e->getMessage()]);
    }
}

function handleCreateBookmark() {
    global $db;
    
    $user = AuthMiddleware::requireRole('job_seeker');
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input['jobId']) {
        http_response_code(400);
        echo json_encode(['message' => 'Job ID required']);
        return;
    }
    
    try {
        // Check if bookmark already exists
        $stmt = $db->prepare("SELECT id FROM bookmarks WHERE user_id = ? AND job_id = ?");
        $stmt->execute([$user['user_id'], $input['jobId']]);
        
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['message' => 'Job already bookmarked']);
            return;
        }
        
        // Check if job exists and is active
        $stmt = $db->prepare("SELECT id FROM jobs WHERE id = ? AND is_active = 1");
        $stmt->execute([$input['jobId']]);
        
        if (!$stmt->fetch()) {
            http_response_code(404);
            echo json_encode(['message' => 'Job not found or inactive']);
            return;
        }
        
        $stmt = $db->prepare("INSERT INTO bookmarks (user_id, job_id) VALUES (?, ?)");
        $stmt->execute([$user['user_id'], $input['jobId']]);
        
        $bookmarkId = $db->lastInsertId();
        
        http_response_code(201);
        echo json_encode([
            'id' => (int)$bookmarkId,
            'userId' => (int)$user['user_id'],
            'jobId' => (int)$input['jobId'],
            'createdAt' => date('Y-m-d H:i:s')
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to create bookmark', 'error' => $e->getMessage()]);
    }
}

function handleDeleteBookmark($bookmarkId) {
    global $db;
    
    $user = AuthMiddleware::requireRole('job_seeker');
    
    try {
        // Verify bookmark ownership
        $stmt = $db->prepare("SELECT user_id FROM bookmarks WHERE id = ?");
        $stmt->execute([$bookmarkId]);
        $bookmark = $stmt->fetch();
        
        if (!$bookmark || $bookmark['user_id'] != $user['user_id']) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $stmt = $db->prepare("DELETE FROM bookmarks WHERE id = ?");
        $stmt->execute([$bookmarkId]);
        
        echo json_encode(['message' => 'Bookmark deleted successfully']);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to delete bookmark', 'error' => $e->getMessage()]);
    }
}
?>