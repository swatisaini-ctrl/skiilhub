# 🎓 SKILLHUB — Project Master Plan
### Learning Management System for Satyug Darshan Institute of Engineering and Technology (SDIET)

---

## 📌 1. What We Are Building

**SKILLHUB** is a modern, full-stack Learning Management System (LMS) specifically tailored for **Satyug Darshan Institute of Engineering and Technology (SDIET)**.

### Why SKILLHUB?
In a college environment, students and teachers often face scattered communication: notes shared on WhatsApp, assignments submitted over email, and video links lost in group chats. SKILLHUB provides **one centralized campus portal** where:
- **Students** can access study materials, watch recorded lectures, submit assignments, and track their academic journey.
- **Faculty** can upload lecture notes (PDF/PPT), post video classes, assign homework, grade submissions, and broadcast urgent college announcements.
- **Administrators** can organize academic departments, manage semesters, create subjects, and maintain student & faculty records.

---

## 👥 2. User Roles Overview

The system has three distinct types of users, each with their own specialized permissions and private dashboard:

```
                  ┌────────────────────────┐
                  │        SKILLHUB        │
                  └───────────┬────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
         ▼                    ▼                    ▼
   👨‍🎓 Student           👩‍🏫 Faculty           🛡️ Admin
   - Learn & Watch      - Teach & Upload     - Manage & Oversee
   - Submit Work        - Grade & Review     - Department/Subjects
   - Track Progress     - Announce           - Student & Staff Data
```

---

## 🌐 3. All Website Pages (Sitemap)

### A. Public / Authentication Pages
1. **Landing Page (`/`)**:
   - Welcome banner with SDIET branding.
   - Quick highlights of college achievements, departments, and portal features.
   - "Login to Portal" button.
2. **Login Page (`/login`)**:
   - Single clean login form (Email & Password).
   - Automatic role detection: seamlessly redirects Student, Faculty, or Admin to their respective portal.
3. **Forgot / Reset Password (`/forgot-password`)**:
   - Password recovery assistance.

---

### B. Student Portal (`/student/*`)
1. **Student Dashboard (`/student/dashboard`)**:
   - Welcome message with student name, roll number, department, and current semester.
   - Quick stats: Enrolled subjects, pending assignments, recent grades.
   - Latest campus notices banner.
2. **My Subjects & Courses (`/student/subjects`)**:
   - Grid cards of all subjects for the student's current semester.
3. **Subject Classroom View (`/student/subjects/:id`)**:
   - Tab 1: **Lecture Videos** (organized by chapter/unit).
   - Tab 2: **Notes & Study Material** (PDF and PPT downloads).
   - Tab 3: **Assignments** (active homework and deadlines).
   - Tab 4: **Announcements** (subject-specific notices from the teacher).
4. **Video Lecture Player (`/student/watch/:videoId`)**:
   - Distraction-free video streaming player with chapter timestamps and lecture notes attachment.
5. **Assignment Submission Page (`/student/assignments/:id`)**:
   - Problem statement, deadline countdown, and attachment download.
   - File upload area (submit PDF/DOCX) + text notes.
   - Submission status badge (Pending / Submitted / Graded).
6. **Grades & Feedback Page (`/student/grades`)**:
   - List of all submitted assignments, marks scored, and teacher remarks.
7. **Notice Board / Announcements (`/student/announcements`)**:
   - SDIET college-wide notices and department announcements.
8. **Student Profile & Progress (`/student/profile`)**:
   - Personal details, enrolled semester, assignment completion rate.

---

### C. Faculty Portal (`/faculty/*`)
1. **Faculty Dashboard (`/faculty/dashboard`)**:
   - Overview stats: Assigned subjects, total students, pending assignment submissions to grade.
   - Quick action shortcuts: "Upload Note", "Add Lecture", "Create Assignment", "Post Notice".
2. **My Allocated Subjects (`/faculty/subjects`)**:
   - List of subjects assigned to this faculty member for the active semester.
3. **Subject Management Hub (`/faculty/subjects/:id`)**:
   - Control center to upload notes, add video lectures, and create assignments for that specific subject.
4. **Study Material Manager (`/faculty/materials/upload`)**:
   - Upload PDF notes, presentation slides (PPT/PPTX), syllabus documents, and reference book links.
5. **Video Lecture Manager (`/faculty/videos/add`)**:
   - Add video lectures (via YouTube/Drive embed or direct video link) with title, unit number, and description.
6. **Assignment Creator (`/faculty/assignments/new`)**:
   - Form to define title, problem description, deadline date & time, maximum marks, and reference attachments.
7. **Assignment Evaluation & Grading (`/faculty/assignments/:id/submissions`)**:
   - Table of all student submissions for an assignment.
   - Preview/Download student work.
   - Input marks and write constructive feedback.
8. **Announcement Broadcaster (`/faculty/announcements/new`)**:
   - Post an announcement targeted to a specific subject, semester, or the entire department.

