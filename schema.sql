-- Drop existing tables if they exist (clean setup)
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS contest_participants CASCADE;
DROP TABLE IF EXISTS contest_problems CASCADE;
DROP TABLE IF EXISTS contests CASCADE;
DROP TABLE IF EXISTS test_cases CASCADE;
DROP TABLE IF EXISTS problems CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255), -- Legacy / Nullable (passwords managed securely by Supabase Auth)
    role VARCHAR(50) NOT NULL CHECK (role IN ('Student', 'Teacher', 'Admin')),
    avatar VARCHAR(255) DEFAULT 'https://api.dicebear.com/7.x/bottts/svg?seed=default',
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    total_solved INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Problems Table
CREATE TABLE problems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    constraints TEXT,
    input_format TEXT,
    output_format TEXT,
    sample_input TEXT,
    sample_output TEXT,
    time_limit INT DEFAULT 2000, -- in ms
    memory_limit INT DEFAULT 256, -- in MB
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- TestCases Table
CREATE TABLE test_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_hidden BOOLEAN DEFAULT FALSE
);

-- Contests Table
CREATE TABLE contests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    visibility VARCHAR(50) DEFAULT 'Public' CHECK (visibility IN ('Public', 'Private')),
    status VARCHAR(50) DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Active', 'Ended')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ContestProblems (Join Table)
CREATE TABLE contest_problems (
    contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
    problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
    PRIMARY KEY (contest_id, problem_id)
);

-- ContestParticipants (Join Table)
CREATE TABLE contest_participants (
    contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (contest_id, user_id)
);

-- Submissions Table
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    contest_id UUID REFERENCES contests(id) ON DELETE SET NULL,
    problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
    language VARCHAR(50) NOT NULL,
    code TEXT NOT NULL,
    verdict VARCHAR(100) NOT NULL, -- 'Accepted', 'Wrong Answer', etc.
    execution_time INT DEFAULT 0, -- in ms
    memory_usage INT DEFAULT 0, -- in KB
    passed_test_cases INT DEFAULT 0,
    total_test_cases INT DEFAULT 0,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for performance
CREATE INDEX idx_problems_difficulty ON problems(difficulty);
CREATE INDEX idx_submissions_user ON submissions(user_id);
CREATE INDEX idx_submissions_problem ON submissions(problem_id);
CREATE INDEX idx_submissions_verdict ON submissions(verdict);
CREATE INDEX idx_contest_problems_contest ON contest_problems(contest_id);
CREATE INDEX idx_contest_participants_user ON contest_participants(user_id);

-- Insert Seed Users (Teacher password: "password123" hashed using bcrypt with 10 rounds)
-- Hashed value for 'password123': $2a$10$tZ2R8B7Kj7p4VeeU4J55zuxqGv1/wP3V4Z7l05/3/1jC7K85iS9fG
INSERT INTO users (id, name, email, password, role, avatar, current_streak, longest_streak, total_solved) VALUES 
('d1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 'Professor Clark', 'teacher@institute.edu', '$2a$10$tZ2R8B7Kj7p4VeeU4J55zuxqGv1/wP3V4Z7l05/3/1jC7K85iS9fG', 'Teacher', 'https://api.dicebear.com/7.x/bottts/svg?seed=Clark', 0, 0, 0),
('d2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9200', 'Alice Smith', 'student@institute.edu', '$2a$10$tZ2R8B7Kj7p4VeeU4J55zuxqGv1/wP3V4Z7l05/3/1jC7K85iS9fG', 'Student', 'https://api.dicebear.com/7.x/bottts/svg?seed=Alice', 3, 5, 2),
('d3a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9300', 'Bob Jones', 'bob@institute.edu', '$2a$10$tZ2R8B7Kj7p4VeeU4J55zuxqGv1/wP3V4Z7l05/3/1jC7K85iS9fG', 'Student', 'https://api.dicebear.com/7.x/bottts/svg?seed=Bob', 1, 1, 1);

-- Insert Seed Problems
INSERT INTO problems (id, title, description, difficulty, constraints, input_format, output_format, sample_input, sample_output, time_limit, memory_limit, created_by, tags) VALUES
('01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', 
 'Two Sum', 
 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nInput format: First line contains array size N and target target, next line contains N space-separated integers.\nOutput format: Two space-separated indices.', 
 'Easy', 
 '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9', 
 'First line: N and Target\nSecond line: N space-separated integers', 
 'Indices of the two numbers separated by a space.', 
 '4 9\n2 7 11 15', 
 '0 1', 
 2000, 
 256, 
 'd1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 
 ARRAY['arrays', 'hash-table']),
 
('02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002', 
 'Reverse a String', 
 'Write a function that reverses a string. The input string is given as a sequence of characters.\n\nInput format: A single line containing the string.\nOutput format: The reversed string.', 
 'Easy', 
 '1 <= string.length <= 10^5', 
 'A single line string', 
 'The reversed string', 
 'hello', 
 'olleh', 
 1000, 
 128, 
 'd1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 
 ARRAY['strings']),

('03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003', 
 'Fibonacci Number', 
 'The Fibonacci numbers, commonly denoted F(n) form a sequence, called the Fibonacci sequence, such that each number is the sum of the two preceding ones, starting from 0 and 1.\nGiven n, calculate F(n).\n\nInput format: A single integer N.\nOutput format: A single integer F(N).', 
 'Easy', 
 '0 <= n <= 30', 
 'An integer N', 
 'F(N)', 
 '4', 
 '3', 
 2000, 
 256, 
 'd1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 
 ARRAY['math', 'dynamic-programming']);

-- Insert Test Cases
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden) VALUES
('01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', '4 9\n2 7 11 15', '0 1', FALSE),
('01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', '3 6\n3 2 4', '1 2', FALSE),
('01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', '2 6\n3 3', '0 1', TRUE),

