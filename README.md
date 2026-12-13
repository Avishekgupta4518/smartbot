# 🚀 Autonomous AI Agent Platform(SmartBot)

<p align="center">
  <strong>An AI-powered workspace to create intelligent agents, automate tasks, and execute workflows autonomously.</strong>
</p>

<p align="center">
  Build specialized AI agents, assign them tasks, monitor their execution in real time, and manage everything from one platform.
</p>

---

## 📌 Overview

The **SmartBot** is a full-stack application that allows users to create and manage multiple AI agents, assign tasks, and let them execute those tasks autonomously in the background.

Each agent can be configured with custom instructions and enabled tools, allowing it to perform different operations such as web searching, browser automation, API requests, report generation, and image generation.

Users can interact with agents through chat, monitor task execution through live activity logs, and access generated reports, files, and images from a centralized workspace.

The platform aims to make AI-powered task automation accessible, flexible, and efficient.

---

## ✨ Features

### 🤖 AI Agent Management
- Create and manage multiple AI agents.
- Customize agent names, descriptions, and instructions.
- Configure tools for individual agents.
- Assign different tasks to different agents.
- Manage and delete existing agents.

### 💬 AI Agent Chat
- Chat with individual AI agents.
- Maintain separate conversation histories.
- Get AI-powered responses and tool-assisted results.
- Access generated files directly from conversations.
- Clear chat history whenever needed.

### ⚡ Autonomous Task Execution
- Assign tasks to selected AI agents.
- Execute tasks autonomously in the background.
- Run tasks independently without blocking API requests.
- Retry failed or cancelled tasks.
- Cancel running tasks.
- Track task status: Pending, Running, Completed, Failed, and Cancelled.

### 🌐 Web Search & Browser Automation
- Search the web for relevant information.
- Navigate websites automatically.
- Extract website content and links.
- Automate browser-based research.
- Gather information from multiple web sources.

### 📊 Live Execution Monitoring
- Monitor task execution through activity logs.
- Track individual execution steps.
- View browser activity.
- Monitor tool calls and execution results.
- Check task duration and completion status.

### 📄 Report Generation
- Generate detailed reports from task results.
- Create downloadable files.
- Store generated reports securely.
- Access previously generated files.

### 🖼️ AI Image Generation
- Generate images from text prompts.
- Support configurable image aspect ratios.
- Store generated images.
- View and download generated images.

### 🧠 Multi-Model AI Integration
- Integrate AI models through OpenRouter.
- Support text generation and image generation.
- Configure different models for different AI operations.
- Build flexible AI-powered workflows.

### 🔐 Authentication & Security
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected API routes.
- User-specific agents, tasks, chats, and files.
- Private file storage and access control.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

### AI & Automation
- OpenRouter
- AI SDK
- Zod
- Browserbase
- Stagehand

### Development Tools
- Git
- GitHub
- Postman
- VS Code

---

## 🏗️ System Architecture

The platform follows a full-stack client-server architecture.

```text
                 ┌──────────────────────┐
                 │      Frontend        │
                 │    React + Vite      │
                 └──────────┬───────────┘
                            │
                            │ REST API
                            ▼
                 ┌──────────────────────┐
                 │      Backend        │
                 │    Node + Express   │
                 └──────────┬───────────┘
                            │
             ┌──────────────┼──────────────┐
             │              │              │
             ▼              ▼              ▼
       ┌──────────┐  ┌────────────┐  ┌────────────┐
       │ MongoDB  │  │ AI Models  │  │ Browser    │
       │ Database │  │ OpenRouter │  │ Automation │
       └──────────┘  └────────────┘  └────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Agent Execution    │
                 │  Tool Calling Loop   │
                 └──────────┬───────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
          Web Search    API Requests   File & Image
                                       Generation
```

---

## 📂 Project Structure

```text
project/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tools/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

```bash
cd YOUR_REPOSITORY
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

FRONTEND_URL=http://localhost:5173

OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL_NAME=your_text_model
OPENROUTER_IMAGE_MODEL_NAME=your_image_model

BROWSERBASE_API_KEY=your_browserbase_api_key
BROWSERBASE_PROJECT_ID=your_browserbase_project_id
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

### 4. Access the Application

Open your browser:

```text
http://localhost:5173
```

Your application should now be running locally.

---

## 🔌 API Endpoints

The backend provides REST APIs for authentication, agents, tasks, chat, and file management.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get authenticated user |

### AI Agents

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bots` | Get all agents |
| POST | `/api/bots` | Create an agent |
| GET | `/api/bots/:id` | Get agent details |
| DELETE | `/api/bots/:id` | Delete an agent |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks/dashboard` | Get dashboard statistics |
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get task details |
| POST | `/api/tasks/:id/cancel` | Cancel a task |
| POST | `/api/tasks/:id/retry` | Retry a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Chat

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/chat/:botId` | Get or create bot chat |
| POST | `/api/chat/:botId/messages` | Send a chat message |
| DELETE | `/api/chat/:botId` | Clear chat history |

### Files

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/files` | Get generated files |
| GET | `/api/files/:id/download` | Download a file |
| DELETE | `/api/files/:id` | Delete a file |

*Protected endpoints require valid authentication.*

---

## 🔄 How It Works

### 1. Create an AI Agent

Users create specialized agents by providing:
- Agent name
- Description
- Custom instructions
- Enabled tools

### 2. Assign a Task

Select an agent and provide a task title and description.

### 3. Autonomous Execution

The backend starts the task in the background. The selected agent uses its configured tools to complete the requested task.

### 4. Monitor Execution

Users can monitor:
- Current task status
- Execution logs
- Browser activities
- Tool execution results
- Generated outputs

### 5. Access Results

After execution, users can view the final response and access generated reports, files, and images.

---

## 🔒 Security Considerations

The platform implements several security practices:

- Password hashing before database storage.
- JWT-based authentication using HTTP-only cookies.
- Protected routes and user-specific database queries.
- Private generated-file storage.
- Input validation for API requests.
- URL validation for browser and HTTP requests.
- Restricted access to internal network addresses.
- Controlled browser redirects.

---

## 🚀 Future Improvements

- Real-time task updates using WebSockets.
- Multiple agents collaborating on complex tasks.
- Advanced agent scheduling and task queues.
- Persistent background workers.
- Task dependency management.
- Advanced workflow automation.
- Agent performance analytics.
- Usage tracking and credit management.
- More AI model integrations.
- Third-party application integrations.
- Team workspaces and shared agents.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.
4. Commit your changes.

```bash
git commit -m "Add: your feature"
```

5. Push your branch.

```bash
git push origin feature/your-feature-name
```

6. Open a Pull Request.

---

## 👨‍💻 Author

**Avishek Kumar Gupta**

Computer Engineering Student | Full-Stack Developer | AI Enthusiast

- GitHub: [@Avishekgupta4518](https://github.com/Avishekgupta4518)

---

## ⭐ Support

If you find this project useful, consider giving it a ⭐ on GitHub.

Your support and feedback are appreciated!

---

<p align="center">
  <strong>Built with ❤️ to make AI-powered automation smarter and more accessible.</strong>
</p>
