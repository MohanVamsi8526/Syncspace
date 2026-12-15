
# SyncSpace — Real-Time Collaborative Workspace

SyncSpace is a full-stack, AI-powered collaborative document workspace that enables users to create, edit, share, and collaborate on documents in real time.

Built with modern web technologies, SyncSpace combines collaborative editing, intelligent document analysis, version control, and role-based access management into a unified workspace.

## Live Demo

**Website:** https://syncspace-eosin.vercel.app/

**GitHub:** https://github.com/MohanVamsi8526/Syncspace

> The backend is hosted on Render's free tier. The initial request may take some time if the server is inactive.

## Key Features

### Real-Time Collaborative Editing
- Multiple users can edit the same document simultaneously.
- Real-time synchronization using Socket.IO and Yjs.
- Conflict resolution using CRDT-based collaboration.
- Automatic document saving.
- Active collaborator presence indicators.

### AI-Powered Document Assistant
- Generate document summaries.
- Extract key takeaways.
- Identify actionable items.
- Powered by Groq's AI inference API.

### Document Time Machine
- Automatic document version snapshots.
- Create named checkpoints.
- Preview previous document versions.
- Restore documents to earlier versions.
- Backup snapshots before restoration.

### Document Sharing
- Share documents with registered users.
- Role-based access control.
- Editor and Viewer permissions.
- Manage and remove collaborators.
- Copy shareable document links.

### Rich Text Editor
- Modern document editing experience powered by TipTap.
- Headings, bold, italic, and text formatting.
- Ordered and unordered lists.
- Text alignment.
- Word and character counts.
- Automatic saving.

### Authentication and Authorization
- Email and password registration.
- Google OAuth authentication.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected routes and authenticated API access.

### Document Management
- Create, rename, and delete documents.
- Search and organize documents.
- Mark important documents as favorites.
- Personalized workspace dashboard.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Real-Time Communication | Socket.IO |
| Collaborative Editing | Yjs, CRDT |
| Rich Text Editor | TipTap |
| Artificial Intelligence | Groq API |
| Authentication | JWT, Google OAuth, bcrypt |
| Animations | Framer Motion |
| Icons | Lucide React |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    U[Users] --> F[React Frontend - Vercel]
    F -->|REST API| B[Node.js and Express - Render]
    F <-->|Socket.IO and Yjs| B
    B --> D[(MongoDB Atlas)]
    B --> AI[Groq AI API]
    F --> G[Google OAuth]
    G --> F
    B --> A[Authentication and Access Control]
```

## How It Works

1. Users register or sign in using email and password or Google authentication.
2. Authenticated users can create and manage documents from their dashboard.
3. Documents are edited using the TipTap rich text editor.
4. Socket.IO establishes real-time communication between collaborators.
5. Yjs synchronizes document changes using CRDT-based conflict resolution.
6. Document content and version snapshots are persisted in MongoDB.
7. The AI assistant analyzes document content through the Groq API.
8. Document owners can manage collaborators and restore previous versions.

## Project Structure

```text
Syncspace/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- index.html
|   |-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- sockets/
|   |-- server.js
|   |-- package.json
|
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

Make sure the following are installed or configured:

- Node.js
- npm
- Git
- MongoDB or MongoDB Atlas
- Google OAuth Client ID
- Groq API Key

### 1. Clone the Repository

```bash
git clone https://github.com/MohanVamsi8526/Syncspace.git
cd Syncspace
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/syncspace
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GOOGLE_CLIENT_ID=your_google_client_id
```

You can also use a MongoDB Atlas connection string instead of a local MongoDB instance.

### 4. Start the Backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 5. Install Frontend Dependencies

Open another terminal from the project root.

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Use the same Google Client ID in both frontend and backend configurations.

Add `http://localhost:5173` to the authorized JavaScript origins in your Google OAuth configuration.

### 7. Start the Frontend

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

## Deployment

SyncSpace is deployed using a cloud-based architecture.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Inference | Groq |
| Google Authentication | Google Cloud |

The frontend communicates with the backend through REST APIs and WebSocket connections.

Environment variables are configured separately on the hosting platforms to keep sensitive credentials outside the source code.

## Engineering Highlights

- Full-stack application architecture.
- CRDT-based collaborative document synchronization.
- Persistent real-time document editing.
- WebSocket-based bidirectional communication.
- Role-based document authorization.
- JWT-based session authentication.
- Document versioning and restoration.
- Integration with external AI inference services.
- Cloud deployment and environment configuration.

## Security and Current Limitations

- Passwords are hashed using bcrypt.
- Protected API routes require authentication.
- Document access is controlled through ownership and collaborator permissions.
- Sensitive environment variables are excluded from version control.
- Email/password registration does not currently verify email ownership.
- The application is designed as a portfolio project and is not intended for storing sensitive or confidential information.
- The free hosting tier may introduce cold-start delays.

## Future Enhancements

- Live collaborator cursors.
- Document comments and discussions.
- Email verification and invitation workflows.
- Offline editing support.
- Workspace and team management.
- Advanced AI-powered writing assistance.
- Document export functionality.

## Author

**Mohan Vamsi**

GitHub: https://github.com/MohanVamsi8526

---

Built to explore modern full-stack engineering, real-time collaboration, artificial intelligence, and cloud deployment.

If you find this project interesting, consider giving the repository a star.