('02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002', 'hello', 'olleh', FALSE),
('02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002', 'Hannah', 'hannaH', FALSE),
('02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002', 'a b c', 'c b a', TRUE),

('03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003', '2', '1', FALSE),
('03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003', '3', '2', FALSE),
('03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003', '4', '3', FALSE),
('03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003', '10', '55', TRUE);

-- Insert Seed Contests
INSERT INTO contests (id, title, description, start_time, end_time, created_by, visibility, status) VALUES
('11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', 
 'Summer Coding Sprint 2026', 
 'Welcome to the annual Summer Coding Sprint. Solve 3 algorithmic challenges within 2 hours. Good luck!', 
 CURRENT_TIMESTAMP - INTERVAL '30 minutes', 
 CURRENT_TIMESTAMP + INTERVAL '90 minutes', 
 'd1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 
 'Public', 
 'Active'),
 
('12a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9020', 
 'Weekly Practice Contest #12', 
 'Weekly coding challenge to hone your data structures and algorithms skills.', 
 CURRENT_TIMESTAMP + INTERVAL '1 day', 
 CURRENT_TIMESTAMP + INTERVAL '1 day 2 hours', 
 'd1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9100', 
 'Public', 
 'Upcoming');

-- Insert Contest Problems
INSERT INTO contest_problems (contest_id, problem_id) VALUES
('11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', '01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001'),
('11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', '02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002'),
('12a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9020', '03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003');

-- Insert Contest Participants
INSERT INTO contest_participants (contest_id, user_id) VALUES
('11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', 'd2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9200'),
('11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', 'd3a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9300');

-- Insert Submissions
INSERT INTO submissions (id, user_id, contest_id, problem_id, language, code, verdict, execution_time, memory_usage, passed_test_cases, total_test_cases, submitted_at) VALUES
('21a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9031', 'd2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9200', '11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', '01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', 'javascript', 'const fs = require("fs"); const input = fs.readFileSync(0, "utf-8").trim().split("\n"); ...', 'Accepted', 45, 12000, 3, 3, CURRENT_TIMESTAMP - INTERVAL '20 minutes'),
('22a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9032', 'd2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9200', '11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', '02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002', 'python', 'import sys; input_str = sys.stdin.read().strip(); print(input_str[::-1])', 'Accepted', 12, 8000, 3, 3, CURRENT_TIMESTAMP - INTERVAL '10 minutes'),
('23a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9033', 'd3a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9300', '11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010', '01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001', 'python', 'import sys; # buggy sum', 'Wrong Answer', 10, 8000, 1, 3, CURRENT_TIMESTAMP - INTERVAL '15 minutes');

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contest_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE contest_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Row Level Security (RLS) Policies

-- Users Policies
CREATE POLICY "Allow public read users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow users to update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Allow users to insert own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Problems Policies
CREATE POLICY "Allow anyone to view problems" ON problems FOR SELECT USING (true);
CREATE POLICY "Allow teachers and admins to insert problems" ON problems FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));
CREATE POLICY "Allow teachers and admins to update problems" ON problems FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));
CREATE POLICY "Allow teachers and admins to delete problems" ON problems FOR DELETE 
  USING (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));

-- Test Cases Policies
CREATE POLICY "Allow teachers and admins to manage test cases" ON test_cases FOR ALL 
  USING (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));
CREATE POLICY "Allow students to view public test cases" ON test_cases FOR SELECT 
  USING (NOT is_hidden);

-- Contests Policies
CREATE POLICY "Allow anyone to read contests" ON contests FOR SELECT USING (true);
CREATE POLICY "Allow teachers and admins to manage contests" ON contests FOR ALL 
  USING (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));

-- Contest Problems Policies
CREATE POLICY "Allow read contest problems" ON contest_problems FOR SELECT USING (true);
CREATE POLICY "Allow manage contest problems for teachers and admins" ON contest_problems FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));

-- Contest Participants Policies
CREATE POLICY "Allow read contest participants" ON contest_participants FOR SELECT USING (true);
CREATE POLICY "Allow join contest for self" ON contest_participants FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Submissions Policies
CREATE POLICY "Allow select submissions for self or teachers" ON submissions FOR SELECT
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role IN ('Teacher', 'Admin')));
CREATE POLICY "Allow insert submissions for self" ON submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
