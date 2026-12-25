USE employee_management;

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(40),
  department VARCHAR(100) NOT NULL,
  job_title VARCHAR(120) NOT NULL,
  employment_status ENUM('Active','On Leave','Terminated') NOT NULL DEFAULT 'Active',
  salary DECIMAL(12,2) NOT NULL DEFAULT 0,
  hire_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_employee_name (last_name, first_name),
  INDEX idx_employee_department (department),
  INDEX idx_employee_status (employment_status)
);

INSERT IGNORE INTO employees
(first_name,last_name,email,phone,department,job_title,employment_status,salary,hire_date)
VALUES
('Ayesha','Khan','ayesha.khan@example.com','+92 300 1234567','Engineering','Frontend Developer','Active',180000,'2024-03-11'),
('Hamza','Ali','hamza.ali@example.com','+92 301 2345678','Human Resources','HR Executive','Active',125000,'2023-08-21'),
('Sara','Ahmed','sara.ahmed@example.com','+92 302 3456789','Finance','Accountant','On Leave',150000,'2022-11-02'),
('Bilal','Raza','bilal.raza@example.com','+92 303 4567890','Engineering','Backend Developer','Active',210000,'2025-01-15');
