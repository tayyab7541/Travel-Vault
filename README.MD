# Travel Vault

Travel Vault is a travel organizer for saving trip details and photos. It includes trip search and statistics, plus an AI travel assistant.

## Contributions

| Contributor | Registration number | Role and contribution |
|---|---|---|
| Muhammad Tayyab | 04072413011 | Group leader;I Contributed in frontend and did the complete backend development  |
| Umar Farooq | 04072413022 | Contributed to frontend development. |
| Nasiba Raoufi | 04072413011 | Contributed to frontend development. |

## Features

- Sign up and log in with session-based authentication.
- Add trips with dates, descriptions, and an uploaded image.
- Browse trip cards, filter by year, search, sort, and view photo galleries.
- View trip, destination, and photo statistics.
- Ask the AI travel assistant questions; responses are formatted as Markdown.
- Store users, trip images, and chat history in MongoDB.
- Store uploaded trip images with ImageKit.

## Technology

- Frontend: HTML, CSS, and JavaScript
- Backend: Node.js and Express
- Templates: EJS
- Database: MongoDB with Mongoose
- Image hosting: ImageKit
- AI: Google Gemini through the Vercel AI SDK
- Markdown rendering: Marked, with HTML sanitized by `sanitize-html`

## Project structure

```text
Wad Final Project/
├── Backend/
│   ├── Ai_Agent/
│   │   ├── agent.mjs
│   │   └── system_prompt.mjs
│   ├── views/
│   │   └── Ai-service.ejs
│   ├── public/
│   │   └── markdown.css
│   ├── Home_express.js
│   ├── ImageSchema.mjs
│   ├── chatSchema.js
│   ├── userSchema.mjs
│   ├── package.json
│   └── package-lock.json
├── Frontend/
│   ├── assets/
│   │   └── images/
│   ├── pages/
│   │   ├── css/
│   │   ├── html/
│   │   └── js/
│   └── Login.html
└── README.MD
```

`Backend/.env` is a local configuration file and is intentionally not shown in the tree. Do not commit it or put real credentials in this README.

## Run locally

### Requirements

- Node.js 20 or newer
- MongoDB access
- An ImageKit private key
- A Google Gemini API key

### Setup

1. Open a terminal in the `Backend` directory.
2. Install the backend dependencies:

   ```sh
   npm install
   ```

3. Create `Backend/.env` and set the variables below. Use your own values; never share or commit this file.

   ```dotenv
   PORT=80
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
   SESSION_SECRET=<long-random-secret>
   IMAGEKIT_PRIVATE_KEY=<imagekit-private-key>
   GOOGLE_GENERATIVE_AI_API_KEY=<google-gemini-api-key>
   ```

4. Start the server:

   ```sh
   npm run server
   ```

5. Open `http://localhost:80/` in your browser.

The current frontend API calls use HTTP on port `80`. If you change `PORT` or deploy the frontend and backend on different origins, update those API URLs and the CORS allowlist in `Backend/Home_express.js`.

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/` | Serves the login page |
| `POST` | `/signup` | Creates an account |
| `POST` | `/login` | Authenticates an account and creates a session |
| `GET` | `/username` | Returns the signed-in user's name |
| `GET` | `/getcards` | Returns the signed-in user's trip records |
| `POST` | `/addTrip` | Uploads a trip image and saves trip details |
| `GET` | `/ai-service/page` | Renders the AI chat page and saved history |
| `POST` | `/user_question` | Sends a question to the AI assistant |

Routes that access a user's trip data or submit AI questions require a logged-in session.

## Security and deployment status

This project is suitable for local development and demonstration, but **is not ready for public production deployment**. In particular:

- The current login and signup implementation stores passwords as plaintext. Do not use real or reused passwords with this version.
- The session cookie and HTTPS settings need production configuration.
- The backend CORS allowlist is limited to localhost origins.
- Some frontend API requests hardcode HTTP and port `80`.
- The EJS configuration uses `Views`, but the folder is named `views` on disk. Windows ignores this case difference; align the casing before deploying to a case-sensitive host such as Linux.
- Keep all API keys, database credentials, and session secrets in a deployment secret manager; rotate any credentials that may have been exposed.
- Run `npm audit` and address dependency advisories before deployment.

The `npm test` script is currently a placeholder; no automated project test suite is configured.

## Project links

- Demo: [wad3.vercel.app](https://wad3.vercel.app/index.html)
- Source repository: [WAD-cs324 - Assignment 3](https://github.com/tayyab7541/WAD-cs324/tree/main/Assignment%203)
`