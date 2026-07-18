# Employee Management System (EMS)

A full-stack Employee Management System with secure authentication, role-based access control, employee management, and organizational hierarchy features.

## Tech Stack

### Frontend
- React.js with TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts (for dashboard charts)
- Lucide React (icons)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT (JSON Web Tokens)
- bcryptjs (password hashing)
- express-validator (input validation)

## Features

### Authentication
- Secure login/logout with JWT tokens
- Password hashing with bcrypt
- Protected routes
- Role-based access control

### Roles & Permissions
- **Super Admin**: Full access, can assign roles/managers, perform all CRUD operations
- **HR Manager**: Can create/edit/view employees, cannot delete or assign Super Admin role
- **Employee**: Can view/edit own profile only (limited fields)

### Dashboard
- Total employees count
- Active/Inactive employees count
- Department count
- Visual charts for employee status and department distribution

### Employee Management
- Full CRUD operations
- Fields: Employee ID, Name, Email, Phone, Department, Designation, Salary, Joining Date, Status, Role, Reporting Manager, Profile Image
- Search by name/email
- Filter by department, role, status
- Sort by joining date and name
- Pagination
- Soft delete

### Organizational Hierarchy
- Assign reporting manager
- Display reporting tree
- Prevent circular reporting
- Show direct reports

### Bonus Features
- Dark mode
- Pagination
- Soft delete
- Responsive design

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file in the backend directory with the following:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/employee_management_system
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
```

4. Seed the database with initial data:
```bash
node seed.js
```

This will create sample users with the following credentials:
- Super Admin: `admin@ems.com` / `admin123`
- HR Manager: `hr@ems.com` / `hr123`
- Employee: `emp@ems.com` / `emp123`

5. Start the backend server:
```bash
npm run dev
```
The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm run dev
```
The frontend will run on `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### POST /auth/login
Login user and receive JWT token.

**Request Body:**
```json
{
  "email": "admin@ems.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Smith",
    "email": "admin@ems.com",
    "role": "Super Admin",
    "employeeId": "EMP001"
  }
}
```

#### POST /auth/logout
Logout user (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### GET /auth/me
Get current user details (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "employeeId": "EMP001",
    "name": "John Smith",
    "email": "admin@ems.com",
    "phone": "9876543210",
    "department": "Engineering",
    "designation": "CTO",
    "salary": 150000,
    "joiningDate": "2020-01-15T00:00:00.000Z",
    "status": "Active",
    "role": "Super Admin",
    "reportingManager": null,
    "profileImage": null
  }
}
```

### Employee Endpoints

#### GET /employees
Get all employees with search, filter, and pagination (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `search`: Search by name or email
- `department`: Filter by department
- `role`: Filter by role
- `status`: Filter by status
- `sortBy`: Sort field (default: joiningDate)
- `sortOrder`: Sort order - asc or desc (default: desc)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example:**
```
GET /employees?search=john&department=Engineering&status=Active&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "total": 25,
  "page": 1,
  "pages": 3,
  "employees": [...]
}
```

#### GET /employees/:id
Get single employee by ID (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "employee": {
    "_id": "employee_id",
    "employeeId": "EMP001",
    "name": "John Smith",
    ...
  }
}
```

#### POST /employees
Create new employee (requires Super Admin or HR Manager role).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "employeeId": "EMP011",
  "name": "Jane Doe",
  "email": "jane@ems.com",
  "password": "password123",
  "phone": "9876543220",
  "department": "Engineering",
  "designation": "Developer",
  "salary": 60000,
  "joiningDate": "2023-01-01",
  "status": "Active",
  "role": "Employee",
  "reportingManager": "manager_id"
}
```

**Response:**
```json
{
  "success": true,
  "employee": {
    "_id": "new_employee_id",
    ...
  }
}
```

#### PUT /employees/:id
Update employee (requires authentication, permissions based on role).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:** (all fields optional)
```json
{
  "name": "Jane Smith",
  "designation": "Senior Developer",
  "salary": 70000
}
```

**Response:**
```json
{
  "success": true,
  "employee": {
    "_id": "employee_id",
    ...
  }
}
```

#### DELETE /employees/:id
Delete employee (soft delete, requires Super Admin role).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Employee deleted successfully"
}
```

#### GET /employees/:id/reportees
Get direct reports of an employee (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "reportees": [...]
}
```

