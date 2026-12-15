
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Search,
  LayoutGrid,
  FileText,
  FolderOpen,
  Plus,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Bold,
  Italic,
  Underline,
  List,
  Heading1,
  Share2,
  Check,
  MousePointer2,
  Users,
  Lock,
  Sparkles,
  X,
} from "lucide-react";

const initialDocuments = [
  {
    id: 1,
    name: "Project vision",
    title: "Building something meaningful.",
    description:
      "A shared vision for our team's next great idea. Let's turn our collective thinking into something remarkable.",
    quote:
      "The best ideas aren't built alone. They're built together.",
    tasks: [
      { text: "Research and discovery", done: true },
      { text: "Develop our shared vision", done: false },
      { text: "Bring the idea to life", done: false },
    ],
  },
  {
    id: 2,
    name: "Meeting notes",
    title: "Our weekly team meeting.",
    description:
      "Capture important conversations, decisions and next steps in one shared document.",
    quote: "Clarity creates momentum.",
    tasks: [
      { text: "Review last week's progress", done: true },
      { text: "Discuss new ideas", done: false },
      { text: "Assign next steps", done: false },
    ],
  },
  {
    id: 3,
    name: "Product roadmap",
    title: "The road ahead.",
    description:
      "Explore our priorities and organize the next chapter of our product.",
    quote: "Small steps create meaningful progress.",
    tasks: [
      { text: "Define priorities", done: true },
      { text: "Plan upcoming features", done: false },
      { text: "Review milestones", done: false },
    ],
  },
];

