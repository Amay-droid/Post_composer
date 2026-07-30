import React, { useEffect, useState } from "react";
import PostComposer from "./components/PostComposer";
import DraftManager from "./components/DraftManager";
import { fetchDrafts, saveDraft, deleteDraft } from "./draftsApi";

export default function App() {
  const [drafts, setDrafts] = useState([]);
  const [loadingDrafts, setLoadingDrafts] = useState(true);
  const [editingDraft, setEditingDraft] = useState(null); // full draft object or null

  // Load drafts once on mount, exactly like a real API call would.
  useEffect(() => {
    let cancelled = false;
    fetchDrafts()
      .then((data) => {
        if (!cancelled) setDrafts(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingDrafts(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveDraft(payload) {
    const saved = await saveDraft(payload);
    setDrafts((prev) => {
      const exists = prev.some((d) => d.id === saved.id);
      const next = exists
        ? prev.map((d) => (d.id === saved.id ? saved : d))
        : [saved, ...prev];
      return next.sort((a, b) => b.updatedAt - a.updatedAt);
    });
    setEditingDraft(saved); // keep composer in "editing this draft" mode
  }

  async function handleDeleteDraft(id) {
    await deleteDraft(id);
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    if (editingDraft?.id === id) setEditingDraft(null);
  }

  async function handlePublish({ id, text, images, platforms }) {
    console.log("Publishing:", { text, images, platforms });
    await new Promise((resolve) => setTimeout(resolve, 500)); // fake network delay

    // If this post came from a draft, remove the draft once it's published.
    if (id) {
      await deleteDraft(id);
      setDrafts((prev) => prev.filter((d) => d.id !== id));
    }
    setEditingDraft(null);
    return { ok: true };
  }

  return (
    <div style={{ background: "#f4f5f7", minHeight: "100vh", padding: "1rem" }}>
      {editingDraft && (
        <div style={{ maxWidth: 640, margin: "0 auto 0.5rem", textAlign: "right" }}>
          <button
            type="button"
            onClick={() => setEditingDraft(null)}
            style={{
              border: "none",
              background: "none",
              color: "#6b7280",
              fontSize: "0.85rem",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            + Start a new post instead
          </button>
        </div>
      )}
      <PostComposer
        key={editingDraft?.id || "new"}
        initialDraft={editingDraft}
        onPublish={handlePublish}
        onSaveDraft={handleSaveDraft}
      />

      <DraftManager
        drafts={drafts}
        loading={loadingDrafts}
        activeDraftId={editingDraft?.id}
        onEdit={(draft) => setEditingDraft(draft)}
        onDelete={handleDeleteDraft}
      />
    </div>
  );
}