---

### D. Admin Portal (`/admin/*`)
1. **Admin Dashboard (`/admin/dashboard`)**:
   - High-level college statistics: Total students, faculty members, departments, active subjects.
   - System activity logs.
2. **Department Management (`/admin/departments`)**:
   - Create and manage college branches (e.g., Computer Science, Mechanical, Electronics, Civil).
3. **Semester Management (`/admin/semesters`)**:
   - Configure academic semesters (Semester 1 through Semester 8).
4. **Subject Management (`/admin/subjects`)**:
   - Add new subjects (Course code, name, credits, semester, department).
   - Assign primary faculty to subjects.
5. **Student Directory (`/admin/students`)**:
   - View, add, search, filter, and deactivate student accounts.
   - Assign student roll numbers, branches, and semesters.
6. **Faculty Directory (`/admin/faculty`)**:
   - Register faculty accounts, assign department designations, and edit profiles.

---

## ⚡ 4. Detailed Feature Breakdown

| Feature Module | Student | Faculty | Admin | Description |
| :--- | :---: | :---: | :---: | :--- |
| **Authentication & RBAC** | ✅ | ✅ | ✅ | Secure login with Role-Based Access Control (JWT). |
| **Profile Management** | ✅ | ✅ | ✅ | View personal info, contact info, and role credentials. |
| **Department & Semester Engine** | 👁️ (View) | 👁️ (View) | 🛠️ (Manage) | Admin defines college structure; users see their matching level. |
| **Subject Allotment** | 👁️ (View) | 👁️ (View) | 🛠️ (Manage) | Admin maps subjects to faculty; students see semester subjects. |
| **Notes & Materials (PDF/PPT)** | 📥 (Download) | 📤 (Upload) | 👁️ (View) | Upload lecture notes, categorize by unit, download in 1 click. |
| **Video Lecture Hub** | 🎥 (Watch) | 🎬 (Publish) | 👁️ (View) | Add video lessons with title, unit, and description. |
| **Assignments & Deadlines** | ✍️ (Submit) | 📝 (Create) | 👁️ (View) | Create homework with deadlines; students upload responses. |
| **Grading & Feedback** | 📊 (View) | 💯 (Grade) | 👁️ (View) | Teachers evaluate submissions, assign marks, and write reviews. |
| **Campus Announcements** | 📢 (Read) | 📢 (Post) | 📢 (Broadcast)| Share urgent updates, exams dates, and holiday notices. |
| **Progress Tracker** | 📈 (Personal) | 📊 (Class stats) | 📊 (Institute) | Visual indicator of completed assignments & subject coverage. |

---

## 🛠️ 5. Technologies Required

We will build SKILLHUB using the popular **MERN Stack** (MongoDB, Express.js, React.js, Node.js) combined with modern styling tools.

### Frontend (Client-side)
- **React.js**: JavaScript library for creating modular, reusable user interface components.
- **Tailwind CSS**: Modern utility-first CSS framework for clean, responsive, and professional styling.
- **React Router**: Enables multi-page navigation without refreshing the browser (Single Page Application experience).
- **Lucide React**: Clean and modern icons for dashboards and buttons.
- **Axios**: HTTP library to send requests from React to the backend server.

### Backend (Server-side)
- **Node.js**: Fast JavaScript runtime environment executing backend logic.
- **Express.js**: Lightweight web server framework to build secure REST API endpoints.
- **JSON Web Tokens (JWT)**: Handles secure user login and generates tamper-proof authentication tokens.
- **Bcrypt.js**: One-way cryptographic hashing to store passwords safely (never stored in plain text).
- **Multer**: Backend middleware for handling file uploads (PDF, PPT, DOCX).

### Database (Data Storage)
- **MongoDB**: NoSQL database that stores data in flexible, JSON-like documents.
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB to enforce clear data schemas (Users, Subjects, Assignments, etc.).

### Cloud & Storage
- **File Storage**: Local disk storage or Cloudinary (for notes, assignments, and profile pictures).

---

## 🔌 6. How Frontend, Backend, and Database Connect

Here is how the entire system works together behind the scenes:

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Faculty / Admin
    participant Frontend as React.js + Tailwind CSS (Browser)
    participant Backend as Node.js + Express.js (REST API Server)
    participant Database as MongoDB (Database)

    User->>Frontend: Enters login credentials (email & password)
    Frontend->>Backend: POST /api/auth/login with credentials
    Backend->>Database: Query user collection to check user & password hash
    Database-->>Backend: Returns user record
    Backend-->>Frontend: Returns Success + JWT Token + Role (Student/Faculty/Admin)
    Note over Frontend: Saves token securely and redirects to user dashboard

    User->>Frontend: Clicks "Download Subject Notes"
    Frontend->>Backend: GET /api/materials/subject/123 (with Auth Token)
    Backend->>Backend: Verifies JWT token & permissions
    Backend->>Database: Query materials for Subject 123
    Database-->>Backend: Returns list of PDF/PPT files
    Backend-->>Frontend: JSON data with file download URLs
    Frontend-->>User: Renders beautiful list of downloadable notes
