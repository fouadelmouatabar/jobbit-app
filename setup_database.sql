-- Create MySQL database for Jobbit PHP version
CREATE DATABASE IF NOT EXISTS jobbit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jobbit;

-- Drop existing tables in reverse order of dependencies
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS bookmarks;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS jobs;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('job_seeker', 'employer') NOT NULL,
    phone VARCHAR(20),
    location VARCHAR(100),
    bio TEXT,
    skills JSON,
    experience TEXT,
    company VARCHAR(255),
    company_description TEXT,
    avatar LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Jobs table
CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    benefits TEXT,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    work_arrangement VARCHAR(20) DEFAULT 'on-site',
    average_salary INT,
    skills JSON,
    employer_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_employer (employer_id),
    INDEX idx_active (is_active),
    INDEX idx_location (location),
    INDEX idx_category (category),
    INDEX idx_created (created_at),
    FULLTEXT(title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Applications table
CREATE TABLE applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    user_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    cover_letter TEXT,
    cv_url TEXT,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (job_id, user_id),
    INDEX idx_job (job_id),
    INDEX idx_user (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bookmarks table
CREATE TABLE bookmarks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    job_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY unique_bookmark (user_id, job_id),
    INDEX idx_user (user_id),
    INDEX idx_job (job_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Conversations table
CREATE TABLE conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user1_id INT NOT NULL,
    user2_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_conversation (LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id)),
    INDEX idx_user1 (user1_id),
    INDEX idx_user2 (user2_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages table
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    content TEXT NOT NULL,
    attachment_url TEXT,
    attachment_name VARCHAR(255),
    attachment_type VARCHAR(100),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_conversation (conversation_id),
    INDEX idx_sender (sender_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data
INSERT INTO users (email, password, first_name, last_name, role, company, location) VALUES
('employer@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', 'employer', 'Tech Corp', 'Rabat'),
('jobseeker@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane', 'Smith', 'job_seeker', NULL, 'Casablanca'),
('hr@techcorp.ma', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ahmed', 'El Mansouri', 'employer', 'Tech Corp Morocco', 'Rabat'),
('developer@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Fatima', 'Benali', 'job_seeker', NULL, 'Casablanca');

INSERT INTO jobs (title, description, company, location, category, type, employer_id, requirements, benefits, average_salary) VALUES
('Software Developer', 'Join our team as a software developer working on cutting-edge projects using modern technologies like React, Node.js, and cloud platforms.', 'Tech Corp', 'Rabat', 'Technology', 'full-time', 1, 'Bachelor in Computer Science, 2+ years experience in web development, Knowledge of JavaScript, React, Node.js', 'Health insurance, Flexible hours, Remote work options, Professional development budget', 45000),
('Marketing Manager', 'Lead our marketing efforts and drive brand awareness across Morocco and MENA region.', 'Tech Corp', 'Casablanca', 'Marketing', 'full-time', 1, 'Bachelor in Marketing, 3+ years in digital marketing, Experience with social media campaigns, Fluent in Arabic, French, and English', 'Competitive salary, Performance bonuses, Car allowance, Training opportunities', 38000),
('Full Stack Developer', 'Build scalable web applications using PHP, MySQL, React, and modern development practices.', 'Tech Corp Morocco', 'Rabat', 'Technology', 'full-time', 3, 'Strong PHP and MySQL skills, Experience with React.js, Knowledge of RESTful APIs, Git version control', 'Health insurance, Stock options, Flexible working hours, Modern office space', 42000),
('UX/UI Designer', 'Design intuitive and beautiful user interfaces for our web and mobile applications.', 'Tech Corp Morocco', 'Casablanca', 'Design', 'contract', 3, 'Portfolio of web and mobile designs, Proficiency in Figma/Adobe XD, Understanding of user-centered design, Experience with responsive design', 'Project-based compensation, Creative freedom, Remote work flexibility', 35000);

-- Insert sample applications
INSERT INTO applications (job_id, user_id, first_name, last_name, email, phone, cover_letter, status) VALUES
(1, 2, 'Jane', 'Smith', 'jobseeker@example.com', '+212612345678', 'I am very interested in this software developer position and believe my skills in React and Node.js make me a great fit.', 'pending'),
(2, 4, 'Fatima', 'Benali', 'developer@gmail.com', '+212654321987', 'Although I am primarily a developer, I have experience in digital marketing and would love to transition into marketing management.', 'pending'),
(3, 2, 'Jane', 'Smith', 'jobseeker@example.com', '+212612345678', 'I have extensive experience in full-stack development and would love to work with your team on PHP and React projects.', 'accepted'),
(4, 4, 'Fatima', 'Benali', 'developer@gmail.com', '+212654321987', 'I have a passion for user experience design and have been working on UI/UX projects as a side interest.', 'pending');

-- Insert sample bookmarks
INSERT INTO bookmarks (user_id, job_id) VALUES
(2, 1),
(2, 4),
(4, 1),
(4, 3);