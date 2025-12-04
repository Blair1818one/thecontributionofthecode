CREATE DATABASE ucu_innovators_hub;
USE ucu_innovators_hub;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student','admin','supervisor') DEFAULT 'student',
    faculty VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    technologies_used JSON,
    github_link VARCHAR(255),
    project_document_path VARCHAR(255),
    status ENUM('pending','approved','rejected') DEFAULT 'pending',
    student_id INT,
    supervisor_id INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (supervisor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS project_team_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    student_name VARCHAR(100) NOT NULL,
    student_email VARCHAR(100) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    user_id INT,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (name, email, password, role, faculty) VALUES
('Alice Johnson', 'alice@ucu.ac.ug', 'hashedpwd1', 'student', 'Engineering'),
('Bob Smith', 'bob@ucu.ac.ug', 'hashedpwd2', 'student', 'Science'),
('Carol Adams', 'carol@ucu.ac.ug', 'hashedpwd3', 'student', 'Business'),
('David Brown', 'david@ucu.ac.ug', 'hashedpwd4', 'supervisor', 'Engineering'),
('Eve Williams', 'eve@ucu.ac.ug', 'hashedpwd5', 'admin', 'Administration');

INSERT INTO projects (title, description, category, technologies_used, github_link, student_id)
VALUES
('Smart Campus', 'IoT project for smart campus', 'IoT', JSON_ARRAY('Arduino','Node.js'), 'https://github.com/alice/smart-campus', 1),
('Weather App', 'Mobile app for weather', 'Mobile', JSON_ARRAY('React Native','API'), 'https://github.com/bob/weather-app', 2),
('Inventory System', 'System for tracking inventory', 'Software', JSON_ARRAY('Python','MySQL'), 'https://github.com/carol/inventory-system', 3),
('AI Chatbot', 'Chatbot for university', 'AI', JSON_ARRAY('Python','TensorFlow'), 'https://github.com/alice/ai-chatbot', 1),
('E-Learning Platform', 'Platform for online courses', 'Web', JSON_ARRAY('React','Node.js'), 'https://github.com/bob/e-learning', 2);

INSERT INTO projects (title, description, category, technologies_used, github_link, student_id)
VALUES (
  'Test Project',
  'This is a test project for Postman',
  'Web App',
  '["Node.js","Express"]',
  'https://github.com/test/project',
  1
);


INSERT INTO project_team_members (project_id, student_name, student_email) VALUES
(1, 'Bob Smith', 'bob@ucu.ac.ug'),
(1, 'Carol Adams', 'carol@ucu.ac.ug'),
(2, 'Alice Johnson', 'alice@ucu.ac.ug'),
(3, 'David Brown', 'david@ucu.ac.ug'),
(4, 'Eve Williams', 'eve@ucu.ac.ug');

INSERT INTO comments (project_id, user_id, comment_text) VALUES
(1, 4, 'Great idea, consider adding sensors for energy saving'),
(2, 4, 'UI looks good, improve API integration'),
(3, 5, 'Check inventory logic for edge cases'),
(4, 4, 'Chatbot training dataset is small'),
(5, 5, 'Add authentication module');

SELECT * FROM users;

SELECT * FROM projects;

SELECT p.*, u.name as student_name, u.email as student_email
FROM projects p
JOIN users u ON p.student_id = u.id;

SELECT id, title, category, technologies_used, github_link, project_document_path
FROM projects
ORDER BY submitted_at DESC

 SELECT c.*, u.name AS user_name
FROM comments c
JOIN users u ON c.user_id = u.id;


-- Find projects where 'technologies_used' is NOT valid JSON
SELECT id, technologies_used
FROM projects
WHERE JSON_VALID(technologies_used) = 0;



-- Convert comma-separated strings into valid JSON arrays (preview only)
SELECT id, 
       CONCAT('["', REPLACE(technologies_used, ',', '","'), '"]') AS tech_json
FROM projects
WHERE JSON_VALID(technologies_used) = 0;

-- Update the database to make all comma-separated strings into JSON arrays
UPDATE projects
SET technologies_used = CONCAT('["', REPLACE(technologies_used, ',', '","'), '"]')
WHERE JSON_VALID(technologies_used) = 0;


-- Confirm all rows are now valid JSON
SELECT id, technologies_used, JSON_VALID(technologies_used) AS is_json
FROM projects;


SELECT 
    c.id,
    c.comment_text,
    c.created_at,
    u.id AS user_id,
    u.name AS user_name,
    u.email AS user_email
FROM comments AS c
INNER JOIN users AS u 
    ON c.user_id = u.id
WHERE c.project_id = 1  -- replace 1 with the project ID you want
ORDER BY c.created_at ASC;





SELECT * FROM project_team_members WHERE project_id = 1;


SELECT * FROM projects WHERE id = 1 AND status = 'approved';


SELECT * FROM projects WHERE id = 1;

SELECT * FROM projects;

SELECT id, title, category, technologies_used, github_link, project_document_path
FROM projects
WHERE status = 'approved'
ORDER BY submitted_at DESC


SELECT id, title, category, technologies_used, github_link, project_document_path
FROM projects
ORDER BY submitted_at DESC




SELECT c.comment_text, u.name AS commented_by
FROM comments c
JOIN users u ON c.user_id = u.id
WHERE c.project_id = 1;
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_projects FROM projects;
SELECT status, COUNT(*) AS count FROM projects GROUP BY status;
SELECT u.faculty, COUNT(p.id) AS project_count
FROM projects p
JOIN users u ON p.student_id = u.id
GROUP BY u.faculty;
SELECT JSON_UNQUOTE(JSON_EXTRACT(technologies_used, '$[*]')) AS tech
FROM projects
WHERE status = 'approved';
SELECT p.*, u.name AS student_name, u.email AS student_email
FROM projects p
JOIN users u ON p.student_id = u.id
WHERE p.status = 'pending';
SELECT p.*, u.name AS student_name, c.comment_text, cu.name AS commented_by
FROM projects p
JOIN users u ON p.student_id = u.id
LEFT JOIN comments c ON p.id = c.project_id
LEFT JOIN users cu ON c.user_id = cu.id
WHERE p.id = 1;

CREATE OR REPLACE VIEW view_project_with_team AS
SELECT p.id AS project_id, p.title, p.status, u.name AS student_name, u.faculty,
       GROUP_CONCAT(ptm.student_name) AS team_members
FROM projects p
JOIN users u ON p.student_id = u.id
LEFT JOIN project_team_members ptm ON p.id = ptm.project_id
GROUP BY p.id;

CREATE OR REPLACE VIEW view_project_comments AS
SELECT p.id AS project_id, p.title, u.name AS student_name, c.comment_text, cu.name AS commented_by, c.created_at
FROM projects p
JOIN users u ON p.student_id = u.id
JOIN comments c ON p.id = c.project_id
JOIN users cu ON c.user_id = cu.id;

-- 3. View for analytics summary
CREATE OR REPLACE VIEW view_analytics_summary AS
SELECT 
    (SELECT COUNT(*) FROM users) AS total_users,
    (SELECT COUNT(*) FROM projects) AS total_projects,
    (SELECT COUNT(*) FROM projects WHERE status='approved') AS approved_projects,
    (SELECT COUNT(*) FROM projects WHERE status='pending') AS pending_projects,
    (SELECT COUNT(*) FROM projects WHERE status='rejected') AS rejected_projects;