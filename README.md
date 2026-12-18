# Carewell – AI-Based Patient Appointment and Doctor Recommendation System

**Live demo:** https://carewell-beige.vercel.app

Carewell is a web healthcare platform where a patient describes symptoms to a chatbot, gets a suggested specialist with open time slots, and books an appointment online. Every patient receives a unique **MRD (Medical Record) number**, under which visits, diagnoses and prescriptions are stored and can be read by the patient or an authorized doctor on later visits.

> This is an academic proof of concept. The chatbot only suggests a specialty and never gives a medical diagnosis. In an emergency, call your local emergency number.

## Features

- **Registration and login** with an automatically generated, unique MRD number
- **Symptom chatbot** that suggests one or two specialties and shows doctors with open slots, with an emergency-phrase check
- **Appointments:** book, reschedule and cancel, with a confirmation notification
- **Medical history under the MRD number:** doctors save a diagnosis and prescription, and patients read them later
- **Role-based access** for patients, doctors and admin
- **Admin dashboard** to add or remove doctors and edit specialties and slot times
- **Security:** hashed passwords (bcrypt), JWT login, encrypted diagnoses and prescriptions (AES-256-GCM)

## Tech stack

| Layer | Technology |
|---|---|
| Front end | React 18, Vite, React Router |
| Back end | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Security | JWT, bcrypt, AES-256-GCM, helmet |

Request flow: React (browser) → HTTPS REST/JSON with JWT → Express API on Node.js → Mongoose → MongoDB.

## Project structure

```
carewell-mern/
├── server/
│   ├── server.js            # Express app and startup
│   ├── seed.js              # loads 13 doctors, doctor logins and the admin
│   ├── .env.example
│   ├── models/              # User, Doctor, Appointment, Visit, Notification, Chat, Counter
│   ├── routes/              # auth, chat, doctors, appointments, records
│   ├── middleware/auth.js   # JWT and role checks
│   └── utils/               # chatbot.js (symptom matcher), helpers.js (slots, encryption)
└── client/
    └── src/
        ├── App.jsx, main.jsx, api.js, AuthContext.jsx, roles.js, styles.css
        ├── components/      # Nav, DoctorCard
        └── pages/           # Login, Register, Chat, Appointments, History,
                             # DoctorSchedule, PatientRecords, AdminDoctors
```

## Getting started

**Requirements:** Node.js 18 or later, and MongoDB (local, or a MongoDB Atlas connection string).

**1. Start the API**

```bash
cd server
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run seed             # creates the doctors and the admin account
npm run dev              # http://localhost:5000
```

Open `server/.env` and set these values:

| Variable | Meaning |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | any long random text |
| `DATA_KEY` | 64 hex characters, create with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_ORIGIN` | web app address (default http://localhost:5173) |

Do not change `DATA_KEY` after saving records, because existing records could no longer be decrypted.

**2. Start the web app** (in a second terminal)

```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

**Production:** run `npm run build` in `client`, then `npm start` in `server`. The server serves the built web app.

## Demo logins

| Role | Login | Password |
|---|---|---|
| Patient | register in the app, then log in with your MRD number | your password |
| Doctor | `maya.iyer` (username is the doctor's name in lowercase with dots) | `doctor123` |
| Admin | `admin` | `admin123` |

The hosted demo link above is a lighter version of the app whose data stays in your own browser. On its **Staff** tab, choose the role and use the access code `admin123` (admin) or `doctor123` (doctor). Change all default passwords before any real use.

## Main API endpoints

| Method and path | Who |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | everyone |
| `GET`, `POST /api/chat` | patient |
| `GET /api/doctors`, `GET /api/doctors/:id/slots` | logged-in users |
| `POST`, `PUT`, `DELETE /api/doctors` | admin |
| `GET /api/appointments/mine`, `GET /api/appointments/notifications` | patient |
| `POST /api/appointments`, `PATCH /api/appointments/:id/reschedule`, `PATCH /api/appointments/:id/cancel` | patient |
| `GET /api/appointments/doctor` | doctor |
| `GET /api/records/me` | patient |
| `GET /api/records/patient/:mrd` | doctor (only for their patients), admin (read-only) |
| `POST /api/records/complete` | doctor |

## Testing

The test strategy and test plan cover unit, integration, system and acceptance testing, using equivalence classes, boundary values, decision tables, state transitions and basis path testing. Results so far:

- Registration validation: 9 of 12 cases passed, 1 failed, 2 are waiting for the database.
- Chatbot: all 14 sample symptoms and all 5 basis-path inputs matched the expected specialty.

**Known issue:** an empty age field is sent as 0 and accepted at registration.

## Limitations and roadmap

- The chatbot is rule-based. It can be replaced by Rasa, Dialogflow or an LLM by changing `analyse()` in `server/utils/chatbot.js`.
- Notifications are in-app only. An SMS or e-mail gateway is planned.
- Planned hardening: HTTPS, rate limiting, audit logs, and finishing the automated test suite.
