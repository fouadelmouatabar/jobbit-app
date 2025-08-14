<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleCreateApplication() {
    global $db;
    
    $user = AuthMiddleware::requireRole('job_seeker');
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required = ['jobId', 'firstName', 'lastName', 'email', 'phone'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['message' => "Missing required field: $field"]);
            return;
        }
    }
    
    try {
        // Check if user already applied
        $stmt = $db->prepare("SELECT id FROM applications WHERE job_id = ? AND user_id = ?");
        $stmt->execute([$input['jobId'], $user['user_id']]);
        
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['message' => 'You have already applied for this job']);
            return;
        }
        
        $stmt = $db->prepare("
            INSERT INTO applications (job_id, user_id, first_name, last_name, email, phone, cover_letter, cv_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['jobId'],
            $user['user_id'],
            $input['firstName'],
            $input['lastName'],
            $input['email'],
            $input['phone'],
            $input['coverLetter'] ?? null,
            $input['cvUrl'] ?? null
        ]);
        
        $applicationId = $db->lastInsertId();
        
        // Get the created application with job details
        $stmt = $db->prepare("
            SELECT a.*, j.title as job_title, j.company, j.location
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = ?
        ");
        $stmt->execute([$applicationId]);
        $application = $stmt->fetch();
        
        http_response_code(201);
        echo json_encode([
            'id' => (int)$application['id'],
            'jobId' => (int)$application['job_id'],
            'userId' => (int)$application['user_id'],
            'firstName' => $application['first_name'],
            'lastName' => $application['last_name'],
            'email' => $application['email'],
            'phone' => $application['phone'],
            'coverLetter' => $application['cover_letter'],
            'cvUrl' => $application['cv_url'],
            'status' => $application['status'],
            'createdAt' => $application['created_at'],
            'job' => [
                'title' => $application['job_title'],
                'company' => $application['company'],
                'location' => $application['location']
            ]
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to create application', 'error' => $e->getMessage()]);
    }
}

function handleGetUserApplications() {
    global $db;
    
    $user = AuthMiddleware::requireRole('job_seeker');
    
    try {
        $status = $_GET['status'] ?? '';
        $limit = (int)($_GET['limit'] ?? 10);
        $offset = (int)($_GET['offset'] ?? 0);
        
        $whereClause = "a.user_id = ?";
        $params = [$user['user_id']];
        
        if ($status) {
            $whereClause .= " AND a.status = ?";
            $params[] = $status;
        }
        
        $stmt = $db->prepare("
            SELECT a.*, j.title as job_title, j.company, j.location, j.type, j.work_arrangement,
                   u.first_name as employer_first_name, u.last_name as employer_last_name, u.avatar as employer_avatar
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.employer_id = u.id
            WHERE $whereClause
            ORDER BY a.created_at DESC
            LIMIT ? OFFSET ?
        ");
        
        $params[] = $limit;
        $params[] = $offset;
        $stmt->execute($params);
        $applications = $stmt->fetchAll();
        
        $formattedApplications = array_map(function($app) {
            return [
                'id' => (int)$app['id'],
                'jobId' => (int)$app['job_id'],
                'userId' => (int)$app['user_id'],
                'firstName' => $app['first_name'],
                'lastName' => $app['last_name'],
                'email' => $app['email'],
                'phone' => $app['phone'],
                'coverLetter' => $app['cover_letter'],
                'cvUrl' => $app['cv_url'],
                'status' => $app['status'],
                'createdAt' => $app['created_at'],
                'job' => [
                    'title' => $app['job_title'],
                    'company' => $app['company'],
                    'location' => $app['location'],
                    'type' => $app['type'],
                    'workArrangement' => $app['work_arrangement']
                ],
                'employer' => [
                    'firstName' => $app['employer_first_name'],
                    'lastName' => $app['employer_last_name'],
                    'avatar' => $app['employer_avatar']
                ]
            ];
        }, $applications);
        
        echo json_encode($formattedApplications);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch applications', 'error' => $e->getMessage()]);
    }
}

function handleGetJobApplications($jobId) {
    global $db;
    
    $user = AuthMiddleware::requireRole('employer');
    
    try {
        // Verify job ownership
        $stmt = $db->prepare("SELECT employer_id FROM jobs WHERE id = ?");
        $stmt->execute([$jobId]);
        $job = $stmt->fetch();
        
        if (!$job || $job['employer_id'] != $user['user_id']) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $status = $_GET['status'] ?? '';
        $limit = (int)($_GET['limit'] ?? 10);
        $offset = (int)($_GET['offset'] ?? 0);
        
        $whereClause = "a.job_id = ?";
        $params = [$jobId];
        
        if ($status) {
            $whereClause .= " AND a.status = ?";
            $params[] = $status;
        }
        
        $stmt = $db->prepare("
            SELECT a.*, u.first_name as applicant_first_name, u.last_name as applicant_last_name, 
                   u.avatar as applicant_avatar, u.bio, u.skills, u.experience
            FROM applications a
            JOIN users u ON a.user_id = u.id
            WHERE $whereClause
            ORDER BY a.created_at DESC
            LIMIT ? OFFSET ?
        ");
        
        $params[] = $limit;
        $params[] = $offset;
        $stmt->execute($params);
        $applications = $stmt->fetchAll();
        
        $formattedApplications = array_map(function($app) {
            return [
                'id' => (int)$app['id'],
                'jobId' => (int)$app['job_id'],
                'userId' => (int)$app['user_id'],
                'firstName' => $app['first_name'],
                'lastName' => $app['last_name'],
                'email' => $app['email'],
                'phone' => $app['phone'],
                'coverLetter' => $app['cover_letter'],
                'cvUrl' => $app['cv_url'],
                'status' => $app['status'],
                'createdAt' => $app['created_at'],
                'applicant' => [
                    'firstName' => $app['applicant_first_name'],
                    'lastName' => $app['applicant_last_name'],
                    'avatar' => $app['applicant_avatar'],
                    'bio' => $app['bio'],
                    'skills' => $app['skills'] ? json_decode($app['skills'], true) : [],
                    'experience' => $app['experience']
                ]
            ];
        }, $applications);
        
        echo json_encode($formattedApplications);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch job applications', 'error' => $e->getMessage()]);
    }
}

function handleUpdateApplication($applicationId) {
    global $db;
    
    $user = AuthMiddleware::requireRole('employer');
    $input = json_decode(file_get_contents('php://input'), true);
    
    try {
        // Verify application ownership (employer owns the job)
        $stmt = $db->prepare("
            SELECT a.*, j.employer_id 
            FROM applications a 
            JOIN jobs j ON a.job_id = j.id 
            WHERE a.id = ?
        ");
        $stmt->execute([$applicationId]);
        $application = $stmt->fetch();
        
        if (!$application || $application['employer_id'] != $user['user_id']) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $stmt = $db->prepare("UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$input['status'], $applicationId]);
        
        // Get updated application
        $stmt = $db->prepare("SELECT * FROM applications WHERE id = ?");
        $stmt->execute([$applicationId]);
        $updatedApplication = $stmt->fetch();
        
        echo json_encode([
            'id' => (int)$updatedApplication['id'],
            'jobId' => (int)$updatedApplication['job_id'],
            'userId' => (int)$updatedApplication['user_id'],
            'firstName' => $updatedApplication['first_name'],
            'lastName' => $updatedApplication['last_name'],
            'email' => $updatedApplication['email'],
            'phone' => $updatedApplication['phone'],
            'coverLetter' => $updatedApplication['cover_letter'],
            'cvUrl' => $updatedApplication['cv_url'],
            'status' => $updatedApplication['status'],
            'createdAt' => $updatedApplication['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to update application', 'error' => $e->getMessage()]);
    }
}

function handleDeleteApplication($applicationId) {
    global $db;
    
    $user = AuthMiddleware::authenticate();
    
    try {
        // Verify application ownership (user who applied)
        $stmt = $db->prepare("SELECT user_id FROM applications WHERE id = ?");
        $stmt->execute([$applicationId]);
        $application = $stmt->fetch();
        
        if (!$application || $application['user_id'] != $user['user_id']) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized']);
            return;
        }
        
        $stmt = $db->prepare("DELETE FROM applications WHERE id = ?");
        $stmt->execute([$applicationId]);
        
        echo json_encode(['message' => 'Application deleted successfully']);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to delete application', 'error' => $e->getMessage()]);
    }
}
?>