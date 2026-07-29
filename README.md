# AI Interview Platform

AI Interview Platform is a full-stack interview practice app for job seekers. It combines AI-generated interview questions, resume analysis, voice/text responses, scoring feedback, and reporting in a single experience.

## What’s included

- Google sign-in through Firebase
- Resume upload and AI-assisted resume parsing
- HR and technical interview generation
- Voice and text-based answering flow
- AI scoring and detailed interview feedback
- Interview history and PDF report export
- Credit-based interview usage and dummy payment flow
- New experience pages for Career Intelligence and Referral Hub

## Tech stack

### Client
- React 19
- Vite 7
- Redux Toolkit
- React Router
- Tailwind CSS
- Recharts and jsPDF for reporting

### Server
- Express 5
- MongoDB with Mongoose
- JWT-based auth with HTTP-only cookies
- Multer for resume uploads
- OpenRouter integration for AI prompts

## Project structure

```text
AI-Interview/
  README.md
  client/
    src/
      components/
      pages/
      redux/
      utils/
    package.json
  server/
    config/
    controllers/
    middlewares/
    models/
    routes/
    services/
    package.json
```

## Main app flow

1. The user signs in with Google.
2. The client loads the current authenticated user from the server.
3. The user enters interview setup details and optionally uploads a resume.
4. The server analyzes the resume and generates interview questions using AI.
5. The user answers questions using text or voice.
6. The server scores the answers and builds a report.
7. The user can review past interviews and download a PDF report.

## Key routes

- `/` – home page
- `/auth` – authentication page
- `/interview` – interview flow
- `/history` – past interviews
- `/pricing` – credits and payment flow
- `/report/:id` – detailed report page
- `/career-intelligence` – career guidance experience
- `/referral-hub` – referral experience

## Quick start

### 1) Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 2) Configure environment variables

Create a local environment file in the client folder:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_APIKEY=your_firebase_api_key
```

Create a local environment file in the server folder:

```env
PORT=8000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
CLIENT_URL=http://localhost:5173
```

### 3) Run the app

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend:

```bash
cd client
npm run dev
```

Open the client at http://localhost:5173 and the API at http://localhost:8000.

## Notes

- The client defaults to a deployed backend URL, but you can override it locally with `VITE_SERVER_URL`.
- The server currently accepts localhost origins for local development and also supports the configured client origin via `CLIENT_URL`.
- The project is organized into separate client and server applications, with the UI living in the React app and the business logic in the Express API.


`CLIENT_URL` can contain one or more comma-separated allowed origins.

## Local setup

### 1. Install dependencies

Run this in both folders:

```bash
cd client
npm install

cd ../server
npm install
```

### 2. Create environment files

Copy the example files and fill in your real values:

- `client/.env`
- `server/.env`

### 3. Start the backend

```bash
cd server
npm run dev
```

### 4. Start the frontend

```bash
cd client
npm run dev
```

The client usually runs on Vite's default port and the server runs on `PORT`.

## How to add a new feature safely

The safest pattern is to follow the existing flow instead of rewriting shared logic.

### If the feature belongs on the server

1. Create a new controller function in [server/controllers](server/controllers).
2. If the feature needs persistence, add a new Mongoose model in [server/models](server/models).
3. Add a route in [server/routes](server/routes).
4. Protect the route with [server/middlewares/isAuth.js](server/middlewares/isAuth.js) if the data is user-specific.
5. Register the router in [server/index.js](server/index.js).
6. Keep response shapes stable so the client can consume them without extra changes.

### If the feature needs a new database model

1. Define the schema with only the fields you really need.
2. Add timestamps if you want history or sorting.
3. Use `ref` only where relationships are useful.
4. Keep status fields as enums when the state is limited and known.
5. Export one model per file, like the current `User`, `Interview`, and `Payment` models.

### If the feature belongs on the client

1. Add a new page in [client/src/pages](client/src/pages).
2. Register the route in [client/src/App.jsx](client/src/App.jsx).
3. Reuse `ServerUrl` from [client/src/App.jsx](client/src/App.jsx) for API calls.
4. Use Redux only for shared app state like the current user.
5. Keep the existing interview flow intact unless the feature clearly replaces one step.

## How to extend the interview flow

### To add more question types

- Update the prompt in `generateQuestion`.
- Keep the output format consistent.
- Update the interview schema if you need to store extra question metadata.
- Make sure the client still reads the same `questions[]` array.

### To add a new scoring dimension

- Update the AI scoring prompt in `submitAnswer`.
- Add a new numeric field to the question schema.
- Add the value to the finish/report calculations.
- Update the report UI to show the new metric.

### To add a new interview mode

- Extend the `mode` enum in the interview schema.
- Update the mode selector in [client/src/components/Step1SetUp.jsx](client/src/components/Step1SetUp.jsx).
- Adjust the AI prompt so the new mode changes the style of questions.

### To add a new payment plan

- Add the plan in [client/src/pages/Pricing.jsx](client/src/pages/Pricing.jsx).
- Make sure the credits value is passed to `/api/payment/dummy`.
- The server will store the payment and add the credits to the user.

## Important implementation notes

- The auth cookie is used for all protected routes.
- Resume uploads are stored temporarily in the `public` folder and deleted after analysis.
- The interview generation flow currently costs 50 credits.
- The payment flow is dummy development logic, not a real gateway.
- OpenRouter responses are expected to follow strict JSON or newline-separated text, depending on the endpoint.
- The client keeps a small global user state in Redux and refreshes it on app start.

## Troubleshooting

- If login works but the app still looks logged out, check that `CLIENT_URL`, CORS, and cookie settings match your local origin.
- If interview creation fails, confirm that the user has at least 50 credits and that `OPENROUTER_API_KEY` is valid.
- If resume analysis fails, make sure the file is a PDF under the configured size limit.
- If MongoDB is unavailable, the server will start but API calls that touch the database will fail.

## What to read first in the codebase

If you want to understand or change the app, read these files in this order:

1. [server/index.js](server/index.js)
2. [server/controllers/interview.controller.js](server/controllers/interview.controller.js)
3. [server/models/interview.model.js](server/models/interview.model.js)
4. [client/src/App.jsx](client/src/App.jsx)
5. [client/src/components/Step1SetUp.jsx](client/src/components/Step1SetUp.jsx)
6. [client/src/components/Step2Interview.jsx](client/src/components/Step2Interview.jsx)
7. [client/src/components/Step3Report.jsx](client/src/components/Step3Report.jsx)

## Short summary

This project is an AI-powered mock interview platform with:

- Google login,
- resume parsing,
- AI-generated interview questions,
- timed voice-enabled interviews,
- AI feedback and analytics,
- interview history,
- and a credits-based payment system.

The code is organized so you can add new features by following the same pattern:

- model,
- controller,
- route,
- client page,
- client API call,
- and, if needed, a Redux update.

That is the safest way to extend the project without disturbing the current working flow.

