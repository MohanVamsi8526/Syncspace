# SyncSpace

### AI-Powered Real-Time Collaborative Workspace

SyncSpace is a full-stack collaborative document workspace that enables users to create, edit, share, and manage documents in real time. It combines rich-text editing, conflict-free collaboration, document version control, and AI-powered assistance within a modern and intuitive interface.

---

## Features

### Real-Time Collaboration
- Simultaneous multi-user document editing.
- Conflict-free state synchronization using Yjs and CRDTs.
- Real-time communication through Socket.IO.
- Active collaborator presence.

### Rich Text Editor
- Interactive rich-text editing powered by TipTap.
- Text formatting, headings, lists, and alignment.
- Automatic document saving.
- Real-time word and character counts.

### Document Management
- Create, edit, rename, and delete documents.
- Search and organize documents.
- Mark important documents as favorites.
- Personalized workspace dashboard.

### Authentication
- Email and password registration and login.
- Google OAuth authentication.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected routes and API endpoints.

### Document Sharing
- Share documents with registered users.
- Owner, editor, and viewer permissions.
- Manage and revoke collaborator access.
- Server-side authorization checks.

### Time Machine — Version History
- Automatic document snapshots.
- Manually named checkpoints.
- Preview previous document versions.
- Restore earlier document content.
- Automatic backup before restoration.

### AI Document Assistant
- Generate document summaries.
- Extract important key takeaways.
- Identify actionable tasks.
- LLM integration powered by Groq.

---

## Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time Communication | Socket.IO |
| Collaborative Editing | Yjs, CRDTs |
| Rich Text Editor | TipTap |
| Authentication | JWT, bcrypt, Google OAuth |
| Artificial Intelligence | Groq API |
| UI and Animations | Lucide React, Framer Motion |
| Version Control | Git, GitHub |

---

## System Architecture

```text
                  React Frontend
                        |
              REST API / WebSockets
                        |
                Node.js + Express
                        |
       +----------------+----------------+
       |                |                |
 Authentication    Collaboration    AI Assistant
 JWT / Google      Socket.IO/Yjs      Groq API
       |                |
       +----------------+
                |
             MongoDB
      Documents and Versions
```

## How Real-Time Collaboration Works

1. A user opens a document and establishes a Socket.IO connection.
2. The server authenticates the user and validates document permissions.
3. The client initializes a Yjs document using the synchronized document state.
4. Local editing operations generate CRDT updates.
5. The server validates, persists, and broadcasts updates to connected collaborators.
6. Yjs merges concurrent updates to maintain a consistent document state.

This approach enables simultaneous document editing without relying on traditional document-level locking.

---

## Project Structure

```text
syncspace/
|
|-- client/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- hooks/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- .env.example
|   |-- package.json
|   |-- vite.config.js
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- sockets/
|   |-- .env.example
|   |-- server.js
|   |-- package.json
|
|-- .gitignore
|-- README.md
```

---

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB
- Google OAuth Client ID
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/syncspace.git
cd syncspace
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/syncspace
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your_google_client_id
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
```

Ensure MongoDB is running and start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal from the project root.

```bash
cd client
npm install
```

Create a `.env` file inside the client directory.

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

http://localhost:5173

For Google authentication, configure the frontend URL as an authorized JavaScript origin in Google Cloud.

---

## Core Engineering Concepts

- Conflict-Free Replicated Data Types (CRDTs)
- Concurrent document editing
- WebSocket-based communication
- Real-time state synchronization
- RESTful API architecture
- Role-based access control
- JWT authentication
- Document versioning and restoration
- Database persistence
- Large Language Model integration

---

## Deployment

| Component | Platform |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Services | Groq |

Deployment in progress. Live application URL will be added after deployment.

---

## Current Limitations

- Collaboration currently uses a single-server architecture.
- Manual email registration does not verify email ownership.
- Email-based sharing requires additional verification safeguards before public use.
- Offline editing has limited support.
- AI-generated insights may contain inaccuracies.

## Future Enhancements

- Verified email-based document sharing.
- Collaborative cursor tracking.
- Improved offline editing support.
- Distributed collaboration infrastructure.

---

## Author

**Mohan Vamsi**

Full-Stack Development | Artificial Intelligence | Software Engineering

---

If you find this project useful, consider giving the repository a star.
