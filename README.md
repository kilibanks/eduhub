# 🌍 KILI BANKS EDU HUB

**Transforming education into quality-based education**

A full-stack training module platform for teachers and learners.  
Built with **React (Frontend)**, **Node.js + Express (Backend)**, and **PostgreSQL (Database)**.

---

## 📂 Project Structure

kili-banks-edu-hub/
│
├── config/ # DB connection
├── controllers/ # Business logic
├── middleware/ # Express middleware
├── models/ # PostgreSQL-backed data access modules
├── routes/ # API routes
├── seed/ # Database seed script
├── src/ # React frontend source code
│ ├── components/ # Reusable UI components
│ └── styles/ # CSS styles
├── PUBLIC/ # Static frontend assets
├── server.js # Backend entry point
├── package.json # Root dependency and script config
└── README.md

---

## 🚀 Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and JWT secret.

3. Start the backend:

   ```bash
   npm run dev
   ```

4. Seed the database (optional):

   ```bash
   npm run seed
   ```

---

## Environment Variables

`DATABASE_URL` - PostgreSQL connection string
`JWT_SECRET` - Secret used to sign JSON Web Tokens
`PORT` - Server port, default is `5000`
`FRONTEND_URL` - Frontend origin allowed by CORS (default `http://localhost:5173`)
