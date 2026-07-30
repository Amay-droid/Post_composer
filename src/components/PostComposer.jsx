import React, { useMemo, useState } from "react";
import { PLATFORM_RULES, validatePlatform } from "../platformRules";
import "./PostComposer.css";

const PLATFORM_KEYS = Object.keys(PLATFORM_RULES);

export default function PostComposer({ initialDraft, onPublish, onSaveDraft }) {
  const [selectedPlatforms, setSelectedPlatforms] = useState(
    initialDraft?.platforms || ["twitter"]
  );
  const [text, setText] = useState(initialDraft?.text || "");
  const [images, setImages] = useState(initialDraft?.images || []); // array of {id, name}
  const [status, setStatus] = useState(null); // {type: 'success'|'error', message}
  const [publishing, setPublishing] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const draft = { text, images };

  // Recompute validation for every selected platform on every keystroke.
  const results = useMemo(() => {
    const out = {};
    selectedPlatforms.forEach((key) => {
      out[key] = validatePlatform(key, draft);
    });
    return out;
  }, [selectedPlatforms, text, images]);

  const allValid =
    selectedPlatforms.length > 0 &&
    selectedPlatforms.every((key) => results[key].isValid);

  function togglePlatform(key) {
    setSelectedPlatforms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
    setStatus(null);
  }

  function handleImageAdd(e) {
    const files = Array.from(e.target.files || []);
    const next = files.map((f, i) => ({
      id: `${Date.now()}-${i}`,
      name: f.name,
    }));
    setImages((prev) => [...prev, ...next]);
    e.target.value = ""; // allow re-selecting the same file
  }

  function removeImage(id) {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }

  async function handlePublish() {
    if (!allValid) return;
    setPublishing(true);
    setStatus(null);
    try {
      if (onPublish) {
        await onPublish({
          id: initialDraft?.id,
          text,
          images,
          platforms: selectedPlatforms,
        });
      }
      setStatus({ type: "success", message: "Post published successfully." });
      setText("");
      setImages([]);
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.message || "Something went wrong while publishing.",
      });
    } finally {
      setPublishing(false);
    }
  }

  async function handleSaveDraft() {
    // Drafts can be incomplete on purpose — no validation gate here.
    if (!text.trim()) {
      setStatus({ type: "error", message: "Add some text before saving a draft." });
      return;
    }
    setSavingDraft(true);
    setStatus(null);
    try {
      if (onSaveDraft) {
        await onSaveDraft({
          id: initialDraft?.id,
          text,
          images,
          platforms: selectedPlatforms,
        });
      }
      setStatus({ type: "success", message: "Draft saved." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.message || "Something went wrong while saving the draft.",
      });
    } finally {
      setSavingDraft(false);
    }
  }

  return (
    <div className="composer">
      <header className="composer__header">
        <h2>{initialDraft ? "Editing draft" : "Compose a post"}</h2>
        <p className="composer__subtitle">
          Pick your platforms — the rules below adjust automatically.
        </p>
      </header>

      {/* Platform selector */}
      <div className="platform-picker">
        {PLATFORM_KEYS.map((key) => {
          const rules = PLATFORM_RULES[key];
          const active = selectedPlatforms.includes(key);
          return (
            <button
              type="button"
              key={key}
              className={`platform-chip ${active ? "platform-chip--active" : ""}`}
              style={active ? { "--chip-color": rules.color } : undefined}
              onClick={() => togglePlatform(key)}
              aria-pressed={active}
            >
              {rules.label}
            </button>
          );
        })}
      </div>

      {/* Text area */}
      <div className="composer__field">
        <textarea
          className="composer__textarea"
          placeholder="What do you want to share?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
        />
      </div>

      {/* Media upload */}
      <div className="composer__field">
        <label className="upload-label">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageAdd}
            hidden
          />
          + Add images
        </label>
        {images.length > 0 && (
          <ul className="image-list">
            {images.map((img) => (
              <li key={img.id} className="image-chip">
                {img.name}
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  aria-label={`Remove ${img.name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Per-platform live feedback */}
      {selectedPlatforms.length === 0 ? (
        <p className="empty-state">Select at least one platform to see validation.</p>
      ) : (
        <div className="platform-feedback-grid">
          {selectedPlatforms.map((key) => {
            const rules = PLATFORM_RULES[key];
            const r = results[key];
            const barClass = r.length > rules.charLimit
              ? "meter__bar--error"
              : r.length >= rules.warnAt
              ? "meter__bar--warn"
              : "meter__bar--ok";

            return (
              <div key={key} className="platform-card" style={{ "--chip-color": rules.color }}>
                <div className="platform-card__title">
                  <span className="dot" />
                  {rules.label}
                  <span className="count">
                    {r.length}/{rules.charLimit}
                  </span>
                </div>

                <div className="meter">
                  <div
                    className={`meter__bar ${barClass}`}
                    style={{ width: `${r.percentUsed}%` }}
                  />
                </div>

                {r.errors.map((msg, i) => (
                  <p className="msg msg--error" key={`e${i}`}>
                    ⚠ {msg}
                  </p>
                ))}
                {r.warnings.map((msg, i) => (
                  <p className="msg msg--warn" key={`w${i}`}>
                    ⓘ {msg}
                  </p>
                ))}
                {r.errors.length === 0 && r.warnings.length === 0 && (
                  <p className="msg msg--ok">✓ Looks good</p>
                )}
                <p className="platform-card__note">{rules.notes}</p>
              </div>
            );
          })}
        </div>
      )}

      <footer className="composer__footer">
        {status && (
          <p className={`status status--${status.type}`}>{status.message}</p>
        )}
        <button
          type="button"
          className="draft-btn"
          disabled={savingDraft || publishing}
          onClick={handleSaveDraft}
        >
          {savingDraft ? "Saving…" : initialDraft ? "Update Draft" : "Save as Draft"}
        </button>
        <button
          type="button"
          className="publish-btn"
          disabled={!allValid || publishing || savingDraft}
          onClick={handlePublish}
        >
          {publishing ? "Publishing…" : "Publish"}
        </button>
      </footer>
    </div>
  );
}
