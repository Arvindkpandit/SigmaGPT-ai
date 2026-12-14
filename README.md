<h1 align="center">SigmaGPT</h1>

<p align="center">
  Ask a question, explore highlighted code examples, and revisit conversations from the sidebar.
</p>

<p align="center">
  <strong><a href="https://sigmagpt-ai-1opw.onrender.com/">Open live demo</a></strong>
  &nbsp;&middot;&nbsp; <a href="#architecture">Architecture</a>
  &nbsp;&middot;&nbsp; <a href="#run-locally">Run locally</a>
  &nbsp;&middot;&nbsp; <a href="#api">API</a>
  &nbsp;&middot;&nbsp; <a href="#deploy-on-render">Deploy</a>
</p>

[![SigmaGPT showing a JavaScript string reversal function, its output, and two conversations in the sidebar](docs/screenshots/conversation.jpg)](https://sigmagpt-ai-1opw.onrender.com/)

<details>
<summary>View the new-chat screen</summary>

![A fresh SigmaGPT session with an empty sidebar and the Ask anything input](docs/screenshots/new-chat.jpg)

</details>

Both screenshots come from the [live deployment](https://sigmagpt-ai-1opw.onrender.com/). After a period of inactivity, Render may take about a minute to start the service.

## Architecture

One Express service hosts the React build and handles API requests. The public demo stores chat history in the browser. A deployment configured for MongoDB stores it on the server instead.

```mermaid
flowchart LR
    UI["React chat"] <-->|"POST /api/chat"| API["Express API"]
    API <-->|"Prompt and reply"| AI["Groq"]
    UI <-->|"Demo history"| TAB[("Tab storage")]
    API <-->|"Optional history"| DB[("MongoDB")]
    classDef client fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef server fill:#ccfbf1,stroke:#0d9488,color:#134e4a
    classDef model fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    class UI,TAB client
    class API,DB server
    class AI model
```

| Layer | Implementation |
| --- | --- |
| [Chat interface](Frontend/src/Chat.jsx) | React and Vite display replies with Markdown formatting and syntax highlighting. |
| [Request handling](Backend/routes/chat.js) | Express validates each message and limits requests before calling the model. |
| [Model access](Backend/utils/openai.js) | Node.js sends the latest prompt to Groq and keeps the API key on the server. |
| [Conversation history](Frontend/src/api.js) | The sidebar can reopen or delete threads from session storage or the MongoDB API. |

**What the model sees:** Each request includes only the latest message. You can reopen earlier replies, but include any relevant context in your next prompt.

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

Made by [Arvind Pandit](https://github.com/Arvindkpandit)  This version integrates Groq, adds browser-based history and request limits, and packages the frontend and API for a single Render deployment.
