# SigmaGPT

**[Try the live demo](https://sigmagpt-ai-1opw.onrender.com/)** | [Run locally](#run-locally) | [Deploy on Render](#deploy-on-render)

SigmaGPT is a full-stack AI chat app built with React, Express, and the Groq API. Ask a question, read a formatted response, and use the sidebar to reopen or delete conversations.

Try asking **"Show me how binary search works in JavaScript, then trace it on a five-element array."** The response renders Markdown and highlights code blocks. The first visit may take about a minute while the free Render service wakes up.

## How it works

- **Frontend** uses React and Vite. React Markdown and rehype-highlight render replies with syntax highlighting.
- **Backend** uses Node.js and Express to validate messages, limit requests, and call Groq without exposing the API key to the browser.
- **History** stays in the current tab for the public demo. A self-hosted instance can use MongoDB and Mongoose for persistent storage.

The app saves exchanges for you to revisit. Each request to Groq includes only the latest message, so include any context the model needs in your prompt.

## Run locally

Use Node.js 22.14 or a later 22.x release, npm, Git, and a [Groq API key](https://console.groq.com/keys). The demo runs without MongoDB.

### 1. Clone and install

```sh
git clone https://github.com/Arvindkpandit/SigmaGPT-ai.git
cd SigmaGPT-ai
npm ci --prefix Backend
npm ci --prefix Frontend
```

### 2. Configure the backend

Create `Backend/.env` and replace the placeholder with your own key.

```dotenv
GROQ_API_KEY=your_groq_api_key
HISTORY_MODE=browser
```

Keep this file private. The repository ignores `.env` files. Never put the key in a frontend variable.

### 3. Build and start

Run these commands from the repository root.

```sh
npm run build --prefix Frontend
npm run demo --prefix Backend
```

Open [localhost:8080](http://localhost:8080) and send a message. Express serves both the built frontend and the API.

For frontend development, leave the backend running and run `npm run dev --prefix Frontend` in a second terminal. Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). Vite proxies `/api` requests to port 8080.

## Configuration

| Backend variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Required for AI replies. The page can still load without a key. |
| `GROQ_MODEL` | Optional model ID. Defaults to `openai/gpt-oss-20b`. |
| `HISTORY_MODE` | Set to `browser` for tab storage or `mongo` for MongoDB. The demo command forces browser mode. |
| `MONGODB_URI` | Connection string required for MongoDB mode. |
| `PORT` | Express port. Defaults to `8080` locally. Render supplies it in production. |

### Persistent chat history

Browser mode keeps up to 50 conversations in session storage. They survive a reload and normally disappear when the tab closes.

For persistent history, start a local MongoDB server or provision an Atlas database. Update `Backend/.env` while keeping your Groq key. For a local database, use these settings.

```dotenv
HISTORY_MODE=mongo
MONGODB_URI=mongodb://127.0.0.1:27017/sigmagpt
```

Stop the demo server and run `npm start --prefix Backend`. The server connects to MongoDB before it starts listening. Access to saved threads depends on a random token in the browser's local storage. Clearing site data removes access to those threads.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Report the history mode and whether chat is configured |
| POST | `/api/chat` | Accept a JSON body containing `threadId` and `message`, then return `reply` |
| GET | `/api/thread` | List recent threads in MongoDB mode |
| GET | `/api/thread/:threadId` | Load one thread in MongoDB mode |
| DELETE | `/api/thread/:threadId` | Delete one thread in MongoDB mode |

The frontend sends a UUID in the `X-Session` header on all protected routes. Only the health endpoint is public without that header. Chat messages are limited to 3,000 characters. Each server instance accepts up to 6 chat requests per IP and 30 total per minute.

## Deploy on Render

1. Fork this repository and connect the fork to Render as a Blueprint.
2. Use the included [render.yaml](render.yaml). It builds the frontend and runs one Express web service in browser history mode.
3. Set `GROQ_API_KEY` in Render's environment settings and save the deployment.
4. Open `/api/health` on the deployed domain. Check that `chatEnabled` is `true`, then send a test message to verify that Groq accepts the key.

If the page says **Chat is temporarily unavailable**, confirm that the service has a saved `GROQ_API_KEY` value beginning with `gsk_`. After editing the variable, choose **Save, rebuild, and deploy** and reload the app once the new deployment is live.

## Credits

Adapted by [Arvind](https://github.com/Arvindkpandit) from [Apna College's SigmaGPT](https://github.com/apna-college/SigmaGPT). This version integrates Groq, adds browser-based history and request limits, and packages the frontend and API for a single Render deployment.
