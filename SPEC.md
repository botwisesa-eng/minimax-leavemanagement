# SPEC.md - Sistem Pengajuan Cuti Online

## 1. Project Overview

### Project Name
Sistem Pengajuan Cuti Online (Leave Management System)

### Project Type
Full-stack web application for employee leave management

### Core Functionality
A comprehensive leave management system that allows employees to submit leave requests, supervisors to approve/reject requests, and managers to oversee organizational leave patterns through an intuitive dashboard interface.

### Target Users
- **Staff**: Employees who submit leave requests
- **Lead/Supervisor**: Team leads who review and approve team members' requests
- **Manager**: Department managers with overall oversight and final approval authority

---

## 2. Technology Stack & Choices

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React (SVG-based icons)
- **State Management**: React Context + Hooks (built-in React state)
- **Forms**: React Hook Form with Zod validation
- **Notifications**: React Hot Toast

### Backend
- **Framework**: Next.js API Routes (Route Handlers)
- **Language**: TypeScript
- **Authentication**: JWT (jsonwebtoken) with httpOnly cookies

### Database & ORM
- **Database**: PostgreSQL
- **ORM**: Prisma (Prisma Client)
- **Migration**: Prisma Migrate

### Additional Libraries
- **bcrypt**: Password hashing
- **date-fns**: Date manipulation
- **clsx**: Conditional class utilities

---

## 3. Feature List

### Authentication & Authorization
- [x] Login with email and password
- [x] JWT-based session management with httpOnly cookies
- [x] Role-based access control (RBAC)
- [x] Protected routes based on user roles
- [x] Logout functionality

### Staff Features
- [x] Submit leave request (start date, end date, reason)
- [x] View own leave history with status
- [x] View personal leave quota
- [x] Cancel pending leave requests

### Lead Features
- [x] View all leave requests from team members
- [x] Approve or reject leave requests
- [x] Add approval notes/comments
- [x] Filter requests by status

### Manager Features
- [x] View all leave requests across organization
- [x] Final approval authority
- [x] Dashboard analytics:
  - Total requests count
  - Pending requests count
  - Approved requests count
  - Rejected requests count
  - Leave utilization rate
- [x] Department-wise breakdown

### Core Features
- [x] Leave quota system (annual allocation per employee)
- [x] Automatic quota deduction on approval
- [x] Request validation (date ranges, quota availability)
- [x] Email notifications (optional - can be simulated in console)
- [x] Pagination for tables
- [x] Search and filter functionality

---

## 4. UI/UX Design Direction

### Overall Visual Style
Modern minimalist design with clean lines and ample whitespace. The interface prioritizes usability and clarity, making it easy for users to navigate and complete tasks efficiently.

