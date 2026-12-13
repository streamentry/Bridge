# Versioned offline pilot kits

The latest archive is an **AI-reviewed pilot** for reading and local use. **Human review and community validation remain pending.** Earlier archives preserve their original candidate status. The [current publication policy](../docs/VALIDATION.md) distinguishes pilot publication from human-reviewed, field-validated launch claims.

| Version | Download | Integrity | Evidence |
| --- | --- | --- | --- |
| 0.1.3 | [AI-reviewed offline pilot](bridge-offline-kit-v0.1.3.zip) | [SHA-256](bridge-offline-kit-v0.1.3.zip.sha256) | [Verification](../docs/VERIFICATION-0.1.3.md) |
| 0.1.2 | [Complete offline kit](bridge-offline-kit-v0.1.2.zip) | [SHA-256](bridge-offline-kit-v0.1.2.zip.sha256) | [Verification](../docs/VERIFICATION-0.1.2.md) |
| 0.1.1 | [Complete offline kit](bridge-offline-kit-v0.1.1.zip) | [SHA-256](bridge-offline-kit-v0.1.1.zip.sha256) | [Verification](../docs/VERIFICATION-0.1.1.md) |

Download the ZIP using GitHub's raw/download control, extract every file, then open **`bridge-offline/index.html`** in a browser. Keep the extracted folder together when copying it. No server, Node installation, model account, JavaScript, or internet connection is needed for the saved teaching material. External references are marked online. Some mobile file viewers restrict local HTML; use a desktop browser or the bundled PDF/Markdown files if needed.

The ZIP contains its own file-integrity manifest and both licenses. It preserves source links, fictional-example labels, and pending human-review status. Its checksum can detect changed bytes; it is not proof of publisher identity, factual correctness, or learner outcomes.

Maintainers generate a new kit with `npm run build` and verify the delivered archive with `npm run test:browser`. Copy a deliberately prepared snapshot from `dist/downloads/` under a new versioned filename and write its SHA-256 using that filename. Preserve previous snapshots and their matching evidence. See [OFFLINE.md](../docs/OFFLINE.md) for the build and integrity model.
