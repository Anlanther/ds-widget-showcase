# Placement Decisions

Read this when choosing between updating, splitting, creating, or deleting documents.
Every path is relative to the project root.

## Option A: Update an existing document

Fits when the document's stated scope includes the topic, the new content extends or corrects it, and the document stays focused on one purpose.
Edit the relevant sections in place; do not append a disjointed "Update" or "Changelog" block.
Rewrite any contradicted statements in the same document.

## Option B: Split an existing document

Fits when the document already covers several distinct topics, the new section is large and about a different concern, readers must wade through unrelated material, or different audiences need different parts.

How to split:

1. Create dedicated documents with single purposes and descriptive filenames.
2. Move the relevant sections, preserving content and improving headings where needed.
3. Leave the original focused on its core topic with a short pointer to the new documents.
4. Do not duplicate content; one topic lives in one place.

Prefer splitting over letting a document become a catch-all, but do not split a coherent single topic.

## Option C: Create a new document

Fits when the topic is distinct from everything in the index and no existing document reasonably includes it.
Name the file for its content (`deployment.md`, `authentication.md`), not the moment (`notes.md`, `new.md`, `misc.md`).
Place it in the most relevant docs subdirectory, or at the docs root if no grouping fits.
In a monorepo, package-specific documents go in that package's `docs/` folder, group-level documents go in the owning non-project group `docs/` folder, and repo-wide documents go in the root `docs/` folder.

## Option D: Delete obsolete documents

After choosing A, B, or C, re-check the existing set:

- Remove a document fully superseded by the change when nothing links to it as the source of truth.
- Remove files left empty or redundant by a move or merge.
- Never leave contradictory guidance in place: update or delete.
- Never delete a document holding unique, correct information; update or merge it.
- Never delete a document outside the change's scope without confirming first, especially if it is substantial or linked elsewhere.
- Before deleting, check inbound links from other docs and the README, and update them so nothing points at a missing file.
