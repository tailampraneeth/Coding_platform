# Institute Coding Contest Platform API Specification

This document outlines the Express REST endpoints, request/response formats, security parameters, and error status codes.

---

## Base Configuration

*   **URL:** `http://localhost:5000`
*   **Default Headers:**
    ```http
    Content-Type: application/json
    ```
*   **Authenticated Headers:**
    ```http
    Authorization: Bearer <Supabase_JWT_Session_Token>
    ```

---

## Authentication Endpoints

### 1. Register User
*   **Path:** `POST /auth/register`
*   **Access:** Public
*   **Request Body:**
    ```json
    {
      "name": "Alice Smith",
      "email": "student@institute.edu",
      "password": "password123",
      "role": "Student"
    }
    ```
*   **Success Response (201 Created):**
    ```json
    {
      "success": true,
      "data": {
        "token": "eyJhbGciOi...",
        "user": {
          "id": "d2a6b0c2-...",
          "name": "Alice Smith",
          "email": "student@institute.edu",
          "role": "Student",
          "avatar": "https://api.dicebear.com/...",
          "current_streak": 0,
          "longest_streak": 0,
          "total_solved": 0
        }
      },
      "message": "Registration successful"
    }
    ```

### 2. Login User
*   **Path:** `POST /auth/login`
*   **Access:** Public
*   **Request Body:**
    ```json
    {
      "email": "student@institute.edu",
      "password": "password123"
    }
    ```
*   **Success Response (200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "token": "eyJhbGciOi...",
        "user": {
          "id": "d2a6b0c2-...",
          "name": "Alice Smith",
          "email": "student@institute.edu",
          "role": "Student",
          "avatar": "https://api.dicebear.com/..."
        }
      },
      "message": "Login successful"
    }
    ```

### 3. Retrieve Profile
*   **Path:** `GET /auth/profile`
*   **Access:** Authenticated (Student, Teacher, Admin)
*   **Success Response (200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "id": "d2a6b0c2-...",
        "name": "Alice Smith",
        "email": "student@institute.edu",
        "role": "Student",
        "avatar": "https://api.dicebear.com/...",
        "current_streak": 3,
        "longest_streak": 5,
        "total_solved": 2,
        "created_at": "2026-06-29T19:00:00Z"
      },
      "message": "Profile retrieved successfully"
    }
    ```

---

## Problems Endpoints

### 1. List Problems
*   **Path:** `GET /problems`
*   **Access:** Authenticated (Student, Teacher, Admin)
*   **Success Response (200 OK):**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "01a6b0c1-...",
          "title": "Two Sum",
          "difficulty": "Easy",
          "tags": ["arrays", "hash-table"]
        }
      ],
      "message": "Problems retrieved successfully"
    }
    ```

### 2. Create Problem
*   **Path:** `POST /problems`
*   **Access:** Authenticated (Teacher, Admin Only)
*   **Request Body:**
    ```json
    {
      "title": "Reverse a String",
      "description": "Write a function that reverses a string.",
      "difficulty": "Easy",
      "time_limit": 1000,
      "memory_limit": 128,
      "testCases": [
        { "input": "hello", "expected_output": "olleh", "is_hidden": false }
      ]
    }
    ```
*   **Success Response (201 Created):**
    ```json
    {
      "success": true,
      "data": {
        "id": "02a6b0c2-...",
        "title": "Reverse a String"
      },
      "message": "Problem created successfully"
    }
    ```

---

## Submissions & Grading Endpoints

### 1. Submit Code for Grading
*   **Path:** `POST /submit`
*   **Access:** Authenticated (Student, Teacher, Admin)
*   **Rate Limit:** 6 submissions per minute
*   **Request Body:**
    ```json
    {
      "problemId": "01a6b0c1-...",
      "code": "print('hello')",
      "language": "python",
      "contestId": null
    }
    ```
*   **Success Response (200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "verdict": "Accepted",
        "executionTime": 25,
        "memoryUsage": 8000,
        "passedCount": 3,
        "totalCount": 3,
        "failedTestCase": null
      },
      "message": "Code graded successfully"
    }
    ```

---

## Health & Metrics Endpoints

### 1. Server Health Check
*   **Path:** `GET /health`
*   **Access:** Public
*   **Success Response (200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "status": "ok",
        "database": "connected",
        "judge": "ready",
        "dbLatencyMs": 45,
        "serverUptimeSec": 320,
        "version": "1.1.0",
        "timestamp": "2026-06-30T02:00:00Z"
      },
      "message": "System health diagnostics loaded"
    }
    ```
