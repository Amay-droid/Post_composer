# Post Composer + Draft Management (React, no backend)

Combines two experiments into one app:

- **Exp 1** — multi-platform post composer with real-time constraint
  validation (character limits, image counts, hashtag guidance) for
  X/Twitter, Instagram, LinkedIn, Facebook.
- **Exp 1.1.2** — draft management: save, edit, and delete drafts,
  backed by a mock async API (`draftsApi.js`) so it behaves like a real
  backend (loading states, delays) while actually persisting to
  `localStorage`.

## Structure

```
post-composer/
├── package.json
├── public/index.html
└── src/
    ├── index.js
    ├── App.jsx                     # wires composer + draft manager together
    ├── platformRules.js             # platform constraints + validator
    ├── draftsApi.js                 # mock async CRUD API for drafts
    └── components/
        ├── PostComposer.jsx         # compose/edit + validation UI
        ├── PostComposer.css
        ├── DraftManager.jsx         # list of saved drafts, edit/delete
        └── DraftManager.css
```

## Run it

```bash
npm install
npm start
```

Opens at `http://localhost:3000`.

## How the draft system works

- `draftsApi.js` exposes `fetchDrafts()`, `saveDraft(draft)`, and
  `deleteDraft(id)` — every one returns a Promise and adds a ~500ms
  delay, so the UI has real loading/async states to handle, just like
  it would against Express/MongoDB. Under the hood it reads/writes
  `localStorage`, so drafts survive a page refresh.
- Clicking **Save as Draft** in the composer calls `saveDraft` with no
  validation gate — drafts are allowed to be incomplete on purpose.
- Clicking **Edit** on a draft in the list loads it back into the
  composer (title changes to "Editing draft", button changes to
  "Update Draft").
- Clicking **Publish** still requires full validation to pass for every
  selected platform. If the post being published came from a draft,
  that draft is deleted automatically after a successful publish.
- **Delete** removes a draft immediately (with a per-item loading
  state on the button while the mock delete call is in flight).

## Extending to a real backend later

Swap the internals of `draftsApi.js` for real `fetch(...)` calls to an
Express API — the function signatures (`fetchDrafts`, `saveDraft`,
`deleteDraft`) are designed to match typical REST endpoints
(`GET/POST/PUT/DELETE /drafts`), so nothing in `App.jsx` or the
components needs to change.
# Post_composer
