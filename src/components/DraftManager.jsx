import React, { useState } from "react";
import "./DraftManager.css";

export default function DraftManager({
  drafts,
  loading,
  onEdit,
  onDelete,
  activeDraftId,
}) {
  const [deletingId, setDeletingId] = useState(null);

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="draft-manager">
      <h3 className="draft-manager__title">Saved Drafts</h3>

      {loading && <p className="draft-manager__empty">Loading drafts…</p>}

      {!loading && drafts.length === 0 && (
        <p className="draft-manager__empty">No drafts saved yet.</p>
      )}

      {!loading && drafts.length > 0 && (
        <ul className="draft-list">
          {drafts.map((d) => (
            <li
              key={d.id}
              className={`draft-item ${d.id === activeDraftId ? "draft-item--active" : ""}`}
            >
              <div className="draft-item__body">
                <p className="draft-item__text">
                  {d.text.length > 80 ? `${d.text.slice(0, 80)}…` : d.text || "(empty)"}
                </p>
                <div className="draft-item__meta">
                  {(d.platforms || []).map((p) => (
                    <span key={p} className="draft-item__tag">
                      {p}
                    </span>
                  ))}
                  <span className="draft-item__time">
                    {new Date(d.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="draft-item__actions">
                <button type="button" onClick={() => onEdit(d)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="draft-item__delete"
                  disabled={deletingId === d.id}
                  onClick={() => handleDelete(d.id)}
                >
                  {deletingId === d.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