#### PATCH /employees/:id/manager
Update reporting manager (requires Super Admin or HR Manager role).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "reportingManager": "manager_id"
}
```

**Response:**
```json
{
  "success": true,
  "employee": {
    "_id": "employee_id",
    ...
  }
}
```

### Organization Endpoints

#### GET /organization/tree
Get organizational hierarchy tree (requires Super Admin or HR Manager role).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "tree": [
    {
      "_id": "employee_id",
      "name": "John Smith",
      "employeeId": "EMP001",
      "email": "john@ems.com",
      "department": "Engineering",
      "designation": "CTO",
      "role": "Super Admin",
      "reportingManager": null,
      "children": [...]
    }
  ]
}
```

#### GET /organization/department-count
Get employee count by department (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "departmentCounts": [
    {
      "_id": "Engineering",
      "count": 15
    },
    {
      "_id": "HR",
      "count": 5
    }
  ]
}
```

#### GET /organization/role-count
Get employee count by role (requires Super Admin or HR Manager role).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "roleCounts": [
    {
      "_id": "Employee",
      "count": 20
    },
    {
      "_id": "HR Manager",
      "count": 3
    },
    {
      "_id": "Super Admin",
      "count": 1
    }
  ]
}
```

## Project Structure

```
gurusai_project/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── middleware/
│   │   ├── auth.js               # Authentication & RBAC middleware
│   │   ├── errorHandler.js       # Error handling middleware
│   │   └── validation.js         # Input validation middleware
│   ├── models/
│   │   └── User.js               # User model
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── employees.js          # Employee CRUD routes
│   │   └── organization.js       # Organization hierarchy routes
│   ├── uploads/                  # Profile image uploads
│   ├── .env                      # Environment variables
│   ├── package.json
│   ├── seed.js                   # Database seed script
│   └── server.js                 # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.tsx        # Main layout component
│   │   ├── context/
│   │   │   └── AuthContext.tsx   # Authentication context
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx     # Dashboard page
│   │   │   ├── Employees.tsx     # Employee management page
│   │   │   ├── Login.tsx         # Login page
│   │   │   └── Organization.tsx  # Organization hierarchy page
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript type definitions
│   │   ├── utils/
│   │   │   ├── axios.ts          # Axios configuration
│   │   │   └── cn.ts             # Utility function for class names
│   │   ├── App.tsx               # Main App component
│   │   ├── index.css             # Global styles
│   │   └── main.tsx              # Application entry point
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md
```

## Validation Rules

### Employee Validation
- **Employee ID**: Required, unique
- **Name**: Required
- **Email**: Required, valid email format, unique
- **Phone**: Required, must be 10 digits
- **Department**: Required, must be one of: Engineering, HR, Finance, Marketing, Operations, Sales, IT
- **Designation**: Required
- **Salary**: Required, must be a positive number
- **Joining Date**: Required, valid date format
- **Role**: Optional, must be one of: Super Admin, HR Manager, Employee
- **Status**: Optional, must be one of: Active, Inactive, On Leave

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes
- Role-based access control
- Input validation on both frontend and backend
- SQL injection prevention (using MongoDB)
- XSS prevention (React's built-in escaping)

## Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Deploy to a Node.js hosting service (e.g., Heroku, Render, AWS)
3. Ensure MongoDB is accessible (use MongoDB Atlas for cloud database)

### Frontend Deployment
1. Build the production bundle:
```bash
npm run build
```
2. Deploy the `dist` folder to a static hosting service (e.g., Vercel, Netlify, AWS S3)

## Screenshots/Demo

The application includes:
- Modern, responsive UI with Tailwind CSS
- Dark mode support
- Interactive dashboard with charts
- Employee management with CRUD operations
- Organizational hierarchy tree view
- Search, filter, and sorting capabilities

## License

This project is created as a hiring assignment for the Full Stack Developer position.

## Author

Created as a full-stack developer hiring assignment demonstrating skills in:
- React.js with TypeScript
- Node.js & Express.js
- MongoDB
- Authentication & Authorization
- RESTful API design
- Modern UI/UX development
