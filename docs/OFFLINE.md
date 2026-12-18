# A complete Bridge copy that opens without a server

The offline kit makes the teaching site portable to a workshop computer with a browser. A recipient does not need Node, a local web server, a model account, JavaScript, or an internet connection to read the saved lessons and open the bundled handouts.

## For a workshop host

1. Download the [current kit](https://streamentry.github.io/Bridge/downloads/bridge-offline-kit.zip) before the session. The [versioned snapshots](../releases/README.md) predate Book swap v1.
2. Extract the entire archive. Do not open a page inside an archive preview.
3. Open `index.html` inside the extracted `bridge-offline` folder in a web browser.
4. Follow the saved navigation to the curriculum, blueprints, community guides, slides, and downloads. Keep the complete folder together when copying it to another device.
5. Select prompt text and use the device's Copy command. Use the browser's Print command to print a page or save it as a PDF.

For Book swap v1, open **Groups → Host a 15-min trial**. Print one learner page per person and a separate host sheet. Use the local learner link offline. Scanning the QR code opens the original website and needs internet. The paper count rule works without the optional calculator. Keep the tally local.

Links marked **online** are references or services outside this saved kit and need internet. External source documents, chatbot services, and videos are not downloaded. The original canonical URLs, attribution, example labels, and editorial status remain with the pages. A saved copy does not establish that the planned source website is live.

Some mobile file viewers restrict navigation between local files. If that happens, use the PDFs and Markdown handouts or open the extracted folder in a desktop browser. Keep a paper option available at the session.

## What the exporter changes

`scripts/offline-export.mjs` reads the completed web build from `dist/` and creates a separate `offline/` directory. It leaves `dist/` unchanged.

- Local navigation, assets, fragment links, and Markdown companions point to relative files that exist in the extracted folder. Directory routes become explicit `index.html` paths.
- Executable scripts and the local calculator and unused copy/print controls are removed. JSON-LD is preserved as source metadata. Text selection and the browser's own Print command remain available.
- External navigation is visibly identified. Automatically loaded network resources, active embeds, and uncompiled CSS imports fail the export instead of silently making it depend on internet access.
- Saved pages contain a short offline-use notice and `noindex` metadata. Use the normal web build when hosting a website; this kit is a reading copy.
- `LICENSE`, `LICENSE-CONTENT.md`, and `OFFLINE_README.md` stay with the kit.
- The outer ZIP and its checksum are excluded. Their links become an explanation that the reader already has the offline copy and a link to the local integrity instructions, avoiding a recursive archive.

`offline-manifest.json` records the size and SHA-256 checksum of every other file. It detects later modifications or missing files, but it is not a digital signature and does not authenticate the publisher. Repeating an export from identical input creates the same manifest; generation times are deliberately omitted.

## Build and verify

The complete build integrates export, archive creation, and publishing checks. It writes `dist/downloads/bridge-offline-kit.zip` and a standard SHA-256 checksum file. Packaging uses the pinned Node dependency `fflate` and fixed ZIP entry dates, so equal input files produce equal archive bytes without requiring Python or a system ZIP utility. To run these stages independently after building the site:

```sh
node scripts/offline-export.mjs
node scripts/package-offline.mjs
node --test tests/offline-export.test.mjs
```

Use the same `SITE_URL` as the web build. The exporter rejects a mismatch with the built homepage canonical. It handles root, repository, and deeper nested hosting paths.

The programmatic API is:

```js
import { exportOfflineKit, auditOfflineKit } from './scripts/offline-export.mjs';

const result = exportOfflineKit({
  sourceDirectory: 'dist',
  outputDirectory: 'offline',
  sourceSite: 'https://streamentry.github.io/Bridge/',
});
const check = auditOfflineKit('offline');
if (check.errors.length) throw new Error(check.errors.join('\n'));
```

`exportOfflineKit` returns `{ htmlPages, files, errors, outputDirectory, sourceSite }`. `auditOfflineKit` returns `{ htmlPages, files, errors }` and verifies manifest hashes by default. Its optional `{ verifyManifest: false }` argument is used while initially generating the manifest and in targeted link regressions.

The exporter checks the saved files themselves for missing navigation targets, resources, and HTML fragments, escaping paths, unexpected network loads, and retained executable content. Regression fixtures also exercise altered files, damaged links, archive recursion, stale hosting paths, deterministic output, and replacement safety. The output may replace a previous generated kit only when that directory contains a Bridge offline manifest; an unrelated existing folder is preserved.

The versioned ZIP in `releases/` is a pilot snapshot, preserved independently of expiring CI artifacts. When deliberately preparing a new snapshot, run the complete verification against the intended source revision, copy the generated ZIP under a new versioned name, and write its SHA-256 using that filename. Keep the matching verification record. Normal builds refresh the website download automatically; they do not overwrite historical snapshots.

The browser test downloads and extracts the actual generated ZIP, verifies its manifest, opens every saved HTML page through `file://` with JavaScript and networking disabled, exercises lesson navigation, checks prompt text and a bundled PDF, and records unexpected requests or failed resources. This checks the delivered archive rather than merely the intermediate `offline/` folder.

## Validation boundaries

Offline integrity checks establish that the bundled files are internally consistent. Actual `file://` browser checks are separate from the web server checks. Neither check establishes that every mobile file viewer works, that PDFs are fully accessible, or that learners understand the material.

The content remains pending human editorial review unless a page records a completed review. The two community pilots remain real-world requirements. Do not mark either complete because a ZIP was produced or its checksums match.
