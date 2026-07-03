# Apna Gurukul MERN

MERN implementation based on the ApnaGurukul documents and HTML prototypes.

## Run

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5000/api/health

The API uses MongoDB when `MONGODB_URI` is available. If MongoDB is not running, it serves the built-in seed dataset so the demo still works.

## What Is Included

- Multi-tenant institutions with white-label configuration.
- Student, professor, management, and super-admin views.
- Universal search with 360-degree academic profiles.
- Attendance, marks, fees, notices, doubts, AI Study Buddy, notes, live classes, analytics, public site, alumni, and SaaS billing snapshots.
- Express API, Mongoose models, seed script, and Vite React frontend.
