<?php
require_once 'config/database.php';
require_once 'middleware/auth.php';

function handleGetJobs() {
    global $db;
    
    try {
        $limit = (int)($_GET['limit'] ?? 6);
        $offset = (int)($_GET['offset'] ?? 0);
        $search = $_GET['search'] ?? '';
        $location = $_GET['location'] ?? '';
        $category = $_GET['category'] ?? '';
        $minSalary = $_GET['minSalary'] ?? '';
        $maxSalary = $_GET['maxSalary'] ?? '';
        
        $whereConditions = ['j.is_active = 1'];
        $params = [];
        
        if ($search) {
            $whereConditions[] = "(j.title LIKE ? OR j.description LIKE ?)";
            $params[] = "%$search%";
            $params[] = "%$search%";
        }
        
        if ($location) {
            $whereConditions[] = "j.location = ?";
            $params[] = $location;
        }
        
        if ($category) {
            $whereConditions[] = "j.category = ?";
            $params[] = $category;
        }
        
        if ($minSalary) {
            $whereConditions[] = "j.average_salary >= ?";
            $params[] = (int)$minSalary;
        }
        
        if ($maxSalary) {
            $whereConditions[] = "j.average_salary <= ?";
            $params[] = (int)$maxSalary;
        }
        
        $whereClause = implode(' AND ', $whereConditions);
        
        $sql = "
            SELECT j.*, u.first_name, u.last_name, u.company as employer_company, u.avatar as employer_avatar
            FROM jobs j
            JOIN users u ON j.employer_id = u.id
            WHERE $whereClause
            ORDER BY j.created_at DESC
            LIMIT ? OFFSET ?
        ";
        
        $params[] = $limit;
        $params[] = $offset;
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $jobs = $stmt->fetchAll();
        
        // Format jobs for response
        $formattedJobs = array_map(function($job) {
            return [
                'id' => (int)$job['id'],
                'title' => $job['title'],
                'description' => $job['description'],
                'requirements' => $job['requirements'],
                'benefits' => $job['benefits'],
                'company' => $job['company'],
                'location' => $job['location'],
                'category' => $job['category'],
                'type' => $job['type'],
                'workArrangement' => $job['work_arrangement'],
                'averageSalary' => $job['average_salary'] ? (int)$job['average_salary'] : null,
                'skills' => $job['skills'] ? json_decode($job['skills'], true) : [],
                'employerId' => (int)$job['employer_id'],
                'isActive' => (bool)$job['is_active'],
                'createdAt' => $job['created_at'],
                'employer' => [
                    'firstName' => $job['first_name'],
                    'lastName' => $job['last_name'],
                    'company' => $job['employer_company'],
                    'avatar' => $job['employer_avatar']
                ]
            ];
        }, $jobs);
        
        echo json_encode($formattedJobs);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch jobs', 'error' => $e->getMessage()]);
    }
}

function handleCreateJob() {
    global $db;
    
    $user = AuthMiddleware::requireRole('employer');
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required = ['title', 'description', 'company', 'location', 'category', 'type'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['message' => "Missing required field: $field"]);
            return;
        }
    }
    
    try {
        $stmt = $db->prepare("
            INSERT INTO jobs (title, description, requirements, benefits, company, location, category, type, work_arrangement, average_salary, skills, employer_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['title'],
            $input['description'],
            $input['requirements'] ?? null,
            $input['benefits'] ?? null,
            $input['company'],
            $input['location'],
            $input['category'],
            $input['type'],
            $input['workArrangement'] ?? 'on-site',
            $input['averageSalary'] ?? null,
            isset($input['skills']) ? json_encode($input['skills']) : null,
            $user['user_id']
        ]);
        
        $jobId = $db->lastInsertId();
        
        // Get the created job
        $stmt = $db->prepare("SELECT * FROM jobs WHERE id = ?");
        $stmt->execute([$jobId]);
        $job = $stmt->fetch();
        
        http_response_code(201);
        echo json_encode([
            'id' => (int)$job['id'],
            'title' => $job['title'],
            'description' => $job['description'],
            'requirements' => $job['requirements'],
            'benefits' => $job['benefits'],
            'company' => $job['company'],
            'location' => $job['location'],
            'category' => $job['category'],
            'type' => $job['type'],
            'workArrangement' => $job['work_arrangement'],
            'averageSalary' => $job['average_salary'] ? (int)$job['average_salary'] : null,
            'skills' => $job['skills'] ? json_decode($job['skills'], true) : [],
            'employerId' => (int)$job['employer_id'],
            'isActive' => (bool)$job['is_active'],
            'createdAt' => $job['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to create job', 'error' => $e->getMessage()]);
    }
}

