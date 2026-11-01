# ⚙️ SKILLHUB Backend REST API

Backend API for **SKILLHUB**, the official Learning Management System for **Satyug Darshan Institute of Engineering & Technology (SDIET)**.

---

## 🛠️ Tech Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT) & Bcrypt password hashing
- **File Uploads**: Multer (sanitized, size-limited, type-validated)

---

## 📁 Backend Directory Layout

```
backend/
├── .env.example              # Environment variables template
├── .env                      # Local environment settings
├── .gitignore                # Ignored files (node_modules, uploads, .env)
├── package.json              # Dependencies and run scripts
├── README.md                 # Backend documentation
├── uploads/                  # Secure file storage
│   ├── notes/                # Lecture notes & presentation files (PDF/PPT)
│   └── submissions/          # Student homework submissions (PDF/DOC)
└── src/
    ├── config/
    │   └── db.js             # Mongoose connection & status checker
    ├── controllers/          # Business logic handlers
    │   ├── announcementController.js
    │   ├── assignmentController.js
    │   ├── authController.js
    │   ├── departmentController.js
    │   ├── materialController.js
    │   ├── semesterController.js
    │   ├── subjectController.js
    │   ├── submissionController.js
    │   ├── userController.js
    │   └── videoController.js
    ├── middleware/
    │   ├── auth.js           # JWT authentication & role authorization
    │   ├── errorHandler.js   # Centralized error handler
    │   ├── upload.js         # Multer configuration for file uploads
    │   └── validate.js       # Request body validation helper
    ├── models/               # Mongoose schema definitions
    │   ├── Announcement.js
    │   ├── Assignment.js
    │   ├── Department.js
    │   ├── Material.js
    │   ├── Semester.js
    │   ├── Subject.js
    │   ├── Submission.js
    │   ├── User.js
    │   └── VideoLecture.js
    ├── routes/               # Express REST API endpoints
    │   ├── announcementRoutes.js
    │   ├── assignmentRoutes.js
    │   ├── authRoutes.js
    │   ├── departmentRoutes.js
    │   ├── materialRoutes.js
    │   ├── semesterRoutes.js
    │   ├── subjectRoutes.js
    │   ├── submissionRoutes.js
    │   ├── userRoutes.js
    │   └── videoRoutes.js
    ├── utils/
    │   └── seedAdmin.js      # CLI tool to create default admin account
    ├── app.js                # Express app configuration & middleware
    └── server.js             # Server startup entrypoint
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment (`.env`)
Make sure your `.env` contains:
```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/skillhub
JWT_SECRET=skillhub_jwt_super_secret_key_sdiet_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_SETUP_KEY=sdiet_admin_master_setup_key_2026
MAX_FILE_SIZE_MB=25
```

### 3. Seed Initial Admin Account
*(Requires running MongoDB)*
```bash
npm run seed:admin
```
- Default Email: `admin@sdiet.ac.in`
- Default Password: `AdminPassword@123`

### 4. Run Development Server
```bash
npm run dev
```
The server will start on `http://localhost:5001`.

---

## 📡 Health Check

- **URL**: `GET http://localhost:5001/api/health`
- **Sample Response**:
```json
{
  "status": "ok",
  "message": "SKILLHUB Backend API is operational",
  "uptime": "12s",
  "database": {
    "isConnected": true,
    "state": "connected",
    "host": "127.0.0.1",
    "databaseName": "skillhub"
  },
  "environment": "development",
  "version": "1.0.0"
}
```

---

## 🔑 Complete API Endpoints

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Student self-registration (name, email, password, rollNumber, department, semester) |
| `POST` | `/api/auth/login` | Public | User login (Student, Faculty, Admin), returns JWT token & user profile |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user's profile |
| `POST` | `/api/auth/logout` | Authenticated | Invalidate session client-side |
| `POST` | `/api/auth/setup-admin` | Protected (Key) | Bootstrap initial admin using `x-admin-setup-key` header |

