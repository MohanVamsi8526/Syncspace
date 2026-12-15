import { useState } from "react";

import {
  FileText,
  MoreHorizontal,
  Star,
  Pencil,
  Trash2,
  ArrowUpRight,
} from "lucide-react";

export default function DocumentCard({
  document,
  onOpen,
  onRename,
  onDelete,
  onFavorite,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const date = new Date(
    document.updatedAt
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  function handleAction(action) {
    setMenuOpen(false);
    action(document);
  }

  return (
    <article className="sd-document-card">

      <button
        className={`sd-document-preview ${document.color}`}
        onClick={() => onOpen(document)}
        aria-label={`Open ${document.title}`}
      >
        <div className="sd-mini-paper">
          <FileText size={23} />

          <div className="sd-paper-line heading" />
          <div className="sd-paper-line" />
          <div className="sd-paper-line" />
          <div className="sd-paper-line short" />
        </div>

        <span className="sd-open-document">
          <ArrowUpRight size={20} />
        </span>
      </button>

      <div className="sd-document-info">

        <div className="sd-document-title-row">

          <button
            className="sd-document-title"
            onClick={() => onOpen(document)}
          >
            {document.title}
          </button>

          <div className="sd-document-menu">

            <button
              className="sd-icon-button"
              aria-label="Document options"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MoreHorizontal size={22} />
            </button>

            {menuOpen && (
              <div className="sd-dropdown">

                <button
                  onClick={() => handleAction(onRename)}
                >
                  <Pencil size={16} />
                  Rename
                </button>

                <button
                  onClick={() => handleAction(onFavorite)}
                >
                  <Star size={16} />
                  {document.isFavorite
                    ? "Remove favorite"
                    : "Add to favorites"}
                </button>

                <button
                  className="danger"
                  onClick={() => handleAction(onDelete)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>

              </div>
            )}
          </div>
        </div>

        <div className="sd-document-meta">
          <span>Edited {date}</span>

          <button
            className={`sd-icon-button ${
              document.isFavorite ? "favorited" : ""
            }`}
            title="Toggle favorite"
            aria-label="Toggle favorite"
            aria-pressed={document.isFavorite}
            onClick={() => onFavorite(document)}
          >
            <Star
              size={19}
              fill={
                document.isFavorite
                  ? "currentColor"
                  : "none"
              }
            />
          </button>
        </div>
      </div>
    </article>
  );
}