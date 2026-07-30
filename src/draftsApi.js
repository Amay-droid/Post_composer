// draftsApi.js
// A mock "backend" for drafts, entirely in the browser. Every function
// returns a Promise and adds an artificial delay, so the UI has to
// handle loading states exactly as it would against a real API.
// Drafts persist in localStorage, so they survive a page refresh.

const STORAGE_KEY = "post-composer-drafts";
const FAKE_DELAY_MS = 500;

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStore(drafts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

function delay(ms = FAKE_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// GET /drafts
export async function fetchDrafts() {
  await delay();
  return readStore().sort((a, b) => b.updatedAt - a.updatedAt);
}

// POST /drafts or PUT /drafts/:id — upsert based on presence of `id`
export async function saveDraft(draft) {
  await delay();
  const drafts = readStore();
  const now = Date.now();

  if (draft.id) {
    const idx = drafts.findIndex((d) => d.id === draft.id);
    if (idx === -1) throw new Error("Draft not found.");
    drafts[idx] = { ...drafts[idx], ...draft, updatedAt: now };
    writeStore(drafts);
    return drafts[idx];
  }

  const newDraft = {
    ...draft,
    id: `draft-${now}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
  };
  drafts.push(newDraft);
  writeStore(drafts);
  return newDraft;
}

// DELETE /drafts/:id
export async function deleteDraft(id) {
  await delay();
  const drafts = readStore().filter((d) => d.id !== id);
  writeStore(drafts);
  return { ok: true };
}
