-- 创建数据库
CREATE DATABASE IF NOT EXISTS interview_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE interview_db;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    role ENUM('interviewer', 'candidate') NOT NULL DEFAULT 'candidate',
    avatar_url VARCHAR(500) DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) DEFAULT (NOW()),
    updated_at DATETIME(3) DEFAULT (NOW()) ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 分类表
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(500) DEFAULT NULL,
    created_at DATETIME(3) DEFAULT (NOW())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 题目表
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    question_type ENUM('multiple_choice', 'open_ended', 'coding', 'behavioral') NOT NULL DEFAULT 'open_ended',
    difficulty ENUM('easy', 'medium', 'hard') NOT NULL DEFAULT 'medium',
    category_id INT DEFAULT NULL,
    tags VARCHAR(500) DEFAULT NULL,
    answer TEXT DEFAULT NULL,
    options VARCHAR(1000) DEFAULT NULL,
    correct_answer VARCHAR(500) DEFAULT NULL,
    scoring_rubric TEXT DEFAULT NULL,
    created_by INT NOT NULL,
    created_at DATETIME(3) DEFAULT (NOW()),
    updated_at DATETIME(3) DEFAULT (NOW()) ON UPDATE CURRENT_TIMESTAMP(3),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 面试会话表
CREATE TABLE IF NOT EXISTS interview_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT DEFAULT NULL,
    candidate_id INT NOT NULL,
    interviewer_id INT NOT NULL,
    category_ids VARCHAR(500) DEFAULT NULL,
    difficulty_filter ENUM('easy', 'medium', 'hard') DEFAULT NULL,
    question_count INT NOT NULL DEFAULT 10,
    status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    llm_model VARCHAR(100) DEFAULT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'zh-CN',
    started_at DATETIME(3) DEFAULT NULL,
    completed_at DATETIME(3) DEFAULT NULL,
    created_at DATETIME(3) DEFAULT (NOW()),
    FOREIGN KEY (candidate_id) REFERENCES users(id),
    FOREIGN KEY (interviewer_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 对话消息表
CREATE TABLE IF NOT EXISTS conversation_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    question_id INT DEFAULT NULL,
    score FLOAT DEFAULT NULL,
    feedback TEXT DEFAULT NULL,
    created_at DATETIME(3) DEFAULT (NOW()),
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id),
    FOREIGN KEY (question_id) REFERENCES questions(id),
    INDEX idx_session (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评估报告表
CREATE TABLE IF NOT EXISTS evaluation_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL UNIQUE,
    overall_score FLOAT NOT NULL DEFAULT 0.0,
    technical_score FLOAT NOT NULL DEFAULT 0.0,
    communication_score FLOAT NOT NULL DEFAULT 0.0,
    problem_solving_score FLOAT NOT NULL DEFAULT 0.0,
    recommendation VARCHAR(50) NOT NULL DEFAULT 'no_recommendation',
    summary TEXT DEFAULT NULL,
    strengths TEXT DEFAULT NULL,
    weaknesses TEXT DEFAULT NULL,
    suggestions TEXT DEFAULT NULL,
    detailed_feedback JSON DEFAULT NULL,
    created_at DATETIME(3) DEFAULT (NOW()),
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