### 2. Departments (`/api/departments`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/departments` | Public | List all active college departments (e.g. CSE, ME) |
| `GET` | `/api/departments/:id` | Public | Get single department details |
| `POST` | `/api/departments` | Admin | Create department |
| `PUT` | `/api/departments/:id` | Admin | Update department |
| `DELETE` | `/api/departments/:id` | Admin | Deactivate department |

### 3. Semesters (`/api/semesters`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/semesters?department=:id` | Public | List semesters for a department |
| `POST` | `/api/semesters` | Admin | Create semester (1 to 8) |
| `PUT` | `/api/semesters/:id` | Admin | Update semester |
| `DELETE` | `/api/semesters/:id` | Admin | Deactivate semester |

### 4. Subjects (`/api/subjects`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/subjects` | Authenticated | Role-filtered: Student sees their semester subjects; Faculty sees assigned; Admin sees all |
| `GET` | `/api/subjects/:id` | Authenticated | Detailed subject view with syllabus and faculty contact |
| `POST` | `/api/subjects` | Admin | Create subject and assign faculty |
| `PUT` | `/api/subjects/:id` | Admin | Update subject or reassign faculty |
| `DELETE` | `/api/subjects/:id` | Admin | Deactivate subject |

### 5. Study Materials & Notes (`/api/materials`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/materials/subject/:subjectId` | Authenticated | View notes organized by unit (PDF/PPT) |
| `POST` | `/api/materials` | Faculty, Admin | Upload lecture notes/slides (multipart/form-data) |
| `GET` | `/api/materials/download/:id` | Authenticated | Secure file download with traversal protection |
| `DELETE` | `/api/materials/:id` | Faculty, Admin | Delete material |

### 6. Video Lectures (`/api/videos`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/videos/subject/:subjectId` | Authenticated | View video lectures by unit |
| `POST` | `/api/videos` | Faculty, Admin | Post video lecture with YouTube/Drive embed link |
| `PUT` | `/api/videos/:id` | Faculty, Admin | Update video details |
| `DELETE` | `/api/videos/:id` | Faculty, Admin | Remove video lecture |

### 7. Assignments (`/api/assignments`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/assignments/subject/:subjectId` | Authenticated | List all assignments with due dates |
| `GET` | `/api/assignments/:id` | Authenticated | Get assignment details |
| `POST` | `/api/assignments` | Faculty, Admin | Create assignment (with optional teacher reference file) |
| `PUT` | `/api/assignments/:id` | Faculty, Admin | Edit assignment |
| `DELETE` | `/api/assignments/:id` | Faculty, Admin | Deactivate assignment |

### 8. Submissions & Grading (`/api/submissions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/submissions/:assignmentId` | Student | Upload assignment response (PDF/DOC) |
| `GET` | `/api/submissions/my` | Student | View all own submissions and academic progress metrics |
| `GET` | `/api/submissions/assignment/:assignmentId` | Faculty, Admin | View all student submissions for an assignment |
| `PUT` | `/api/submissions/:id/grade` | Faculty, Admin | Assign marks and written feedback |
| `GET` | `/api/submissions/download/:id` | Authenticated | Download student submission file |

### 9. Announcements (`/api/announcements`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/announcements` | Authenticated | Role-targeted notices (College, Department, Subject) |
| `POST` | `/api/announcements` | Faculty, Admin | Post announcement |
| `DELETE` | `/api/announcements/:id` | Faculty, Admin | Delete announcement |

### 10. User Management (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Admin | List users (filters: role, department, semester, search) |
| `POST` | `/api/users` | Admin | Create student or faculty account |
| `GET` | `/api/users/:id` | Admin, Self | Get profile |
| `PUT` | `/api/users/:id` | Admin, Self | Update user details |
| `DELETE` | `/api/users/:id` | Admin | Deactivate user account |
