import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Plus,
  Files,
  Star,
  Clock3,
  Sparkles,
  FileText,
  ArrowRight,
  LoaderCircle,
  X,
} from "lucide-react";

import DashboardSidebar from "../components/DashboardSidebar";
import DocumentCard from "../components/DocumentCard";

import { getUser, logout } from "../services/auth";

import {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
} from "../services/documents";

import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [documents, setDocuments] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [title, setTitle] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      setLoading(true);
      setError("");

      const data = await getDocuments();

      setDocuments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setError("");
    setTitle("");
    setModal({ type: "create" });
  }

  function openRenameModal(document) {
    setError("");
    setTitle(document.title);
    setModal({
      type: "rename",
      document,
    });
  }

  function openDeleteModal(document) {
    setError("");
    setModal({
      type: "delete",
      document,
    });
  }

 function openDocument(document) {
  navigate(`/editor/${document._id}`);
}

  async function handleModalSubmit(e) {
    e.preventDefault();

    if (busy || !modal) return;

    setBusy(true);
    setError("");

    try {
      if (modal.type === "create") {
        const document = await createDocument(
          title.trim() || "Untitled document"
        );

        setDocuments((previous) => [
          document,
          ...previous,
        ]);

        setActiveTab("documents");
        setSearch("");
        navigate(`/editor/${document._id}`);
      }

      if (modal.type === "rename") {
        const updated = await updateDocument(
          modal.document._id,
          {
            title: title.trim() || "Untitled document",
          }
        );

        setDocuments((previous) =>
          previous.map((document) =>
            document._id === updated._id
              ? updated
              : document
          )
        );

        setNotice("Document renamed successfully.");
      }

      if (modal.type === "delete") {
        await deleteDocument(modal.document._id);

        setDocuments((previous) =>
          previous.filter(
            (document) =>
              document._id !== modal.document._id
          )
        );

        setNotice("Document deleted successfully.");
      }

      setModal(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleFavorite(document) {
    try {
      setError("");

      const updated = await updateDocument(
        document._id,
        {
          isFavorite: !document.isFavorite,
        }
      );

      setDocuments((previous) =>
        previous.map((item) =>
          item._id === updated._id ? updated : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const firstName =
    user?.name?.split(" ")[0] || "Creator";

  const favoriteCount = documents.filter(
    (document) => document.isFavorite
  ).length;

  const recentCount = documents.filter(
    (document) =>
      Date.now() -
        new Date(document.updatedAt).getTime() <
      7 * 24 * 60 * 60 * 1000
  ).length;

  const filteredDocuments = documents
    .filter((document) => {
      const matchesSearch = document.title
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesTab =
        activeTab !== "favorites" ||
        document.isFavorite;

      return matchesSearch && matchesTab;
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt) -
        new Date(a.updatedAt)
    );

  const visibleDocuments =
    activeTab === "overview" && !search
      ? filteredDocuments.slice(0, 6)
      : filteredDocuments;

  const sectionTitle =
    activeTab === "favorites"
      ? "Favorite documents"
      : activeTab === "documents"
      ? "All documents"
      : "Recent documents";

  return (
    <main className="sd-layout">

      <DashboardSidebar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onCreate={openCreateModal}
        onLogout={handleLogout}
      />

      <section className="sd-main">

        <header className="sd-topbar">

          <div className="sd-breadcrumb">
            Workspace
            <span>/</span>
            <strong>
              {activeTab === "overview"
                ? "Overview"
                : activeTab === "favorites"
                ? "Favorites"
                : "All documents"}
            </strong>
          </div>

          <div className="sd-search">
            <Search size={20} />

            <input
              type="search"
              placeholder="Search your documents..."
              aria-label="Search documents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </header>

        <div className="sd-content">

          {activeTab === "overview" && (
            <>
              <section className="sd-welcome">

                <div>
                  <div className="sd-eyebrow">
                    <Sparkles size={17} />
                    YOUR SPACE TO CREATE
                  </div>

                  <h1>
                    Welcome back, {firstName}.
                  </h1>

                  <p>
                    Great ideas start with a little space.
                  </p>
                </div>

                <button
                  className="sd-primary-button"
                  onClick={openCreateModal}
                >
                  <Plus size={22} />
                  New document
                </button>

              </section>

              <section className="sd-stats">

                <div className="sd-stat sage">
                  <div>
                    <span>Total documents</span>
                    <Files size={23} />
                  </div>
                  <strong>{documents.length}</strong>
                  <small>Everything you've created</small>
                </div>

                <div className="sd-stat peach">
                  <div>
                    <span>Favorites</span>
                    <Star size={23} />
                  </div>
                  <strong>{favoriteCount}</strong>
                  <small>Your important ideas</small>
                </div>

                <div className="sd-stat lavender">
                  <div>
                    <span>Recently updated</span>
                    <Clock3 size={23} />
                  </div>
                  <strong>{recentCount}</strong>
                  <small>Updated in the last 7 days</small>
                </div>

              </section>
            </>
          )}

          {error && !modal && (
            <div className="sd-message error" role="alert">
              {error}

              <button
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {notice && (
            <div className="sd-message success" role="status">
              {notice}

              <button
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <section className="sd-documents-section">

            <div className="sd-section-heading">

              <div>
                <h2>{sectionTitle}</h2>
                <p>
                  A space for everything you're building.
                </p>
              </div>

              {activeTab === "overview" ? (
                <button
                  className="sd-text-button"
                  onClick={() => setActiveTab("documents")}
                >
                  View all
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  className="sd-primary-button"
                  onClick={openCreateModal}
                >
                  <Plus size={20} />
                  New document
                </button>
              )}

            </div>

            {loading ? (
              <div className="sd-empty">
                <LoaderCircle
                  size={35}
                  className="sd-spinner"
                />
                <p>Loading your documents...</p>
              </div>
            ) : visibleDocuments.length === 0 ? (
              <div className="sd-empty">

                <div className="sd-empty-icon">
                  <FileText size={38} />
                </div>

                <h3>
                  {search
                    ? "No matching documents"
                    : activeTab === "favorites"
                    ? "No favorites yet"
                    : "Your ideas start here."}
                </h3>

                <p>
                  {search
                    ? "Try searching with a different title."
                    : activeTab === "favorites"
                    ? "Star a document to find it here."
                    : "Create your first document and start building something great."}
                </p>

                {!search && activeTab !== "favorites" && (
                  <button
                    className="sd-primary-button"
                    onClick={openCreateModal}
                  >
                    <Plus size={20} />
                    Create a document
                  </button>
                )}

              </div>
            ) : (
              <div className="sd-document-grid">

                {visibleDocuments.map((document) => (
                  <DocumentCard
                    key={document._id}
                    document={document}
                    onOpen={openDocument}
                    onRename={openRenameModal}
                    onDelete={openDeleteModal}
                    onFavorite={toggleFavorite}
                  />
                ))}

              </div>
            )}

          </section>
        </div>
      </section>

      {modal && (
        <div
          className="sd-modal-backdrop"
          onClick={() => !busy && setModal(null)}
        >
          <form
            className="sd-modal"
            onSubmit={handleModalSubmit}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sd-modal-title"
          >

            <div className="sd-modal-heading">

              <h2 id="sd-modal-title">
                {modal.type === "create"
                  ? "Create a document"
                  : modal.type === "rename"
                  ? "Rename document"
                  : "Delete document?"}
              </h2>

              <button
                type="button"
                className="sd-icon-button"
                aria-label="Close dialog"
                disabled={busy}
                onClick={() => setModal(null)}
              >
                <X size={23} />
              </button>

            </div>

            {modal.type === "delete" ? (
              <p>
                Are you sure you want to permanently
                delete "{modal.document.title}"?
                This action cannot be undone.
              </p>
            ) : (
              <label className="sd-modal-field">
                Document title

                <input
                  autoFocus
                  value={title}
                  maxLength={150}
                  placeholder="Untitled document"
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
            )}

            {error && (
              <p className="sd-modal-error" role="alert">
                {error}
              </p>
            )}

            <div className="sd-modal-actions">

              <button
                type="button"
                className="sd-secondary-button"
                disabled={busy}
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={busy}
                className={
                  modal.type === "delete"
                    ? "sd-danger-button"
                    : "sd-primary-button"
                }
              >
                {busy
                  ? "Please wait..."
                  : modal.type === "delete"
                  ? "Delete document"
                  : modal.type === "rename"
                  ? "Save changes"
                  : "Create document"}
              </button>

            </div>
          </form>
        </div>
      )}

    </main>
  );
}