# moss

A little place to be together. A self-hosted community with a timeline, a code hub, a chat room, and conversations worth keeping.

[Try the public demo](https://noahisarider.github.io/moss/) · [Design notes](DESIGN.md) · [ISC license](LICENSE)

![moss rooftop neighborhood](docs/screenshots/home-neighborhood.png)

## A look around

Screenshots from the current [public showcase](https://noahisarider.github.io/moss/). Example people and activity belong to the isolated demo; a fresh production instance starts empty.

<table>
<tr>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/timeline/"><img src="docs/screenshots/timeline-neighborhood.png" alt="moss Timeline screenshot" width="600"></a><br><strong>Timeline</strong> — A familiar social layout with room for everyday things.</td>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/code/"><img src="docs/screenshots/code-neighborhood.png" alt="moss Code screenshot" width="600"></a><br><strong>Code</strong> — Repositories first, with search, filtering, and sorting.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/community/"><img src="docs/screenshots/commons-neighborhood.png" alt="moss Commons screenshot" width="600"></a><br><strong>Commons</strong> — Slower conversations and replies that stay together.</td>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/chat/"><img src="docs/screenshots/chat-neighborhood.png" alt="moss Chat screenshot" width="600"></a><br><strong>Chat</strong> — A room to stop by and say hello.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/avatars/"><img src="docs/screenshots/avatars-neighborhood.png" alt="moss Default avatars screenshot" width="600"></a><br><strong>Default avatars</strong> — 32 hand-drawn portraits.</td>
<td width="50%" valign="top"><a href="https://noahisarider.github.io/moss/appearance/"><img src="docs/screenshots/appearance-neighborhood.png" alt="moss Change scenery screenshot" width="600"></a><br><strong>Change scenery</strong> — Four original scenes, saved per browser.</td>
</tr>
</table>

<p><a href="docs/screenshots/mobile-neighborhood.png"><img src="docs/screenshots/mobile-neighborhood.png" alt="moss timeline on a phone" width="280"></a></p>

The same community fits a smaller screen. [Explore the live demo](https://noahisarider.github.io/moss/).

## Getting started

Requires Node.js 22 or newer.

```sh
git clone https://github.com/NoahIsARider/moss.git
cd moss
npm ci
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Put that random value in MOSS_SECRET; set your domain and base URL.
npm run dev
```

For deployment, run `npm run build` then `npm start`. Keep the `.data/` directory on a persistent volume and back it up. This starter uses a JSON store with serialized writes within one application process; run one web writer. It is intended for small communities, not multiple worker replicas. The optional standalone chat bridge is for trusted local deployments; it shares the file, uses separate write coordination, and does not authenticate its WebSocket handles. Use the authenticated web chat for public writing. A database-backed store and coordinated bridge writes are needed before scaling to multiple writers.

A new instance starts with **no users, posts, discussions, messages or repositories**. The application never imports sample fixtures, even if a legacy MOSS_DEMO variable remains in the environment. Existing records are preserved. The old opt-in seeding mode has been removed.

## Places

| Place | What works |
| --- | --- |
| Home | Original illustrated scenery, real recent activity and service links |
| Timeline | Authenticated image/text posts, following/local feeds, RSS/Atom aggregation |
| Code | Real Forgejo repositories with search, language filters and sorting |
| Commons | Accounts, discussion threads, channels and replies |
| Chat | Authenticated local messages and live SSE updates; optional Matrix reading |
| Account | Signed sessions, your threads and replies, persistent default avatar selection and image uploads |
| Appearance | Four original backgrounds, saved per browser |
| Avatars | Thirty-two generated hand-drawn portraits; stable fallback by handle |

Buttons are attached to actual supported behavior. Following, likes, reposts, bookmarks, post replies and notifications are backed by real account data. There are no invented engagement counts or fake people in the production template.

## Real data

Set FORGEJO_BASE_URL and FORGEJO_TOKEN to read repository data. FORGEJO_OWNER optionally restricts results to an owner. Failed or empty responses remain empty; they never substitute demo repositories. MOSS_FEEDS accepts comma-separated RSS or Atom URLs. Local posts and commons threads also appear in `/feed.xml`.

Accounts, short posts, threads, replies and chat use `.data/moss.json`. MOSS_DATA_DIR can select another persistent directory. Database corruption raises an error rather than silently replacing records. Default avatar choices are stored on the real user record. Never commit `.env`, `.data` or credentials.

Matrix credentials enable reading a room alongside local web chat. WebFinger, NodeInfo and RSS are discovery surfaces; this template does not claim ActivityPub compatibility.

## Appearance

The visual system follows the approved home, Code and social design proposals: warm ivory, forest green, readable self-hosted DM Sans, fine dividers and generous layouts. Four original cartoon backgrounds use thick ink contours and flat blue/green/yellow colors, with content distinct from the reference artwork.

Visit `/appearance` to choose Rooftop evenings, Around the corner, The long way home or One more stop. Set NEXT_PUBLIC_MOSS_BACKGROUND to `rooftop`, `plaza`, `riverside` or `nightmarket` before building for the instance default. Visitor choices stay in browser storage. Visit `/avatars` while signed in to save one of thirty-two portraits. Fonts and final images are all served locally.

## Skins

A skin is a wrapper class plus a palette. It is the whole mechanism: no
component asks which skin is on.

- `lib/skins.ts` indexes the skins (Everyday, June's neon room, and New York — after hours).
- `app/globals.css` holds the token override per skin, the surfaces that
  hard-code white, and the scene and portrait assets as CSS variables
  (`--avatar-sheet-0..3`), so `Avatar` resolves the right sheet without a prop.
- A route that changes the paper renders one scoped `<style>` for `html` and
  `body`, which applies on first paint with no client-side toggle.

The June skin switches the warm ivory palette for a neon one, swaps in twenty
four pride portraits and two new scenes, and is reachable at `/pride/` in the
showcase. The everyday skin stays the default; the home page carries one slim
strip linking to the preview, and the preview links back.

New York — after hours is available at `/new-york/` in the same Pages showcase.
It adds three original New York night scenes (pub, rooftop, and diner), twenty-four
portraits in three sprite sheets, amber accents, bottle-green surfaces and an
instant-photo paper edge on the welcome card. The artwork keeps the original
Moss ink contours and flat cartoon rendering. The homepage links to both skins.

Every showcase route is exported beneath each skin, including `/new-york/appearance/`
and `/new-york/avatars/`. `SkinPath` carries local navigation through the selected
room; production defaults to ordinary links. The shared `Scenery` provider supplies
the New York collection to the existing hero and background picker, saving its choice
under `moss-new-york-background` independently of the everyday scene preference.
No production content, store, or authentication is duplicated.

After building and serving the showcase, run `node scripts/verify-skins.mjs` to check
Pages links, scene/avatar persistence, skin navigation, and desktop/mobile layout.
This check uses locally installed Chrome and saves screenshots to `.shots/`.
See [New York asset notes](docs/design/new-york-assets.md) for generation references
and the six final asset paths.

The source art is sliced by `tools/build-pride-assets.py`: it finds each disc
in the artist's portrait sheets (ignoring the sparkles drawn outside them),
crops square, masks the circle at 4x and re-packs the sprites in the 4x2
geometry the avatar component expects.

## GitHub Pages showcase

`demo/` is an independent static Next.js app. It reuses presentation components, but has its own explicit example content and no imports from the production store, auth or integration config. The demo build never copies `.env`, `.data` or uploads. Example people, repositories and counts are clearly labeled. Posting/chat previews and preferences are browser-only; the public site does not pretend to provide a backend.

```sh
npm run build:demo
node scripts/serve-demo.mjs
# http://127.0.0.1:3300/moss/
```

The output is `demo/out/`. PAGES_BASE_PATH defaults to `/moss`; set it to your repository path (or an empty string for a root-domain site). The workflow in `.github/workflows/pages.yml` deploys the showcase on pushes to main. Enable GitHub Pages with the GitHub Actions source in repository settings. It does not deploy the server application.

## The plugin shelf

The shell is a microkernel. Its core serves accounts, pages and federation, and everything else is a plugin that declares what it owns.

```
lib/plugins/
├── contract.ts        # the shape a plugin must have
├── registry.ts        # register, validate, query — the core knows only this
├── shell.ts           # the shell's own links and routes
├── manifests/
│   ├── timeline.ts    # /timeline, /feed.xml, /post/[id]
│   ├── forge.ts       # /code
│   ├── chat.ts        # /chat and its API routes
│   └── commons.ts     # /community and the compose action
└── index.ts           # composition root: the only file that names a plugin
```

A manifest is data. It lists the routes it owns, the links it puts in the shelf, the script level of its page, and optionally a compose action. Registration validates that every link sits on a route the plugin actually owns, so a manifest cannot advertise a page that does not exist.

Nothing in the core names a plugin. The navigation, the sidebar service list, `/api/plugins` and the NodeInfo metadata all read the registry, which means:

- Adding a service: write one manifest, add one line to `lib/plugins/index.ts`. No edits to navigation, to the service list or to the plugin API.
- Removing one: delete the line. The shell keeps working, the nav loses the entry, `/api/plugins` reports the plugin as unknown rather than broken.
- Switching one off: `MOSS_PLUGINS=timeline,commons` removes the other entries from the shelf and reports `enabled: false` for them. A plugin never needs to know another plugin exists.

```
Style: microkernel — a fixed core with an open shelf of plugins.
Drivers: services come and go per instance, while the shell, account and federation must not.
Given up: cross-plugin composition (a plugin cannot render inside another) and per-plugin data isolation, since all plugins share one store.
### Example plugin · Postcard Press

Postcard Press offers rotating writing prompts. Write a short note and download
it as Markdown. Drafts live in the page and require no account or persistence.

```sh
MOSS_PLUGINS=timeline,forge,chat,commons,postcard-press npm run dev
```

Open `/postcard-press`. For a development example, start with the
[manifest](lib/plugins/manifests/postcard-press.ts), then follow the
[route](app/postcard-press/page.tsx) to its client-side editor. The manifest
adds the shelf link and API entry. The route checks whether it is enabled,
and the editor handles prompts and downloads without a server action.

Boundaries: only lib/plugins/index.ts names a plugin; the core imports the contract and the registry, never a manifest.
Re-evaluate if: plugins need separate data stores or independent deployment.
```

## Validation

```sh
npm test
npm run typecheck
npm run build
npm run build:demo
```

Store tests cover empty-start isolation, serialized updates, preservation of existing records and corrupt-data handling. Browser checks cover real signup/sign-in, posts, discussions/replies, chat, avatar persistence, scenery, repository controls and mobile overflow. Browser test records belong in an isolated MOSS_DATA_DIR, never the public demo.

The application and deployment files are ISC licensed. DM Sans is self-hosted; retain font license notices when redistributing. Generated illustrations and portrait assets ship with the template and can be replaced.

### Optional SQLite store

Set `MOSS_STORE_BACKEND=sqlite` for both the web app and chat bridge to
store data in `moss.sqlite` under `MOSS_DATA_DIR`. SQLite requires Node
22.16 or newer. The database keeps the existing community document shape
and coordinates mutations between processes using SQLite transactions.

For an existing site, stop the web app and bridge, then run these
commands with the matching data directory before enabling the setting.

```sh
node server/store-tool.mjs import .data/moss.json .data/moss.sqlite
node server/store-tool.mjs check .data/moss.sqlite
```

Import keeps the source JSON and refuses to replace an initialized SQLite
store. To return to JSON with changes made after migration, stop both
services and export a new file before switching the backend.

```sh
node server/store-tool.mjs export .data/moss.sqlite .data/moss-rollback.json
```

Keep the prior JSON as a backup and put the export at `.data/moss.json`
before restarting. Export refuses to overwrite existing files.
