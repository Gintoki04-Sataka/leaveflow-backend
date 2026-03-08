# 🔧 LeaveFlow — Backend API

> REST API for the LeaveFlow Leave Management System, built with **Node.js**, **Express.js**, and **MongoDB Atlas**.

---

## 📌 Description

This is the backend service for LeaveFlow — a leave management system that allows employees to apply for leave and employers to approve or reject those requests. It exposes secure REST APIs with JWT-based authentication and role-based access control.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB ODM |
| JWT | Authentication tokens |
| bcryptjs | Password hashing |
| dotenv | Environment variables |
| cors | Cross-origin requests |

---

## 📁 Project Structure

```
backend/
├── models/
│   ├── User.js         # User schema (employee / employer)
│   └── Leave.js        # Leave application schema
├── routes/
│   ├── auth.js         # Signup, Login, /me
│   └── leaves.js       # Apply, list, approve/reject leaves
├── middleware/
│   └── auth.js         # JWT verification + role guard
├── server.js           # Express app entry point
├── package.json
└── .env.example        # Environment variable template
```

---

## ⚙️ Local Setup

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Create `.env` file
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/leave_management?retryWrites=true&w=majority&appName=<appname>
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:5173
```

### 3. Start the server
```bash
node server.js
```

Expected output:
```
Connected to MongoDB
Server running on port 5000
```

---

## 🌐 API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user (auth required) |

### Leaves

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/leaves` | Employee | Submit leave application |
| GET | `/api/leaves` | Both | Employee: own leaves · Employer: all leaves |
| GET | `/api/leaves/:id` | Both | Get specific leave |
| PATCH | `/api/leaves/:id/review` | Employer | Approve or Reject leave |

---

## 🚀 Deploy to Render.com (Free)

1. Push this `backend/` folder to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Set **Root Directory** to `backend` (if using monorepo)
5. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
6. Add environment variables:
   ```
   MONGO_URI=your-mongodb-atlas-uri
   JWT_SECRET=your-secret-key
   FRONTEND_URL=https://your-frontend.vercel.app
   ```
7. Click **Deploy**

Your API will be live at:
```
https://leaveflow-api.onrender.com
```

---

## 🔒 Security Notes

- Passwords are hashed with **bcryptjs** before storing
- All protected routes require a valid **JWT token**
- Role-based guards prevent employees from accessing employer routes
- Never commit your `.env` file to GitHub

---

## 📄 License

MIT License