```

### The 3 Core Communication Rules:
1. **Frontend to Backend**: React never touches the database directly. It communicates with the backend by sending HTTP requests (`GET`, `POST`, `PUT`, `DELETE`) to specific URLs called **API endpoints** (e.g., `http://localhost:5000/api/assignments`).
2. **Backend to Database**: Express receives requests, checks permissions, and queries MongoDB using Mongoose models (e.g., `Assignment.find({ subjectId })`).
3. **Database to Frontend**: MongoDB returns data to Express, which packages it as clean **JSON** and sends it back to React to render on the screen.

---

## 🗺️ 7. Step-by-Step Implementation Roadmap

To keep things simple, organized, and stress-free, we will build SKILLHUB step by step across **7 distinct phases**:

```
 ┌───────────────────────────────────────────────────────────────┐
 │               SKILLHUB DEVELOPMENT ROADMAP                    │
 └───────────────────────────────────────────────────────────────┘
   Phase 1: Project Architecture & Environment Setup
       │
   Phase 2: Database Modeling (Mongoose Schemas)
       │
   Phase 3: Backend Authentication & Security (JWT + Roles)
       │
   Phase 4: Core Backend APIs (Subjects, Notes, Assignments)
       │
   Phase 5: Frontend Scaffolding & Design System (React + Tailwind)
       │
   Phase 6: Portal Development (Student, Faculty & Admin Dashboards)
       │
   Phase 7: End-to-End Testing, Polish & College Presentation Prep
```

### Detailed Phase Milestones:

#### 🔹 Phase 1: Architecture & Folder Setup
- Initialize the root folder structure separating `client/` (Frontend) and `server/` (Backend).
- Set up `package.json` for backend and React app with Tailwind CSS for frontend.
- Configure environment variables (`.env`).

#### 🔹 Phase 2: Database Schema Design
- Design Mongoose models in MongoDB:
  - `User`: Name, email, password, role (`student` | `faculty` | `admin`), department, semester.
  - `Department`: Name, code (e.g., CSE, ECE).
  - `Subject`: Title, code, semester, department, assigned faculty.
  - `Material`: Title, description, file URL, file type (PDF/PPT), unit number, subject reference.
  - `VideoLecture`: Title, description, video link/embed URL, unit number, subject reference.
  - `Assignment`: Title, description, file attachment, deadline date, total marks, subject reference.
  - `Submission`: Student reference, assignment reference, submitted file URL, marks, feedback, submission date.
  - `Announcement`: Title, message, priority, target audience, posted by.

#### 🔹 Phase 3: Authentication & Security
- Implement registration and login API endpoints with Bcrypt password hashing.
- Issue JWT tokens containing user ID and role.
- Build role-verification middleware:
  - `verifyToken`: Confirms the user is logged in.
  - `isStudent`, `isFaculty`, `isAdmin`: Guards endpoints so only authorized roles can access them.

#### 🔹 Phase 4: Core Backend Business Logic & APIs
- **Admin APIs**: CRUD for departments, semesters, subjects, faculty, and students.
- **Faculty APIs**: Upload study materials, add videos, create assignments, grade submissions, post notices.
- **Student APIs**: Fetch enrolled subjects, view notes/videos, submit assignment files, view grades.
- Configure **Multer** for safe handling of PDF/PPT file uploads.

#### 🔹 Phase 5: Frontend UI & Design System
- Setup Tailwind CSS with a clean college-themed color palette (Navy Blue, Slate, White, Emerald Green accents).
- Create reusable UI components: Navbar, Sidebar, Stat Card, Table, Modal dialogs, File Upload Dropzone, and Status Badges.
- Implement React Router with **Protected Routes** (e.g., prevent students from opening `/admin` or `/faculty` URLs).

#### 🔹 Phase 6: Full Integration (Connecting UI with API)
- Connect Student Dashboard with live database data.
- Connect Faculty Dashboard to upload notes and view submitted student files.
- Connect Admin Dashboard to create departments, assign subjects, and manage users.
- Add toast notifications (success/error alerts) for smooth user experience.

#### 🔹 Phase 7: Testing & Final Presentation Prep
- Test all three user flows end-to-end:
  1. Admin creates a subject and assigns a Faculty member.
  2. Faculty uploads a PDF note and creates an assignment.
  3. Student logs in, downloads the PDF, submits the assignment.
  4. Faculty grades the assignment and gives feedback.
  5. Student views the grade.
- Verify security, responsiveness on mobile/tablet screens, and prepare a presentation demo.

---

## 🎯 Next Steps

With the project plan clearly outlined:
1. Review the plan above.
2. When you are ready, we will proceed to **Phase 1** (Setting up our backend and frontend project folders).