export default function WorkspacePreview() {
  const [documents, setDocuments] =
    useState(initialDocuments);

  const [activeId, setActiveId] = useState(1);
  const [search, setSearch] = useState("");
  const [shareOpen, setShareOpen] = useState(false);

  const [permissions, setPermissions] = useState({
    Alex: "Can edit",
    Maya: "Can view",
  });

  const [format, setFormat] = useState({
    bold: false,
    italic: false,
    underline: false,
    large: false,
    list: false,
  });

  const nextId = useRef(4);

  const activeDocument = documents.find(
    (document) => document.id === activeId
  );

  function updateDocument(field, value) {
    setDocuments((previous) =>
      previous.map((document) =>
        document.id === activeId
          ? { ...document, [field]: value }
          : document
      )
    );
  }

  function toggleTask(index) {
    setDocuments((previous) =>
      previous.map((document) =>
        document.id === activeId
          ? {
              ...document,
              tasks: document.tasks.map((task, i) =>
                i === index
                  ? { ...task, done: !task.done }
                  : task
              ),
            }
          : document
      )
    );
  }

  function createDocument() {
    const id = nextId.current++;

    setDocuments((previous) => [
      ...previous,
      {
        id,
        name: `Untitled ${id}`,
        title: "Your next great idea.",
        description: "Start writing something meaningful...",
        quote: "Every great idea starts somewhere.",
        tasks: [],
      },
    ]);

    setSearch("");
    setActiveId(id);
  }

  function toggleFormat(name) {
    setFormat((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  }

  const toolbar = [
    [Heading1, "large", "Heading size"],
    [Bold, "bold", "Bold"],
    [Italic, "italic", "Italic"],
    [Underline, "underline", "Underline"],
    [List, "list", "List"],
  ];

  const filteredDocuments = documents.filter(
    (document) =>
      document.name.toLowerCase().includes(
        search.toLowerCase()
      )
  );

  return (
    <div className="sx-workspace">

      <div className="sx-window-bar">
        <div className="sx-window-dots">
          <i />
          <i />
          <i />
        </div>

        <span>SyncSpace — Your workspace</span>

        <span className="sx-demo-label">
          <span />
          Interactive demo
        </span>
      </div>

      <div className="sx-workspace-body">

        <aside className="sx-workspace-sidebar">

          <div className="sx-studio">
            <span className="sx-studio-icon">S</span>
            <div>
              <strong>Studio workspace</strong>
              <small>Personal workspace</small>
            </div>
            <ChevronDown size={15} />
          </div>

          <label className="sx-search">
            <Search size={16} />
            <input
              placeholder="Find a document"
              aria-label="Search demo documents"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </label>

          <div className="sx-sidebar-links">
            <span>
              <LayoutGrid size={17} />
              Workspace
            </span>
            <span>
              <FolderOpen size={17} />
              Documents
            </span>
            <span>
              <Users size={17} />
              Team members
            </span>
          </div>

          <div className="sx-sidebar-heading">
            YOUR DOCUMENTS
            <button
              onClick={createDocument}
              aria-label="Create demo document"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="sx-document-list">
            {filteredDocuments.map((document) => (
              <button
                key={document.id}
                onClick={() => setActiveId(document.id)}
                className={
                  document.id === activeId
                    ? "active"
                    : ""
                }
              >
                <FileText size={17} />
                <span>{document.name}</span>
                {document.id === activeId && (
                  <ChevronRight size={14} />
                )}
              </button>
            ))}

            {!filteredDocuments.length && (
              <small>No matching documents.</small>
            )}
          </div>

          <button
            className="sx-new-document"
            onClick={createDocument}
          >
            <Plus size={17} />
            New document
          </button>

          <div className="sx-sidebar-profile">
            <span className="sx-avatar olive">Y</span>
            <div>
              <strong>Your workspace</strong>
              <small>Demo account</small>
            </div>
          </div>
        </aside>

        <main className="sx-editor">

          <div className="sx-editor-header">
            <div className="sx-breadcrumb">
              Documents
              <ChevronRight size={14} />
              <strong>{activeDocument.name}</strong>
            </div>

            <div className="sx-editor-actions">
              <div className="sx-avatars">
                <span className="sx-avatar olive">A</span>
                <span className="sx-avatar peach">M</span>
                <span className="sx-avatar lilac">S</span>
              </div>

              <button
                className="sx-share"
                onClick={() => setShareOpen(!shareOpen)}
                aria-expanded={shareOpen}
              >
                <Share2 size={15} />
                Share
              </button>
            </div>

            <AnimatePresence>
              {shareOpen && (
                <motion.div
                  className="sx-share-popover"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="sx-share-title">
                    <strong>Manage access</strong>
                    <button
                      onClick={() => setShareOpen(false)}
                      aria-label="Close sharing preview"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <small>Preview permissions only</small>

                  {["Alex", "Maya"].map((name) => (
                    <div className="sx-share-person" key={name}>
                      <span>{name}</span>

                      <select
                        aria-label={`${name}'s demo permission`}
                        value={permissions[name]}
                        onChange={(event) =>
                          setPermissions((previous) => ({
                            ...previous,
                            [name]: event.target.value,
                          }))
                        }
                      >
                        <option>Can edit</option>
                        <option>Can view</option>
                      </select>
                    </div>
                  ))}

                  <div className="sx-private">
                    <Lock size={14} />
                    Restricted access preview
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="sx-editor-toolbar">
            {toolbar.map(([Icon, name, label]) => (
              <button
                key={name}
                aria-label={label}
                aria-pressed={format[name]}
                title={label}
                className={format[name] ? "selected" : ""}
                onClick={() => toggleFormat(name)}
              >
                <Icon size={18} />
              </button>
            ))}

            <span className="sx-toolbar-divider" />
            <span className="sx-toolbar-note">
              <Sparkles size={15} />
              Your creative space
            </span>
          </div>

          <div
            key={activeId}
            className="sx-editor-content"
          >
            <div className="sx-editor-kicker">
              <span />
              COLLECTIVE THINKING
            </div>

            <h2
              contentEditable
              suppressContentEditableWarning
              aria-label="Demo document title"
              onBlur={(event) =>
                updateDocument(
                  "title",
                  event.currentTarget.textContent
                )
              }
              style={{
                fontSize: format.large
                  ? "clamp(32px, 4vw, 54px)"
                  : undefined,
              }}
            >
              {activeDocument.title}
            </h2>

            <p
              contentEditable
              suppressContentEditableWarning
              aria-label="Demo document content"
              onBlur={(event) =>
                updateDocument(
                  "description",
                  event.currentTarget.textContent
                )
              }
              style={{
                fontWeight: format.bold ? 700 : 500,
                fontStyle: format.italic
                  ? "italic"
                  : "normal",
                textDecoration: format.underline
                  ? "underline"
                  : "none",
                display: format.list
                  ? "list-item"
                  : "block",
              }}
            >
              {activeDocument.description}
            </p>

            <blockquote className="sx-editor-quote">
              <Sparkles size={20} />
              {activeDocument.quote}
            </blockquote>

            <h4>Project checklist</h4>

            <div className="sx-checklist">
              {activeDocument.tasks.map((task, index) => (
                <label key={index}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(index)}
                  />
                  <span className={task.done ? "done" : ""}>
                    {task.text}
                  </span>
                </label>
              ))}

              {!activeDocument.tasks.length && (
                <small>Start with your document above.</small>
              )}
            </div>

            <div
              className="sx-cursor sx-cursor-alex"
              aria-hidden="true"
            >
              <MousePointer2 size={21} fill="currentColor" />
              <span>Alex</span>
            </div>

            <div
              className="sx-cursor sx-cursor-maya"
              aria-hidden="true"
            >
              <MousePointer2 size={21} fill="currentColor" />
              <span>Maya</span>
            </div>
          </div>

          <div className="sx-editor-footer">
            <span>
              <Check size={15} />
              Local demo changes
            </span>
            <span>Simulated collaborators</span>
          </div>
        </main>
      </div>
    </div>
  );
}