function handleUpdateJob($jobId) {
    global $db;
    
    $user = AuthMiddleware::requireRole('employer');
    $input = json_decode(file_get_contents('php://input'), true);
    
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
        
        $stmt = $db->prepare("
            UPDATE jobs SET 
                title = ?, description = ?, requirements = ?, benefits = ?, 
                company = ?, location = ?, category = ?, type = ?, 
                work_arrangement = ?, average_salary = ?, skills = ?, 
                is_active = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        
        $stmt->execute([
            $input['title'],
            $input['description'],
            $input['requirements'] ?? null,
            $input['benefits'] ?? null,
            $input['company'],
            $input['location'],
            $input['category'],
            $input['type'],
            $input['workArrangement'] ?? 'on-site',
            $input['averageSalary'] ?? null,
            isset($input['skills']) ? json_encode($input['skills']) : null,
            $input['isActive'] ?? true,
            $jobId
        ]);
        
        // Get updated job
        $stmt = $db->prepare("SELECT * FROM jobs WHERE id = ?");
        $stmt->execute([$jobId]);
        $updatedJob = $stmt->fetch();
        
        echo json_encode([
            'id' => (int)$updatedJob['id'],
            'title' => $updatedJob['title'],
            'description' => $updatedJob['description'],
            'requirements' => $updatedJob['requirements'],
            'benefits' => $updatedJob['benefits'],
            'company' => $updatedJob['company'],
            'location' => $updatedJob['location'],
            'category' => $updatedJob['category'],
            'type' => $updatedJob['type'],
            'workArrangement' => $updatedJob['work_arrangement'],
            'averageSalary' => $updatedJob['average_salary'] ? (int)$updatedJob['average_salary'] : null,
            'skills' => $updatedJob['skills'] ? json_decode($updatedJob['skills'], true) : [],
            'employerId' => (int)$updatedJob['employer_id'],
            'isActive' => (bool)$updatedJob['is_active'],
            'createdAt' => $updatedJob['created_at']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to update job', 'error' => $e->getMessage()]);
    }
}

function handleDeleteJob($jobId) {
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
        
        $stmt = $db->prepare("DELETE FROM jobs WHERE id = ?");
        $stmt->execute([$jobId]);
        
        echo json_encode(['message' => 'Job deleted successfully']);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to delete job', 'error' => $e->getMessage()]);
    }
}

function handleGetEmployerJobs() {
    global $db;
    
    $user = AuthMiddleware::requireRole('employer');
    
    try {
        $stmt = $db->prepare("
            SELECT j.*, COUNT(a.id) as application_count
            FROM jobs j
            LEFT JOIN applications a ON j.id = a.job_id
            WHERE j.employer_id = ?
            GROUP BY j.id
            ORDER BY j.created_at DESC
        ");
        $stmt->execute([$user['user_id']]);
        $jobs = $stmt->fetchAll();
        
        $formattedJobs = array_map(function($job) {
            return [
                'id' => (int)$job['id'],
                'title' => $job['title'],
                'description' => $job['description'],
                'requirements' => $job['requirements'],
                'benefits' => $job['benefits'],
                'company' => $job['company'],
                'location' => $job['location'],
                'category' => $job['category'],
                'type' => $job['type'],
                'workArrangement' => $job['work_arrangement'],
                'averageSalary' => $job['average_salary'] ? (int)$job['average_salary'] : null,
                'skills' => $job['skills'] ? json_decode($job['skills'], true) : [],
                'employerId' => (int)$job['employer_id'],
                'isActive' => (bool)$job['is_active'],
                'createdAt' => $job['created_at'],
                'applicationCount' => (int)$job['application_count']
            ];
        }, $jobs);
        
        echo json_encode($formattedJobs);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Failed to fetch employer jobs', 'error' => $e->getMessage()]);
    }
}
?>