### Color Scheme
- **Primary Color**: Red-600 (#DC2626) - Main actions, buttons, active states
- **Primary Hover**: Red-700 (#B91C1C)
- **Secondary**: Red-400 (#F87171) - Accents, highlights
- **Background**: Slate-50 (#F8FAFC) - Main background
- **Card Background**: White (#FFFFFF)
- **Text Primary**: Slate-900 (#0F172A)
- **Text Secondary**: Slate-600 (#475569)
- **Success**: Green-600 (#16A34A)
- **Warning**: Amber-500 (#F59E0B)
- **Error**: Red-600 (#DC2626)

### Layout Approach
- **Sidebar Navigation**: Fixed left sidebar with navigation links
- **Main Content Area**: Fluid content with max-width container
- **Responsive Design**: Mobile-first approach with breakpoints
- **Cards**: Rounded corners (rounded-lg), subtle shadows
- **Tables**: Clean design with hover states
- **Forms**: Full-width inputs with clear labels

### Key UI Components
1. **Sidebar**: Fixed navigation with role-based menu items
2. **Header**: User info, role badge, logout button
3. **Cards**: Statistics cards with icons
4. **Tables**: Sortable, with pagination controls
5. **Modals**: Centered overlay for confirmations
6. **Forms**: Validation feedback, clear error states
7. **Toast**: Bottom-right notifications

### Responsive Breakpoints
- Mobile: < 768px (single column, hamburger menu)
- Tablet: 768px - 1024px (collapsible sidebar)
- Desktop: > 1024px (full sidebar)

---

## 5. Database Schema

### User Table
```
- id: UUID (primary key)
- name: String (required)
- email: String (unique, required)
- password: String (hashed, required)
- role: Enum (STAFF, LEAD, MANAGER)
- department: String (optional)
- createdAt: DateTime
- updatedAt: DateTime
```

### LeaveRequest Table
```
- id: UUID (primary key)
- userId: UUID (foreign key to User)
- startDate: Date (required)
- endDate: Date (required)
- reason: Text (required)
- status: Enum (PENDING, APPROVED, REJECTED)
- approvedBy: UUID (foreign key to User, nullable)
- approvalNotes: Text (nullable)
- createdAt: DateTime
- updatedAt: DateTime
```

### LeaveQuota Table
```
- id: UUID (primary key)
- userId: UUID (foreign key to User)
- totalQuota: Int (default: 12 days)
- usedQuota: Int (default: 0)
- year: Int (required)
- createdAt: DateTime
- updatedAt: DateTime
```

---

## 6. API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email/password, returns JWT
- `POST /api/auth/logout` - Clear session cookie
- `GET /api/auth/me` - Get current user info

### Leave Management
- `GET /api/leave` - Get leave requests (filtered by role)
- `POST /api/leave` - Create new leave request (Staff only)
- `GET /api/leave/:id` - Get single leave request
- `PATCH /api/leave/:id` - Update status (approve/reject) - Lead/Manager only

### User Management
- `GET /api/users` - Get all users (Manager only)
- `GET /api/users/me` - Get current user profile
- `GET /api/users/:id` - Get specific user

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

---

## 7. Page Structure

```
/app
├── /login                    # Login page
├── /(authenticated)
│   ├── /layout.tsx          # Authenticated layout with sidebar
│   ├── /dashboard
│   │   ├── /page.tsx        # Role-aware dashboard
│   │   ├── /staff           # Staff dashboard
│   │   ├── /lead            # Lead dashboard
│   │   └── /manager         # Manager dashboard
│   ├── /leave
│   │   ├── /request         # Submit leave request
│   │   └── /history         # View leave history
│   └── /profile             # User profile page
└── /api                     # API routes
```

---

## 8. Security Considerations

- Password hashing with bcrypt (salt rounds: 12)
- JWT tokens with expiration (24 hours)
- HTTP-only cookies for token storage
- CSRF protection via SameSite cookie attribute
- Input sanitization and validation
- Role-based middleware for API routes

---

## 9. Project Structure

```
leave-management-system/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   │   ├── staff/
│   │   │   │   ├── lead/
│   │   │   │   └── manager/
│   │   │   └── leave/
│   │   │       ├── request/
│   │   │       └── history/
│   │   └── api/
│   │       ├── auth/
│   │       ├── leave/
│   │       └── users/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Table.tsx
│   │   │   └── Badge.tsx
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   └── features/
│   │       ├── LeaveForm.tsx
│   │       ├── LeaveTable.tsx
│   │       └── StatsCard.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── utils.ts
│   │   └── validations.ts
│   ├── types/
│   │   └── index.ts
│   └── middleware.ts
├── package.json
├── tailwind.config.ts
├── next.config.js
└── tsconfig.json
```

---

## 10. Seed Data

For testing, the following seed data will be created:

### Users
1. **Staff**: john@company.com / password123
2. **Lead**: sarah@company.com / password123
3. **Manager**: michael@company.com / password123

Each user will have:
- Initial leave quota of 12 days for current year
- Sample leave requests with varying statuses