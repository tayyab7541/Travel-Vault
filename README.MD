# Travel Vault

Travel Vault is a travel organizer for saving trip details and photos. It includes trip search and statistics, plus an AI travel assistant.

## Features

- Session-based signup and login.
- Add trips with dates, descriptions, and uploaded images.
- Search, filter, and sort trip cards; view trip galleries and statistics.
- Ask the AI travel assistant questions and view saved chat history.
- Store users, trips, and chats in MongoDB; store images with ImageKit.

## Technology

- Frontend: HTML, CSS, and JavaScript
- Backend: Node.js and Express
- Templates: EJS
- Database: MongoDB with Mongoose
- Image hosting: ImageKit
- AI: Google Gemini through the Vercel AI SDK

## Project structure

```text
Travel Vault/
├── Backend/
│   ├── public/                 # All browser-served assets
│   │   ├── assets/images/
│   │   ├── pages/{css,html,js}/
│   │   ├── Login.html
│   │   └── markdown.css
│   ├── src/
│   │   ├── models/
│   │   ├── services/
│   │   ├── app.mjs
│   │   └── server.mjs
│   ├── views/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── render.yaml
└── README.MD
```

## Run locally

Requirements: Node.js 20.19 or newer, MongoDB, an ImageKit private key, and a Google Gemini API key.

1. Change to `Backend`.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env` and set your own credentials.
4. Start the server with `npm start`.
5. Open `http://localhost:3000`.

The Express server serves both the frontend and API from one origin, so the browser uses relative API URLs. `CORS_ORIGINS` is only needed when allowing a separately hosted frontend; provide a comma-separated list of trusted origins.

## Deployment

The app is a single Node.js web service and can be deployed to Render, Railway, or a container host. Keep the frontend and backend on the same origin for session cookies to work without cross-site cookie configuration.

- **Render:** use the repository Blueprint in `render.yaml`. Provide `MONGODB_URI`, `IMAGEKIT_PRIVATE_KEY`, and `GOOGLE_GENERATIVE_AI_API_KEY` when prompted. Render generates `SESSION_SECRET`.
- **Railway:** set the service root directory to `Backend`, then use `npm ci` as the build command and `npm start` as the start command. Alternatively, deploy with `Backend/Dockerfile`.
- **Other container hosts:** build with `Backend` as the Docker build context and set the environment variables below.

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string; database must be reachable by the service |
| `SESSION_SECRET` | Yes | Long, random secret for signing session cookies |
| `IMAGEKIT_PRIVATE_KEY` | Yes | Upload trip images |
| `GOOGLE_GENERATIVE_AI_API_KEY` | For AI chat | Gemini API access |
| `PORT` | Platform-provided | HTTP port; defaults to `3000` locally |
| `NODE_ENV` | Set to `production` on hosts | Enables secure cookies and proxy handling |
| `CORS_ORIGINS` | Only for a separate frontend | Comma-separated allowed origins |

Never commit `.env` or put production credentials in source control. The `.env` file and `node_modules` are ignored. Configure MongoDB network access and credentials for the chosen host.

Passwords are stored as scrypt hashes for new accounts. Existing plaintext passwords are still accepted and automatically upgraded to hashes after a successful login, so existing accounts do not need to be recreated. Use a fresh, unique session secret in production; cookies are HTTP-only, same-site, and secure when `NODE_ENV=production`.

## Validation

From `Backend`, run `npm test` for the password compatibility tests and `npm run check` for server syntax checks. The `/health` endpoint provides a deployment health check.

## Contributors

| Contributor | Registration number | Role |
|---|---|---|
| Muhammad Tayyab | 04072413011 | Group leader; complete backend and frontend contribution |
| Umar Farooq | 04072413022 | Frontend development |
| Nasiba Raoufi | 04072413011 | Frontend development |

## Project links

- Demo: [wad3.vercel.app](https://wad3.vercel.app/index.html)
- Source repository: [WAD-cs324 - Assignment 3](https://github.com/tayyab7541/WAD-cs324/tree/main/Assignment%203)
