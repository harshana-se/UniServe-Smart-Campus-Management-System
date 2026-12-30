# UniServe Smart Campus Management System

UniServe is a web-based prototype for facility booking, maintenance management,
asset/inventory management, notifications and operational reporting.

## Technology stack

- Frontend: HTML5, CSS3 and JavaScript
- Backend: Node.js and Express.js
- Database: PostgreSQL
- ORM: Prisma
- Authentication: bcrypt password hashing and JWT
- API testing: Postman
- Development: VS Code and Git/GitHub

## Project structure

- `frontend/index.html` - login and public student registration page
- `frontend/pages/` - separate dashboard, facility, booking, maintenance, asset, report and user pages
- `frontend/css/` - shared responsive interface stylesheet
- `frontend/js/` - shared API/authentication shell and page-specific JavaScript files
- `backend/src/routes/` - Express API route definitions
- `backend/src/controllers/` - HTTP request and response handling
- `backend/src/services/` - database and business logic
- `backend/src/validations/` - backend input validation
- `backend/src/middlewares/` - authentication, authorization and file upload middleware
- `backend/prisma/schema.prisma` - PostgreSQL/Prisma database schema
- `backend/prisma/seed.js` - initial administrator and reference department seed
- `backend/tests/` - focused Node.js unit tests

## Local setup

1. Install Node.js and PostgreSQL.
2. Create a PostgreSQL database named `UniServe`.
3. Copy `backend/.env.example` to `backend/.env` and replace placeholder values.
4. Install backend dependencies:

   ```powershell
   cd backend
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   npm start
   ```

5. Open `http://localhost:5000` in a browser.

## Initial administrator

Create the initial administrator credentials only in `backend/.env`, then run
`npm run db:seed`. Public registration deliberately creates student accounts;
the seed script creates the `SYSTEM_ADMIN` account. The seed password must contain
at least 12 characters.

## API health check

- `GET http://localhost:5000/`
- `GET http://localhost:5000/api/health`

## Main API modules

- `/api/auth` - login, registration and user profile
- `/api/users` - system-administrator user management
- `/api/facilities` - facility registration and retrieval
- `/api/bookings` - booking submission, approval and rejection
- `/api/maintenance` - maintenance submission, assignment and status updates
- `/api/assets` - asset registration, status, transfer and inventory reports
- `/api/dashboard` - operational dashboard statistics
- `/api/notifications` - in-system notifications
- `/api/announcements` - university announcements

## Testing

Run focused validation tests from the backend directory:

```powershell
npm test
```

Test API endpoints in Postman with a JWT obtained from `/api/auth/login`.
