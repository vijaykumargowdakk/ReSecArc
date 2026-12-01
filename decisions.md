# Decisions Log

## 2026-10-25 — Project management infrastructure established
**Decision:** Set up CLAUDE.md, PROJECT_STATUS.md, decisions.md, FILEMAP.md auto-generation, and self-review hooks as standard project infrastructure.
**Why:** Proven methodology for maintaining session continuity, decision traceability, and code quality across Claude Code sessions. Every decision gets logged with rationale so future sessions (and the human) understand why things are the way they are.
**User input:** User requested this setup be applied to the project.

## 2026-10-25 — Product name: ConduitOT
**Decision:** The tool is called ConduitOT.
**Why:** Refers to IEC 62443 zones and conduits, which the tool models. No existing GitHub repository uses the name.
**User input:** Owner picked ConduitOT from a shortlist.

## 2026-10-25 — Repository re-initialised before first publish
**Decision:** Started the git history fresh. Planning material stays outside the repository.
**Why:** Nothing had been pushed, and the owner wanted a clean history for the public repository.
**User input:** Owner asked for a clean history and file map.

## 2026-10-25 — Stack: Vite + React + TypeScript, React Flow, Zustand, zod
**Decision:** ConduitOT is a fully client-side static web app. React Flow (@xyflow/react) provides the canvas, Zustand holds the project model, zod validates project files on load, and Vitest runs unit tests.
**Why:** No backend means the demo is reproducible and hostable on GitHub Pages. React Flow is a mature MIT-licensed node editor.
**User input:** Owner asked for a working prototype and public demo.

## 2026-10-25 — Assets are original or permissively licensed
**Decision:** OT device icons are original inline SVGs. Generic UI icons come from Lucide (ISC). There are no vendor logos, and the demo project is fictional.
**Why:** Avoids licensing and trademark issues in a public repository.
**User input:** Owner asked where components and assets would come from.

## 2026-10-25 — Docs describe the product only
**Decision:** README and docs cover features, usage, data model and the demo, and nothing else.
**Why:** Owner preference.
**User input:** Owner chose "plain product docs".

## 2026-10-25 — Removing a zone or device also removes rules that reference it
**Decision:** Deleting a zone or device drops every firewall rule whose source or destination points at it. The editor asks for confirmation first.
**Why:** Silently changing those endpoints to "any" would widen what a rule permits.
**User input:** None. This is a design choice made while building the rule editor.

## 2026-10-25 — Purdue lanes rendered as locked background nodes
**Decision:** Each lane is a non-interactive React Flow node with zIndex -1. A device's Purdue level is derived from the lane its centre sits in.
**Why:** React Flow's viewport portal draws above the nodes. Locked nodes pan and zoom with the canvas and stay underneath everything else.
**User input:** None.

## 2026-10-25 — Analysis features left out of this build
**Decision:** This build covers the editor, zones, flows, firewall rules, save/load, docs and CI. No analysis features have been built.
**Why:** The owner will decide the scope of any further features separately.
**User input:** Owner asked to proceed with the buildable parts.

## 2026-10-25 — Proprietary licence: all rights reserved
**Decision:** Replaced the MIT licence with an all-rights-reserved notice. Any use, copying, modification, rebuild or distribution needs written permission from the owner. `package.json` declares `UNLICENSED`.
**Why:** The owner wants complete ownership, with others asking permission first.
**User input:** Owner asked for a licence that gives them full ownership and requires permission for any use.

## 2026-10-25 — GitHub Pages deploy is manual
**Decision:** The Pages workflow runs only via workflow_dispatch.
**Why:** It fails until Pages is enabled in the repository settings, and the owner decides when a public demo goes live.
**User input:** None.

## 2026-10-25 — Review hook limited to edited files
**Decision:** The Stop review hook now reviews only the files in `.claude/.pending-review`. It never blocks because a conversation or plan looks unfinished, and it exits immediately when `stop_hook_active` is true.
**Why:** It had blocked a turn nine times in a row by judging plan completeness, which is outside its purpose.
**User input:** Owner asked for the best fix.

## 2026-10-25 — v0.2 roadmap (M6–M13)
**Decision:** Add device variants, a silhouette icon set, editing power and autosave, sites/areas/search, a protocol registry with more protocols, templates, an inventory view with import/export, and accessibility/themes, as milestones M6–M13.
**Why:** Make the editor useful for large and varied plants.
**User input:** Owner approved the plan, chose two-tone device silhouettes for icons, and selected all improvement areas.

## 2026-10-25 — Schema v2 with automatic migration
**Decision:** Project files move to `schemaVersion: 2`. Devices gain `variant`, `asset`, `siteId` and `areaId`; projects gain `sites` and `areas`; flows become `{ protocol, port, settings }` validated against a protocol registry. v1 files are upgraded on open by `src/model/migrate.ts`.
**Why:** Bundling every format change into one version bump means one migration. The registry lets new protocols be added as data instead of code branches.
**User input:** None beyond the approved plan.

## 2026-10-25 — Two-tone silhouette icon set
**Decision:** Replaced the line icons with original two-tone device silhouettes (`src/ui/icons/`): a base icon per type and a specific icon for every variant, about 70 in all. Nodes show the icon with no tile, plus a lettered criticality badge. The palette expands each type into its variants. `?gallery` shows every icon for review.
**Why:** Recognisable hardware shapes are faster to read than abstract glyphs. Drawing them in-house avoids licensing and trademark issues.
**User input:** Owner chose "Device silhouettes".

## 2026-10-25 — Undo history, multi-select and per-browser autosave
**Decision:** Undo/redo is a pure snapshot history (`src/store/history.ts`, 100 steps). Rapid edits to the same field coalesce into one step within 600ms, and multi-deletes go through React Flow's `onDelete` so they are a single step. Selection is now `{ devices, links, flows }` and is owned by the store; the canvas mirrors it. Autosave writes to `localStorage` one second after the last edit and only starts after a pending snapshot has been restored or discarded, so it never overwrites unsaved work the user hasn't seen.
**Why:** Large diagrams need safe experimentation and bulk editing. Autosave guards against lost work without needing an account or server.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — Twelve protocols in the registry, chosen per new flow
**Decision:** Added EtherNet/IP, PROFINET, OPC UA, IEC 60870-5-104, IEC 61850 MMS and GOOSE, BACnet, S7, MQTT and a free-form custom protocol alongside Modbus and DNP3. Each has its own roles, settings, default ports (some follow a setting such as TLS), colour and dash pattern. A toolbar picker sets the protocol for newly drawn flows, and a canvas legend lists the protocols in use.
**Why:** Real plants mix protocols. Dash patterns plus a legend keep flows distinguishable without relying on colour.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — Sites, areas, search and filters
**Decision:** Each site gets its own tab and Purdue lanes; links or flows to another site appear as clickable stubs. Areas are dashed frames that own the devices whose centre falls inside them, move their members along, and can collapse into one node with member edges merged onto it. Ctrl+K or "/" searches every site by name, kind, IP, vendor, model or notes. Zone/type/level/protocol filters dim non-matching items instead of hiding them. The site-to-canvas mapping is a pure, tested function (`src/ui/canvas/view.ts`).
**Why:** Real estates span several sites and hundreds of devices. Dimming keeps context and layout readable; collapsing hides detail without losing connectivity.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — Template gallery and reusable blocks
**Decision:** "New" now opens a gallery: a blank canvas or one of five fictional templates (water treatment, substation, manufacturing line, office building, multi-site pipeline). Together the templates use every protocol, sites and areas. The separate Demo button is gone. Multi-device selections can be saved as named blocks (per browser) and inserted from the palette. Added protection relay (IED), merging unit and circuit breaker variants for the substation template.
**Why:** Starting from a realistic reference architecture is faster than a blank page, and blocks make repeated cells quick to build.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — Inventory view, CSV import/export and diagram/document export
**Decision:** Added a Diagram/Inventory switch. The inventory has sortable, inline-editable device, flow and firewall-rule tables; edits go through the same undoable operations. Devices import from CSV (types and kinds by id or label, zones and sites by name) with a preview that lists each rejected row and its reason. The Export menu downloads the diagram as SVG/PNG (html-to-image, pinned to 1.11.11 as React Flow recommends), prints it to PDF through a print stylesheet, and writes a Markdown architecture record and CSV tables.
**Why:** Most plants already keep an asset list in a spreadsheet. Importing it, and exporting documentation, makes the tool fit existing workflows.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — Accessibility, themes and narrow layout
**Decision:** Every colour is a CSS token with light, dark (also used automatically when the system prefers it) and high-contrast values. The choice is stored per browser. Arrow-key moves are committed as single undo steps; devices have accessible names; a live region announces adds, deletes, undo and redo; `?` lists all shortcuts; reduced motion disables animations. Below 900px wide the palette and properties panel become slide-over drawers. Lighthouse accessibility scores 100 in the light and dark themes.
**Why:** Operators and engineers use the tool in many environments, including control rooms and on laptops; it must work with keyboards and screen readers.
**User input:** Approved in the v0.2 plan.

## 2026-10-25 — CSV exports escape spreadsheet formulas
**Decision:** All CSV exports escape cells that begin with = + - @ tab or carriage return. Import removes the escape again, so round-trips are exact.
**Why:** An automated security review flagged formula injection: a device name from a shared project file could otherwise run as a formula when the CSV is opened in a spreadsheet.
**User input:** None (security fix).

## 2026-10-25 — Hosted on Vercel by the owner
**Decision:** The app is deployed on Vercel. The owner manages it; deployment and hosting settings are left alone. The GitHub Pages workflow stays manual and unused.
**Why:** The owner chose Vercel and asked that nothing be changed for it.
**User input:** "I have deployed it on vercel so don't worry or do anything regarding it."

## 2026-10-25 — v0.3 roadmap (M14–M17)
**Decision:** Add canvas notes and auto-layout, IP/VLAN planning, named revisions with a change diff, and share-by-link with CSV import of flows and firewall rules, as milestones M14–M17. Schema v3 adds `notes`, `networks` and `revisions` in one version bump. The security analysis items from the original scope stay out.
**Why:** These make the tool more useful for documenting and maintaining real estates without adding analysis features.
**User input:** Owner selected all four proposed feature groups.

## 2026-10-25 — Schema v3, canvas notes and tidy layout
**Decision:** Project files move to `schemaVersion: 3`, adding `notes`, `networks` and `revisions` (v1 and v2 files are upgraded on open). A revision stores a `design`: every top-level field except `schemaVersion` and `revisions`, so revisions cannot nest. A file whose format is newer than the app gets one clear error instead of a list of schema errors. Notes are free text on a site's canvas, edited in place or in the properties panel. "Tidy layout" (canvas bar) lays out the open site with barycentre sweeps: devices keep their Purdue level, site and area; areas widen to fit their longest row and are pushed apart if they then overlap; the whole layout is one undo step.
**Why:** One format bump for all v0.3 data means one migration. Keeping levels and areas fixed makes the layout safe to apply to a hand-arranged diagram. The button moved from the toolbar to the canvas bar because the toolbar was out of room at 1440px.
**User input:** Approved in the v0.3 scope.

## 2026-10-25 — IP and VLAN planning as warnings, not validation errors
**Decision:** Networks are free-text CIDR strings. Address problems are computed by `src/model/ipam.ts` and shown as warnings in the network list, the device panel and the inventory's IP plan tab. They never block saving or opening. A device may list several addresses (one per interface). Duplicates are scoped per site, except inside a network that spans every site such as a WAN. "Not in any network" is only reported once a site has networks planned, so projects without an IP plan see no noise. All five templates now carry a fictional IP plan with no warnings, and the templates are stored as v3. Also fixed an older CSS bug that stacked the headers of the Flows and Firewall rules tables.
**Why:** People type addresses and subnets incrementally. Hard validation would reject autosaves and half-typed edits. Per-site scoping matches reused private ranges across sites.
**User input:** Approved in the v0.3 scope.

## 2026-10-25 — Revisions stored in the project file, compared by id
**Decision:** A revision is a deep copy of the design saved in `revisions` inside the project file, so it travels with the file. The change list (`src/model/revisions.ts`) matches items by id and resolves zone, site and area names within each design, so renaming a zone is one change rather than one per device. Firewall rule edits appear as rule changes, and position-only changes are flagged so the panel can hide them (hidden by default). The comparison state lives in its own small store, outside undo history; deleting the compared revision ends the comparison. Restoring a revision replaces the design but keeps the revision list, and is undoable. Status tags use a new `--on-status` text token, so they keep their contrast in the dark theme.
**Why:** Change records need to survive sharing the file. Id matching is exact, because saving a revision copies the design with its ids.
**User input:** Approved in the v0.3 scope.

## 2026-10-25 — Share links carry the design in the URL fragment
**Decision:** "Share as a link…" (Export menu) compresses the project with the browser's built-in `CompressionStream('deflate-raw')` into `#share=v1.<base64url>`. Opening such a link shows a banner. The design replaces the current one only when the user chooses "Open it", with a confirmation if they have made edits. The fragment is then removed from the address bar. Decoding is capped at 8 MB and the result goes through the same validation as an opened file. Revisions are left out unless the sender ticks the option. The dialog says plainly that anyone with the link can read the whole design.
**Why:** The app is a static site with no server or accounts. The fragment is never sent in HTTP requests, so the design does not reach the hosting provider. The built-in compression avoids a dependency, and a template fits in about 3,000 characters.
**User input:** Approved in the v0.3 scope ("Share by link").

## 2026-10-25 — CSV import of flows and firewall rules
**Decision:** Flows and rules import from the same columns their exports write. Devices are matched by name; ambiguous names are rejected with a clear reason instead of guessing. Flow settings start from the protocol defaults, and an empty port takes the protocol's default port. Flows that already exist are rejected. Rule import replaces the named firewalls' rules by default (rules are an ordered list, so re-importing an edited export should not append duplicates), with an option to append instead.
**Why:** Rule tables and flow lists are often maintained in spreadsheets. Exact round-trips make that workflow safe.
**User input:** Approved in the v0.3 scope.

## 2026-10-25 — Detailed README with Mermaid diagrams and screenshots
**Decision:** The README is now a full guide with a table of contents. It covers why the tool exists, the core ideas, a feature guide, workflows, architecture, the code map, the data model, and how edits, rendering, validation, autosave, revisions, IP planning, share links, CSV and tidy layout work. It closes with catalogs, accessibility, privacy, the technology stack, the development guide, tests, history and limitations. It has 31 Mermaid diagrams (flowcharts, sequence, state, ER, class, mindmap, pie, gitGraph and timeline), all rendered with Mermaid 11 in the default and dark themes. Diagrams wider than GitHub's content column were redrawn or split. Real screenshots of the fictional templates are in `docs/images/`. Package version set to 0.3.0.
**Why:** The owner asked for a very detailed README with pictorial diagrams that render on GitHub.
**User input:** "make a super detailed read me file with actual visual pictorical diagrams… using mermaid… which render properly in github".

## 2026-10-25 — Off-site stubs placed clear of devices
**Decision:** Stubs for devices on other sites are drawn in a column to the right of everything on the open site, level with their local device and spaced so they never stack. Framing a site now includes stubs and notes. The water-treatment demo note moved to free space in the L4 lane.
**Why:** The README screenshots showed stubs drawn on top of devices on the pipeline template's compressor station tab, because each stub sat a fixed distance to the right of its device.
**User input:** None (found while preparing the README).

## 2026-10-25 — Bounded coordinates and loops
**Decision:** Positions and sizes in project files must lie within ±1,000,000, and each stub-placement and area-shifting loop has an explicit cap on its iterations.
**Why:** An automated security review found that a crafted file or share link with a huge coordinate (e.g. 1e300) could make `y += 48` leave `y` unchanged, freezing the tab. Bounding the inputs keeps the arithmetic exact; capping the loops guarantees they end regardless.
**User input:** None (security fix).

## 2026-10-25 — v0.4 roadmap (M18–M26)
**Decision:** v0.4 adds browser tests with accessibility checks and speed work first (M18), then schema v4 (M19), ports/bend points/layers/locking (M20), custom fields and tags (M21), command palette/tour/history panel (M22), outline view and keyboard connections (M23), touch/text size/Hindi (M24), full report/draw.io/merge (M25) and offline support (M26). Security analysis items from the original scope stay out.
**Why:** Make the tool easier, more accessible and more capable; protect the larger changes with end-to-end tests before making them.
**User input:** Owner selected every proposed item and approved the plan.

## 2026-10-25 — Browser tests, accessibility gate and startup bundle budget (M18)
**Decision:** Playwright tests run against the production build (`vite preview`) in a separate CI job. They cover the main flows, axe WCAG 2.1 A/AA scans of every main view and dialog in all three themes (any violation fails), and a benchmark with 1,000 generated devices. The Inventory, dialogs, CSV and Markdown writers, image export and four of the five templates now load on demand. The startup bundle went from 617 kB to 546 kB (169 kB gzipped), and `scripts/check-bundle.mjs` fails CI above 575 kB. The 350 kB target in the plan was dropped: React, React DOM, React Flow with its d3 helpers, and zod alone come to about 380 kB, so 350 kB would mean replacing core libraries. Sites with more than 300 nodes draw only the visible part, and export temporarily draws everything so files stay complete. Site framing now uses bounds computed from known node sizes, because unmeasured (undrawn) nodes would be ignored by `fitView`. The minimum zoom is now 5% so large sites fit on screen. The address report and conduit list are computed once per change and shared.
**Other fixes found by the new tests:** buttons in information banners had too little contrast in the dark theme. Replacing an unedited design (New, Open, shared link) no longer asks for confirmation; only edited work does.
**Why:** Later v0.4 milestones change the file format and the canvas heavily, so they need an automated safety net first.
**User input:** Approved in the v0.4 plan.

## 2026-10-25 — Schema v4
**Decision:** Format 4 adds the following:
- on links: `sourcePort`, `targetPort`, `vlans` and `networkId`;
- on links and flows: `waypoints`;
- on devices, notes and areas: `locked`;
- on devices: `tags` and `fields`;
- on the project: `fieldDefs`.

The v3 → v4 step also upgrades the designs stored in revisions, so old revisions stay comparable. The diff reports port, VLAN, network, tag and custom-field changes; a change to bend points alone is shown as "re-routed" and hidden with moves. A select value that is no longer an option is kept rather than rejected. Copy and paste copies tags, fields and VLANs, and shifts bend points with the paste. The substation and manufacturing templates now carry fictional interface names, VLANs and link networks.
**Why:** One format bump for every v0.4 data change means one migration.
**User input:** Approved in the v0.4 plan.

## 2026-10-25 — Ports, bend points, layers and locking (M20)
**Decision:** Links are edited for ports, VLANs (lists and ranges, validated as typed) and network in the properties panel and a new Links inventory tab, with CSV export and import. Port names are drawn near each end. `linkIssues` warns when an end device with addresses has none in the link's network, or when the link's VLANs leave out the network's VLAN. Devices without addresses are not flagged.

Bend points are added by double-clicking an edge; handles appear on the selected edge, a drag is one undo step, and double-clicking a handle removes it. A bent flow no longer runs offset from its link. Tidy clears bend points on the site it arranges.

The View menu toggles links, flows, flow labels, port names, notes and area frames. It is stored as a browser preference in `src/store/prefs.ts`, not in the file, and collapsed areas stay visible because they stand in for their devices. Locked devices, notes and areas are not draggable, show a lock badge, and are kept in place by Tidy, align and distribute.

Also fixed:
- loading a project now re-frames the canvas even when the first site keeps the same id;
- the legend text can no longer be selected by double-clicking;
- the autosave status was shortened to "Saved 10:52", so the toolbar fits at 1440 px.
**Why:** Interface-level detail and readable busy diagrams were the main usability gaps for larger plants.
**User input:** Approved in the v0.4 plan.

## 2026-10-25 — Custom fields and tags (M21)
**Decision:** Custom fields are defined once per project (text, date or choice list) under Custom fields in the project panel, and edited on each device, for a whole selection, or as inventory columns. Tags are free labels: trimmed, de-duplicated without regard to case (the first spelling is kept), and capped at 50 per device. They can be added and removed in bulk, filtered by (a device matches any selected tag) and searched, together with field values.

Device CSV gains a `tags` column (separated by `;`) and a `field:<name>` column per field. Import rejects unknown field columns and invalid dates rather than guessing. The Markdown record shows tags and a custom-field table per site. Deleting a field asks first and removes its values.

Also fixed:
- "Add zone", "Add network" and "Add custom field" now have full accessible names;
- date inputs share the standard input style.
**Why:** Every site tracks different asset attributes; fixed columns cannot cover them.
**User input:** Approved in the v0.4 plan.

## 2026-10-25 — Translation dropped from M24
**Decision:** M24 covers only touch and tablet support and the text size setting. There will be no second language, no i18n dictionaries, no `t()` hook and no language setting; the interface stays in English. This replaces the "Hindi" part of the v0.4 roadmap entry above.
**Why:** Owner's decision.
**User input:** "For M24, leave out translation entirely — no Hindi, no i18n dictionaries, no t() hook, no language setting. Keep only touch/tablet support and the text size setting."

## 2026-10-25 — Command palette, edit history and first-run tour (M22)
**Decision:**
- **Command palette:** opened with Ctrl + Shift + P, or Alt + P because some browsers reserve the first. It searches a registry (`src/ui/commands.ts`) covering file, export, edit, view, layer, theme, connection, protocol, site and help actions. Each command reads the current state when it runs. Toolbar, palette and commands share one set of actions (`src/ui/actions.ts`).
- **Edit history:** a toolbar menu lists the last 40 undo steps. Their names come from running `diffDesigns` on neighbouring snapshots (`describeChange`), computed only while the menu is open. Jumping to a step is one store update.
- **Tour:** six steps, each pointing at an element. It opens on a first visit on screens at least 900 px wide, is remembered per browser, and can be replayed from Help or the palette.
- **Smaller additions:**
  - an empty site shows what to do next;
  - Ctrl + S saves the project file;
  - clicking a device in the palette now places it in the first free spot of its lane instead of on top of other devices (found by the new browser test).
- **Bundle:** the panels for multi-selection, areas, notes, comparison, firewall rules, revisions and custom fields now load on demand. This brought the startup bundle from 569 kB to 547 kB before this milestone's additions; it is 553 kB after them.
- **Contrast fixes:** the search dialog's "Esc" hint and the command group labels.
**Why:** Faster access to every action, safer experimentation, and a guided start for new users.
**User input:** Approved in the v0.4 plan. The owner asked to stop after M22 and start M23 in a new session.

## 2026-10-25 — Security analysis added to the roadmap as M24–M25, right after M23
**Decision:** Security analysis is now in scope. It reverses "Analysis features left out of this build" and the line in the v0.4 roadmap entry that kept the original scope's security analysis items out.
- **M24, security checks and company policies:**
  - schema v5 with `policies` and `disabledChecks`;
  - built-in checks that cite IEC 62443 clauses, e.g. a direct IT-to-OT link with no boundary device is an "IEC 62443 communication violation";
  - user-defined rules that report "Company policy violation".
- **M25, attack paths:**
  - possible attack paths from entry points to critical OT devices, honouring firewall rules;
  - each step labelled with MITRE ATT&CK for ICS tactics and techniques, generated from MITRE's published data;
  - an export in MITRE's Attack Flow format (STIX 2.1 extension).
- **Order:** both come straight after M23. The milestones after them are renumbered: touch and text size is now M26, report/draw.io/merge M27 (it gains the security sections), offline M28. Where earlier entries say "M24", meaning translation or touch, that milestone is now M26.
- **Wording rules:**
  - findings say "violates" or "relates to IEC 62443", never "compliant";
  - clauses are cited by number only, because the standard is paid;
  - ATT&CK IDs are never typed by hand.
- **Plan:** the full plan is in `docs/roadmap/security-analysis.md`. Nothing is built yet.

**Why:** A collaborator's feedback. Their example was a line drawn from Office workstation (L4) straight to Pump station RTU (L1) on the water-treatment demo: the tool should warn that this breaks IEC 62443. They also said that the people who will accept or reject the product expect MITRE ATT&CK attack flows to be used by name. Finding attack paths is graph reachability either way; the ATT&CK labels and the Attack Flow export make that visible.

**User input:**
- The collaborator, in paraphrase:
  - add OT architecture security checks with IEC 62443 and MITRE ATT&CK for ICS;
  - "company policy" was only an example, and the warning should name the IEC 62443 standard;
  - MITRE is for identifying possible attack paths.
- The owner chose:
  - checks and attack paths together, with the Attack Flow export;
  - company policy rules as well;
  - this work goes after M23 and ahead of the rest of v0.4.

  The owner asked for the plan to be recorded in detail now and built later.

## 2026-10-25 — Outline view and keyboard connections (M23)
**Decision:**
- **Outline view:** a third view beside Diagram and Inventory, loaded on demand. The tree runs site → Purdue level → device → the device's links and flows (peer, ports, VLANs, protocol, port). Areas and notes are grouped under their site; zones are listed last. Empty levels are left out. It follows the WAI-ARIA tree pattern with one Tab stop; the row is the treeitem and owns its child group through `aria-owns`, because nesting the group inside the treeitem made every parent's name include all of its children (axe flagged it).
- **Keys in the outline:** Up/Down, Right (open, then first child), Left (close, then parent), Home/End, a letter or digit jumps to the next match. Enter shows the item in the properties panel and moves focus to its first field; Space selects without moving focus. Enter on a group (level, Areas, Notes, Zones) opens or closes it; on a site or zone it shows the project panel, where those are edited. On a device, L and F open the existing device picker and Delete uses the properties panel's confirmation (now one shared helper). L and F therefore do not type-ahead while a device is focused; the help text says so.
- **Filter in the outline:** filtered-out devices, links and flows are **left out**, with a line saying how many devices are shown, rather than listed as "(filtered out)". A tree is read item by item, so dimmed entries would only add noise; the filter bar is shown above the outline so the filter is visible and easy to clear.
- **Keyboard connections on the canvas:** L or F on the focused device (or the single selected device while focus is on the canvas) starts a pending connection stored as `pendingConnect`. Arrow keys move a target highlight to the nearest drawn device in that direction (`nearestInDirection`: devices within 45° of the direction win, then distance along it plus twice the sideways offset). Enter connects with `addLink` / `addFlow` + `defaultFlow` and the toolbar's protocol; Esc, a click, or changing site cancels. Each step is announced. The source gets a dashed outline and a "From" badge, the target a solid outline and a "To" badge, so it does not rely on colour. When nothing is pending, arrow keys still move the selection.
- **Command palette and help:** "Show the outline", "Link the selected device to another" (L) and "Add a flow from the selected device" (F) are commands; the help dialog lists the new keys.
- **Also fixed:** the device picker (properties panel, right-click menu, outline) marked its buttons as listbox options inside list items, which axe reported once the picker was scanned; it is now a labelled list of buttons.
- **Bundle:** 557 kB at startup (budget 575 kB); the outline is a separate chunk.
**Why:** Screen-reader and keyboard-only users could already edit everything, but had no overview of the design and had to connect devices through a filtered list. The outline gives them a structured reading order; keyboard connections make the canvas usable without a mouse.
**User input:** Approved in the v0.4 plan. The owner asked to decide and log how the outline treats the filter, and to stop after M23.

## 2026-10-28 — Branches are pushed and merged through pull requests from now on
**Decision:** Every milestone branch is pushed to GitHub and merged into `main` through a pull request with a merge commit, once CI passes. A branch is not merged locally and is not deleted before its PR is merged.
**Why:** The owner saw no branches on GitHub. Checking the history showed that all 25 branches up to M23 were merged into `main` on the dev machine. Only `main` was pushed, and each branch was then deleted locally, so no branch or PR ever reached GitHub. That broke the project rule that `main` changes only through merged PRs. The history itself is intact (each merge commit names its branch), and CI passed on `main`. Opening PRs from the dev machine was also blocked: its clock was behind (Windows Time service stopped). GitHub's API certificate was not yet valid by local time, so `gh` failed with a TLS error, while `git push`, which checks certificates differently, still worked.
**User input:** The owner asked why no milestone branches appear on GitHub and asked for the git state to be checked before M24 starts.

## 2026-10-28 — M24 model: schema v5 and the check engine
**Decision:**
- Schema v5 adds `policies` (company policy rules) and `disabledChecks` to the design, so revisions, share links and the change diff carry them. v4 files and revisions migrate with both empty. Unknown ids in `disabledChecks` are kept, because a newer version may add checks.
- A policy rule forbids direct links and flows between two selectors (any, levels, zone, device type, tag; tags compare without case). **Links match either way round**, because a link has no direction. Flows respect the direction unless "both ways" is set. A protocol filter applies to flows only, so a rule with protocols never matches links.
- **Boundary device = any firewall.** The data diode is a firewall variant in `catalog.ts`; no gateway variant is one-way, unlike what the plan assumed.
- **Protocol security** (`isSecured`), checked against each registry entry's fields: Modbus `variant = tls`; DNP3 Secure Authentication or TLS; EtherNet/IP CIP Security; PROFINET Security; OPC UA security mode other than none; IEC 104 and MMS `tls` (the plan said IEC 104 `authenticated`, but that field does not exist); GOOSE `authenticated`; BACnet/SC; MQTT TLS; custom `encrypted`; S7 never.
- **One finding per link:** `zone-boundary-unprotected` skips links that `it-ot-direct` or `sis-not-separated` already report.
- **Less noise from `zone-boundary-unprotected`:** a link counts as a zone crossing only when both ends are network devices (switch or router) or both are end devices. Run over the five templates, the plan's version raised 13 high findings for end devices plugged into a switch drawn in the neighbouring zone (Line switch ↔ Cell A PLC, Station bus switch ↔ relays). Zones are drawn around devices, so the real conduit there is the switch. The narrower rule keeps the water demo's real gap (Operations switch ↔ Control switch with no firewall).
- **Safety separation:** a SIS may share its zone with switches, routers, firewalls, sensors, actuators and other safety systems; any other device type in its zone is reported.
- The clause numbers (62443-3-2 ZCR 3.1, 3.2, 3.3; 62443-3-3 SR 1.13, 2.6, 3.1, 4.1, 5.1, 5.2) were confirmed against the ISA 62443-3-2 table of contents and public summaries of 62443-3-3. Only numbers and our own descriptions are used.
- `firewallVerdict` follows the inspector's wording: top to bottom, the first match applies, otherwise the default action. An `any` protocol or `null` port in a query matches every rule.
**Why:** The plan in `docs/roadmap/security-analysis.md`, adjusted where the code or the template results disagreed with it, as the plan asked.
**User input:** The owner asked to start M24.

## 2026-10-28 — M24 interface: Security panel, canvas marks and toolbar
**Decision:**
- **Security panel** (lazy) replaces the project panel while it is open and nothing is selected, like the Changes panel. It takes precedence over a running comparison. It has two tabs, Findings and Rules, following the WAI-ARIA tabs pattern with arrow keys. The plan's "paths" tab is left for M25. Choosing a finding selects its links, flows and devices and frames those devices on the first device's site; the store's `focus` now holds a list of device ids for this.
- **Findings tab** groups by headline (communication violation, configuration issue, each company policy), most severe first inside each group, and shows the reference and a suggested fix.
- **Rules tab:** on/off switches for the built-in checks with their rationale and clause numbers, plus company policies with an editor for each one (selectors, severity, both ways, links/flows, protocols). "Add example: no direct IT → OT" appears while there are no policies. Every change is an ordinary undoable edit.
- **Canvas:** a new "Security findings" layer, on by default. Links and flows in a high-severity finding are red and thicker. Devices get a badge with their finding count, coloured by worst severity, and their accessible name gets "N security findings", so the mark does not rely on colour.
- **Inspectors** of devices, links and flows list the findings that concern them. The Markdown architecture record has a "Security findings" section with company policies and switched-off checks.
- **Toolbar:** a Security button with a finding count. Below 1600 px its word, and Find's, are hidden visually but kept in the accessible name. The brand name now ends in an ellipsis instead of overlapping the buttons. The toolbar is still over-full at 1440 px and below; that is recorded as a known issue rather than reworked in M24.
- **Commands:** "Show security findings" and "Add a company policy rule".
- Startup bundle: 571 kB of the 575 kB budget. The panel is a separate chunk; the checks run at startup because the badges need them.
**Why:** The plan in `docs/roadmap/security-analysis.md`. axe found the policy selector dropdowns unlabelled and the Security button's name not matching its visible text; both were fixed before commit.
**User input:** The owner asked to start M24.

## 2026-10-28 — M24 merged; M25 in a new session
**Decision:** PR #1 (M24) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/security-checks` branch stays on GitHub. M25 starts in a separate session, from `docs/roadmap/security-analysis.md`.
**Why:** This is the first milestone merged through a pull request, under the branch-and-PR workflow adopted on the same day.
**User input:** The owner approved the merge and said they will start M25 in another session.

## 2026-10-28 — M25 data: ATT&CK for ICS v20.0, generated; T0855 replaced by T1692.001
**Decision:**
- `scripts/attack-ics.mjs` downloads `ics-attack/ics-attack.json` from mitre/cti at the pinned tag **`ATT&CK-v20.0`** (the newest release on 2026-10-28) and writes `src/model/attack/icsTechniques.ts`: all 12 tactics in matrix order and the 10 techniques we use, with IDs, names, tactics and URLs. It fails if a technique is missing, revoked or deprecated, or is not under the tactic we show it in. Nothing in the table is typed by hand.
- **T0855 Unauthorized Command Message is revoked in this release**, replaced by **T1692.001 Command Message** (Evasion, Impair Process Control). The plan's candidate mapping is updated to it. T0886 Remote Services sits under both Initial Access and Lateral Movement, which settles the disagreement the plan noted; we show it under Lateral Movement.
- Left out for now: T0836 Modify Parameter and the optional hop notes (T0842 Network Sniffing, T0830 Adversary-in-the-Middle). Each label we show has one clear rule; fewer guesses, fewer arguable labels.
**Why:** The plan asked for generated data, a pinned release and a check against revoked IDs. The check caught T0855 on its first run.
**User input:** The owner asked to start the next milestone (M25) on a new branch and keep it updated in git.

## 2026-10-28 — M25 path finding: where it differs from the plan
**Decision:**
- **Firewalls:** a firewall passes traffic from A to B when, reading rules top to bottom, an allow rule matches before a deny of everything, and no earlier deny already covers that allow's protocol and port; otherwise the default action applies. The plan's "first match is an allow" would let a narrow deny (say, Modbus) hide a later HTTPS allow.
- **Flows** give reach unless a firewall on the link route between their ends denies that protocol and port; a flow with no link route at all (a design drawn with flows only) still counts.
- **Default entries** leave out hosts below L3.5 that offer a remote service. In the water demo SCADA and the engineering workstation offer RDP; treating them as entry points would claim they can be reached from outside, when the design only allows it through the jump host. The path through the jump host is shown instead. Hosts at L3.5 or above with a remote service are entries, as are internet, wireless access point and jump host devices and every L4–L5 host.
- **Default targets** leave out L0 sensors and actuators: they are reached through their controller, which is already a target, and listing them doubled the paths. SIS, PLC, RTU and other high-criticality L1–L2 devices are targets.
- **Last hop:** among the hosts one hop before the target, one with a flow into the target is preferred, then an engineering workstation (for controllers), so the step carries Command Message or Program Download rather than a generic label. Earlier hops keep the search's first choice.
- **Search cost:** hosts that firewall rules treat alike (same segment and zone, not named in a rule) share a class, so crossing a firewall is decided once per class pair. The 1,000-device unit test runs in well under a second.
- **Templates:** water treatment 12 paths, substation 4, manufacturing 8, building 12, pipeline 0. No template floods the list.
- **Overrides** of entries and targets live in the security store for the visit, as planned; the Markdown record uses the defaults.
**Why:** Fewer false alarms, as the plan asks, and firewall verdicts that match how the rule editor reads.
**User input:** The owner asked to start M25.

## 2026-10-28 — M25 interface and Attack Flow export
**Decision:**
- **Attack paths tab** between Findings and Rules, titled "MITRE ATT&CK® for ICS — possible attack paths". Each path is a button (pressed while highlighted) and a stacked chain of chips: device, tactic · technique ID (linked to attack.mitre.org), technique name, ending with the impact. The chips stack vertically because a horizontal chain wrapped one chip per line in the side panel. Each path lists the findings on its links, flows and crossed firewalls ("Relies on").
- **Canvas:** choosing a path numbers its steps with a badge and draws its links, flows and crossed devices in a new violet `--path` colour (dashed outline for crossed devices), defined in every theme. It shows even with the security layer off, because the user chose the path on purpose. The path finder loads only when a path is chosen (`usePathMarks`), and choosing a path frames it without selecting anything, so the panel stays open.
- **Export:** Attack Flow 2.0.0, as planned. The extension definition and its MITRE identity are copied exactly from `attack-flow-extension-2.0.0.json` (a test compares them). An `identity` "ConduitOT" (class system) is the author. Each path becomes a chain of `attack-action` objects joined by `effect_refs`, ending in its impact action; one `attack-asset` per device; `scope: "attack-tree"`. IDs are random v4 UUIDs from `crypto.getRandomValues`, which, unlike `crypto.randomUUID`, also works outside secure contexts.
- **Validation:** the plan's `af validate` was not used. The Attack Flow repo's corpus is now in the Builder's `.afb` format, and its validator is a Python package. Instead, unit tests check every object against the vendored official schemas with ajv (dev dependency only): Attack Flow 2.0.0 for the attack objects, OASIS STIX 2.1 for the identity and extension definition. A test also checks that broken objects fail, so the validator is not passing everything.
- **Builder import, checked by hand:** MITRE's hosted Attack Flow Builder (version 4.0) has **Import STIX**. The demo's export opened there with "Valid Attack Flow" and no problems; name, description, author and scope came through. The UI wording therefore says the file opens through Import STIX.
- **Bundle:** 573.3 kB at startup (budget 575 kB, was 571 kB). The path finder (7.5 kB) and the exporter (3.4 kB) are separate chunks. The next milestone has under 2 kB left, so new features must load on demand or the budget needs a decision.
**Why:** The plan in `docs/roadmap/security-analysis.md`, adjusted where the data or the tools disagreed with it.
**User input:** The owner asked to start M25 on a new branch and keep it updated in git.

## 2026-10-28 — Startup bundle budget stays at 575 kB for M26
**Decision:** The 575 kB startup budget stays. M26 loads its new code on demand wherever it can. The budget is raised only if a feature truly cannot wait to load, and that would be decided and logged then.
**Why:** After M25 the startup bundle is 573.3 kB (about 179 kB compressed), leaving under 2 kB. Loading on demand keeps the first load fast; raising the limit is a one-line change kept in reserve.
**User input:** The owner asked what the budget was, then agreed to try on-demand loading in M26 before raising the limit.

## 2026-10-28 — M25 merged; M26 in a new session
**Decision:** PR #2 (M25) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/attack-paths` branch stays on GitHub. M26 (touch and text size) starts in a separate session on a new branch from `main`, loading new code on demand (see the budget entry above).
**Why:** The branch-and-PR workflow adopted on 2026-10-28.
**User input:** The owner asked to merge and said they will start the next milestone in a new session.

## 2026-10-28 — Zone-based findings name zones, not Purdue levels
**Decision:**
- Findings from the zone-based checks now name each device's **zone** instead of its Purdue level. Before: "Operations switch (L3) and Control switch (L2) are in different zones with no boundary device between them". After: "Operations switch (zone Operations) and Control switch (zone Control) are linked with no boundary device between the zones". The same applies to the unsecured-protocol and safety-separation messages.
- Level-based checks keep levels: direct IT/OT connection, remote access at L0–L2, OT device without a zone.
- The check logic itself is unchanged: it always compared zone assignments, never levels.
- README section 2.2 now explains that zones and levels are separate. One level can hold several zones, and one zone can span several levels, as the demo's Control zone does (L2–L0).
- A test pins the new wording and checks that no zone-based finding shows a level.
**Why:** A user pointed out that the old message put levels next to "different zones", which reads as if L3 and L2 were the zones. Levels come from the Purdue model; zones and conduits come from IEC 62443.
**User input:** The owner passed on a user's comment: "Zones are different from Levels. Single level can have multiple zones and a single zone can be spread across multiple levels. Levels are from Purdue model; zones and conduits are from IEC 62443."

## 2026-10-28 — Policy findings follow their selectors; the IT/OT check stays level-based
**Decision:**
- **Company policy findings** name devices by what the rule selects on: levels ("Office workstation (L4)"), zones ("(zone Enterprise)"), both, or just the label for type and tag rules. Before, they always showed levels, so a zone-to-zone rule reported levels it never looked at. This turned up when the zone wording fix was checked against every message.
- **"Direct connection between IT and OT" stays based on Purdue levels.** No zone property ("business" / "control") is added. Reasons:
  - IEC 62443-3-2 ZCR 3.2 is "Separate business and IACS assets" (ISA 62443-3-2 table of contents). It is about two kinds of *asset* being in separate zones. The Purdue level is how the design says which kind an asset is, so the level classifies the asset; it does not stand in for a zone.
  - A zone property would repeat what the levels already say. Every user would have to set it. Where it was not set, the check would stay silent, and the office-to-RTU link that started this work would go unreported.
  - Zone boundaries are already checked from zones by `zone-boundary-unprotected`, and policies can select on zones.
- The check's rationale now says this in plain words, and so does README section 2.2.
**Why:** The owner asked for the earlier proposal to be checked again before deciding.
**User input:** "Do what is right and decide after cross-inspecting your decision again."

## 2026-10-28 — M27 before M26; nothing merged into main until the owner says so
**Decision:** M27 (report, draw.io, merge) is built before M26 (touch and text size), on the branch `feat/report-drawio-merge`. Neither milestone depends on the other. The branch is pushed and a pull request opened so CI runs, but it is **not merged into `main` until the owner says so**, even once CI passes.
**Why:** The owner's choice of order. The merge hold replaces, for this work, the usual "merge once CI passes" step.
**User input:** "Can we start with m27?" and then "But don't merge into main till I say so".

## 2026-10-30 — Full report, draw.io export and merging sites (M27)
**Decision:**
- **Static SVG renderer** (`src/export/siteSvg.ts`): draws any site from the project alone, without the canvas, so the report can include every site. It shares the edge routing with the canvas (moved into `src/model/routing.ts`) and turns the device icons into SVG text with a small serialiser (`src/export/markup.ts`) instead of react-dom/server. Colours are fixed for print. Areas are always drawn open so no device is hidden. Edge labels go under devices, as on the canvas. Text cannot be measured outside the browser, so names are shortened by an estimate and clipped to the device box. Links and flows in a high-severity finding are red, and devices show their finding count, as on the canvas.
- **Full report** (`src/export/report.ts`): one self-contained HTML file with a summary, contents, and per site the diagram, devices, custom fields, links (with ports, VLANs, networks and link warnings), flows, firewall rules and notes; then zones and conduits, networks and address warnings, security findings and policies, attack paths with ATT&CK technique links and the checks each path relies on, and revisions. PDF comes from the browser's print dialog: diagrams print on landscape pages of their own and table headers repeat. The attack paths use the default entry points and targets, because Security panel choices are not saved in the project file, and the report says so.
- **Report safety:** every name is escaped; the file carries a content security policy (`default-src 'none'; style-src 'unsafe-inline'; img-src data:`); **Print full report** loads it into a hidden iframe sandboxed with `allow-same-origin allow-modals` and no `allow-scripts`. A test injects markup through the project name, a device, a note and a zone.
- **draw.io export** (`src/export/drawio.ts`): one page per site, layers *Purdue levels* (locked), *Areas*, *Network links*, *Protocol flows*, *Devices*, *Notes*. Devices use draw.io's label shape with the icon as a base64 SVG data URI and carry asset details as shape data; stubs for devices on other sites link to that site's page. Cell ids are prefixed by kind (`x-`, `s-`, `p-`) so a crafted id cannot clash with a layer. Values are plain text (`html=0`). A unit test caught that the first style escaping also replaced the `=` of base64 padding; draw.io splits each style entry at its first `=`, so only `;` is now removed. **Checked by hand on 2026-10-29:** the water-treatment and pipeline exports opened in app.diagrams.net (loaded through the URL fragment, which is not sent to a server) with no errors, every page, the icons, the locked lanes layer and the stubs.
- **Merge sites** (`src/model/merge.ts`, `src/ui/MergeDialog.tsx`): copies ticked sites from another project file under fresh ids, as one undo step. Zones match by name (this project's settings are kept), custom fields by label and kind (choice options are combined), networks that span every site by subnet, and are brought over only when a copied link uses them or a copied device has an address in them. Links and flows to unticked sites are dropped; firewall rules naming a device on an unticked site are dropped, never widened (as with paste). A taken site name becomes "Name (2)". Policies, switched-off checks and revisions are not merged, because they belong to the whole project. The dialog previews what is added and left out. Entry points: a button beside the site tabs and the command palette.
- **Startup bundle:** the new entry points first took it to 575.8 kB, over the 575 kB budget. Following the on-demand rule, the Export menu's items now load the first time the menu opens (`src/ui/ExportMenuItems.tsx`), and the export actions moved to `src/ui/exports.ts`, which only on-demand code imports. The startup bundle is 573.3 kB, a little below where M25 left it.
- **Canvas bar at 1440 px:** the merge button did not fit. The add and merge buttons now sit outside the scrolling tab list, and below 1600 px the words "Tidy" and "View" are hidden visually (kept for screen readers), like "Find" and "Security" in the toolbar.
- **Also fixed:** the CSV import dialog's file chooser was a label around a hidden input, which the keyboard could not reach; it is now a button.
**Why:** The approved v0.4 plan for M27, including the security sections the report gained when M24–M25 were added.
**User input:** The owner asked to start M27 and not to merge until they say so.

## 2026-10-30 — M27 merged; M26 next
**Decision:** PR #4 (M27) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/report-drawio-merge` branch stays on GitHub. M26 (touch and text size) is the next milestone, then M28 (works offline).
**Why:** The owner gave the go-ahead to merge, as the hold from 2026-10-28 required.
**User input:** "ok merge it and tell me what is the next milestone in plan"

## 2026-10-30 — M26 gains panels and a Tidy toggle; level tabs and stacks become M28; offline moves to M29
**Decision:**
- **M26 (touch, text size and panels)** keeps its touch targets, long-press menus and text size setting, and adds:
  - Left (palette) and right (properties) panels that collapse to a thin strip with an icon to reopen, each with a keyboard shortcut (checked against the existing ones), and resize by dragging their edge (double-click resets). Open state and widths persist per browser. Below 900 px the drawers stay as they are.
  - Collapsible sections in both panels (palette groups, Annotate, Your blocks, inspector and Project panel sections), each remembered per browser.
  - **Tidy as a toggle:** after tidying the button reads "Undo tidy" and a second click restores the previous positions, area sizes and bend points (through undo). Any edit after the tidy turns the button back to "Tidy", so a stale restore never discards work.
- **New M28, level tabs and stacks** (schema v6, optional fields so v5 files open):
  - A tab per Purdue level of the current site beside the **Overview** tab, opened from the lane label or the command palette. It shows only that level, with wrapped rows, the same palette and inspector, and stubs at the top and bottom for links to other levels (clicking one goes to the other end). Devices keep a separate position for the level tab, so arranging it never moves the Overview. Tidy there lays out a grid grouped by area.
  - **Stacks** in the Overview, switched on per level and saved in the project file (like collapsed areas) so shared links, the report and draw.io match. Devices are stacked **automatically** when they share type, variant, level, area and zone and are not locked. A stack is one card with overlapping cards behind it and a ×N badge; links merge with a count, finding counts add up; click selects all members (bulk inspector), double-click opens the level tab.
  - New code loads on demand to stay within the 575 kB startup budget.
- **Works offline** is renumbered from M28 to M29. Order: M26 → M28 → M29.
**Why:** With one row per area per level, about six devices fit a 1,500 px lane, so 10–15 devices in a level make the whole diagram tiny when fitted. Widening or heightening lanes shrinks the overview in the same way; a level tab for editing and stacks for reading fix both sides. Level tabs and stacks change the file format, the report renderer and draw.io, so they get their own milestone and PR; building touch support first means the level tab inherits it.
**User input:** The owner asked for VS Code-style collapsible panels and sections, a Tidy that restores on a second click, and a per-layer editing tab with stacked devices ("show 1 temp sensor and the overlap design and the indication that there are 15"), and asked whether it fits M26 or a new milestone before M28. The proposal (automatic stacks, new milestone as M28 with offline as M29, drag-to-resize in M26) was approved with "ok".

## 2026-10-30 — Touch, text size and panels (M26)
**Decision:**
- **Side panels fold and resize.** Each panel has a header with a fold button (also **Ctrl + B** for the palette and **Ctrl + Alt + B** for properties, as in code editors; on a Mac the physical B key is read, so Option does not get in the way, and elsewhere AltGr characters on B still type). A folded panel is a 40 px strip with the open button and the panel's name written vertically. The inner edge resizes the panel by drag or arrow keys (Shift for bigger steps, Home and End for the limits, Enter or a double-click for the default). Palette 180–420 px, properties 280–600 px; neither may take more than about a third of the screen. While dragging only a CSS variable changes, so nothing re-renders until the drop. Below 900 px the panels stay drawers and folding does not apply. Opening the Security panel, the Changes list or a device from the Outline, and the tour, open a folded properties panel, because each is a request to see it.
- **Sections fold.** The shared `Section` heading and the palette group headings are buttons with `aria-expanded`. A section is stored by its title with numbers replaced ("Devices (3)" and "Devices (12)" share one state); its header actions stay in reach while it is folded. The body box uses `display: contents` while open, so the section lays out exactly as before.
- **Tidy toggles.** After a tidy the button reads **Undo tidy** and a second click undoes it through the normal history, so Redo still works. The offer ends as soon as the design differs from what the tidy produced (any edit, an undo, loading a file, another site). "Undo tidy" is also in the command palette while it applies.
- **Text size** (Default, Large, Larger, Largest: 100, 115, 130, 150 %) is set in a new **Display** menu ("Aa"), which also takes over the theme choice from the toolbar's theme dropdown and so frees toolbar width. It is applied with CSS `zoom` on the interface regions (toolbar, notices, canvas bar, panels, inventory, outline, dialogs), not by changing font sizes, so fixed sizes inside the interface grow with the text and nothing is cut off; panel widths grow with it. The canvas is never zoomed: it has its own zoom, and React Flow needs unscaled coordinates. At larger sizes the toolbar and canvas bar wrap onto a second row. Display preferences (layers, panels, folded sections, text size) stay in `conduitot:prefs`; stored values are checked and clamped on read.
- **Touch.** Under `(pointer: coarse)`: every button, summary, select, text field, menu option and checkbox row is at least 44 px tall (WCAG 2.5.5), icon buttons at least 44 px wide; connection handles 18 px; the grab area of links 28 px; the toolbar and canvas bar wrap; no text selection or callout on the canvas; a device starts moving only after 8 px. **Long-press** (500 ms, within 10 px) on a device opens the device menu; the click from the lifting finger is swallowed so it cannot choose a menu item. The long-press code loads only on devices with a touch screen (`any-pointer: coarse`). On a tablet, devices are added by tapping the palette; HTML5 drag from the palette needs a mouse.
- **Tablet browser tests:** a second Playwright project runs `e2e/tablet.spec.ts` as a 1180 × 820 touch screen: coarse pointer, 44 px targets (checkboxes measured by their label row), nothing off screen, tap to add and select, the long-press menu (driven by CDP touch events), and an axe scan. `e2e/panels.spec.ts` covers folding, sections, resizing and text size on the desktop.
- **Startup bundle:** the new code first took it to 583.6 kB. Following the on-demand rule, these now load when first needed: the resize edge (just after first paint), the Display menu's choices, the device menu, the edit history list, the filter menus' choices, and the long-press code (touch devices only). The panel buttons reuse icons already in the bundle, and the Display menu uses an "Aa" text mark instead of a new icon (0.5 kB). Result: **574.9 kB of 575 kB**. The budget was not raised.
- **Found and fixed on the way:**
  - In the dark themes the high-severity tag, canvas badge and toolbar count had dark text on red at 3.8:1. They are now white on red (6.5:1 light, 4.8:1 dark, 9.6:1 high contrast). The new panel layout let axe measure the tag in the Security panel for the first time.
  - Below 900 px the page could scroll sideways, because the closed properties drawer waits just off screen; the workspace now clips it.
  - The Outline's "Enter moves focus to the properties panel" skips the panel and section fold buttons.
- **Screenshots:** `diagram.png` and `device-panel.png` were retaken. The others still show the interface from before M23 and should be retaken in a later pass.
**Why:** The approved M26 scope (touch and text size, plus the panel work added on 2026-10-30).
**User input:** "proceed", after approving the plan with "ok".

## 2026-10-30 — M26 merged; M28 next
**Decision:** PR #5 (M26) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/touch-panels` branch stays on GitHub. M28 (level tabs and stacks) is next, then M29 (works offline). With 0.1 kB of the startup budget left, the owner decides before M28 whether all of it loads on demand or the budget is raised.
**Why:** The owner gave the go-ahead to merge.
**User input:** "merge it"

## 2026-10-30 — M28 keeps the startup budget; built on its own branch in a new session
**Decision:** The 575 kB startup budget stays for M28 (0.1 kB is left after M26). All new M28 code loads on demand: a level tab exists only once opened, and stacks are drawn only on levels where stacking is switched on. If a piece truly cannot wait to load, work stops and the owner is asked before the budget changes. M28 is built on `feat/level-tabs-stacks`, started from `main` after the M26 merge, in a new session.
**Why:** Loading on demand keeps the first load fast, and M28 is a natural fit for it.
**User input:** The owner followed the recommendation ("ill follow your recomendation") and will continue M28 in another chat.

## 2026-10-30 — M28 plan approved: room in startup, stack-aware Tidy, tabs on demand
**Decision:**
- **Startup budget:** a few small hooks cannot load on demand (the v6 schema fields and migration step, the lane label buttons, the canvas, card and edge hooks for level mode and stacks, level-aware palette adding and Tidy; about 2–2.5 kB). To pay for them without raising the 575 kB budget, the revision diff engine (`src/model/revisions.ts`, 8.6 kB) loads on demand: it was in startup only because `store/compare.ts` imported it, and it is needed only while comparing. Everything else new in M28 loads on demand.
- **Tidy in the Overview with stacks on** treats each stack as one slot and moves all its members to that slot. When stacking is switched off again they sit in a pile until the next Tidy spreads them out.
- **Level tabs** exist only once opened (lane label or command palette), are not saved in the project file, and close when the site changes or a project is loaded. The tab strip shows only while at least one level tab is open.
**Why:** The plan given before M28 was built; the three points above were the open choices, each with a recommendation.
**User input:** "do the recomended things for a,b,c"

## 2026-10-30 — Level tabs and stacks (M28)
**Decision:**
- **File format 6:** `device.levelPosition` and `site.stackedLevels`, both optional, so the 5 → 6 step only changes the version. The diff lists a level-tab move as a move (hidden with moves) and stacking as a site change. Paste drops the level position, so copies are placed afresh in the level tab; merging sites keeps stacked levels.
- **Level tabs:**
  - The tab strip sits above the canvas, below the canvas bar, and shows only while a level tab is open; the canvas bar had no room.
  - A level tab is the same canvas, built by an on-demand module on top of `buildView`, so filters, layers, findings, comparison marks, attack paths, keyboard connections and touch all work there.
  - Dragging in a level tab sets only `levelPosition`; it never changes the level, area or overview position. Area frames are drawn around their members and cannot be moved there.
  - Notes stay in the overview; adding one in a level tab says so.
  - A device added in a level tab joins that level, at the first free cell of the tab and the first free spot of its lane in the overview.
  - Clicking a stub for another level opens that level's tab. Search, Outline and Inventory follow one rule: from a level tab the device opens in its own level's tab, from the overview it stays in the overview. Security findings and attack paths, which can span levels, show in the overview.
- **Stacks:**
  - Drawn where the leftmost member is. The card shows as selected only when every member is, so selecting one member from search does not highlight the whole stack.
  - Click selects all members (bulk inspector), Delete removes them all (one undo step), drag moves them all. A stack has no right-click menu and cannot be a connection end, because it would be unclear which member is meant.
  - Merged links and flows carry a count and cannot be selected. An edge that is re-pointed at a stack but merges with no other keeps its own id and stays selectable.
  - Criticality shows the highest among the members.
- **Report and draw.io:** a stack is one card with two cards behind it and ×N, links and flows merge with a count, and the report caption names each stack while its tables still list every device. In draw.io the two back cards are separate cells, not a group, so the stack's cell stays a normal device that edges attach to. **Checked by hand on 2026-10-30:** the 15-sensor export opened in app.diagrams.net (through the URL fragment, which is not sent to a server) with no errors; the stack, its back cards and both ×15 counts showed.
- **Startup bundle:** 570.4 kB of 575 kB. Loading the revision diff engine on demand brought it from 574.8 kB to 566.5 kB; the M28 startup hooks then cost 3.9 kB, more than the 2–2.5 kB estimated before building, mainly the lane buttons (1.0 kB) and the canvas hooks (1.0 kB). The level view (4.9 kB), stacks (2.7 kB), level layout (2.3 kB) and tab strip (1.3 kB) are separate chunks. The lane buttons reuse icons already in the bundle.
- **Found and fixed on the way:**
  - Framing a site now includes the lane labels at the left edge. On a wide site they were at the canvas's edge, under the palette's resize edge, so the new lane buttons could not be clicked (found by the browser test).
  - In the dark themes, low-severity badges (canvas, toolbar count, Security panel tag) had dark text on grey at 3.8:1; they now use white (4.8:1), as high-severity badges already did. A stack of devices without a zone was the first view to show a low-only badge to axe.
**Why:** The approved M28 plan, with the three choices from the entry above.
**User input:** "do the recomended things for a,b,c"

## 2026-10-30 — M28 merged; M29 next
**Decision:** PR #6 (M28) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/level-tabs-stacks` branch stays on GitHub. M29 (works offline: installable app, offline precache, update prompt) is next, on a new branch from `main`, within the 575 kB startup budget (4.6 kB left).
**Also:** the first CI run of PR #6 failed one tablet test, the long-press menu, on both attempts, while it passed locally. Its trace showed the canvas still animating to frame the site when the test measured the device and pressed, so the finger landed where the device had been; framing now includes the lane labels, which changed that animation enough to show the race on the slower CI machine. The test now waits until the device has stopped moving. The app was not changed.
**Why:** The owner gave the go-ahead to merge.
**User input:** "merge it and tell what is next"

## 2026-10-30 — Works offline (M29)
**Decision:**
- **Hand-written service worker, no Workbox.** `src/offline/sw.js` (about 60 lines) plus `scripts/offline-plugin.ts`, a Vite plugin that, after each build, writes `dist/sw.js` with the list of every built file (43 scripts and styles, the page, the manifest and icons; `robots.txt` left out) and a version made from their contents. No new dependency. The list is taken from `dist/` after the build, so nothing can be left out, and any change to the build changes the version, which is how browsers notice an update.
- **Caching:** one cache per version (`conduitot-<version>`), filled on install with `cache: 'reload'`. Opening the app is answered with that version's page; every other request first from the caches, then the network. Activating a version deletes older caches except the one it replaced, so a tab still running that version can load its on-demand files until it reloads. Matching ignores `Vary`: Vite's preview server sends `Vary: Origin` and module scripts are requested with an Origin header, so without it the scripts were missed offline (found by the browser test).
- **Updates wait for the user.** The first version takes over the open page at once (`clients.claim`), so it works offline without a reload. A later version waits; a notice offers Reload or Later. Reload saves the project at once (no 1 s wait) and marks it in `sessionStorage`, so it opens again after the reload without the restore question; the undo history starts afresh, as after a restore. If a found snapshot is still on offer, nothing is saved over it. A tab whose version was started from another tab says so and offers the reload. The app checks for a new version on every opening and hourly.
- **Notices** float at the bottom of the window instead of being banners, so the layout does not move when the service worker finishes storing the app, and they are read out through the app's existing live region. A first container with `role="status"` broke two CSV tests that look for the page's status region, so the container is not one.
- **Installing:** a web manifest with PNG icons (192, 512, a maskable 512 with the mark inside the safe circle, and a 180 px Apple touch icon), drawn by `scripts/app-icons.mjs` from the favicon's design. The browser's install offer is caught by a small startup module (`src/store/install.ts`) and shown as **Install ConduitOT as an app…** in the command palette when the browser makes it.
- **Startup bundle:** 571.3 kB of 575 kB (+0.9 kB: the install offer, the resume step and the on-demand hook). The service worker set-up and notices are a 2.6 kB chunk loaded after first paint, in production builds only.
- **Tests:** the other browser tests block service workers (`serviceWorkers: 'block'`), so a stored copy can never stand in for the build they test. `e2e/offline.spec.ts` checks that the app opens, edits and opens every on-demand view with the network off, with every response coming from the service worker and found in its cache; that a new version is offered and starts on Reload with the work kept; that Chrome reports no installability or manifest errors; and that the install command calls the browser's offer. Playwright's routing does not see the browser fetching a service worker, so the update test changes the version in `dist/sw.js` (the preview server reads files on each request) and puts it back afterwards; that file's tests run one after another.
- **Vercel:** no settings changed. Browsers fetch a service worker script past the HTTP cache by default, so Vercel's caching does not delay updates.
**Why:** M29 as planned (installable app, offline precache, update prompt), within the startup budget the owner set, without adding a dependency.
**User input:** "please start with teh next milestone...."

## 2026-10-30 — M29 merged; v0.4 plan complete
**Decision:** PR #7 (M29) is merged into `main` with a merge commit after CI, e2e and the Vercel preview build passed. The `feat/works-offline` branch stays on GitHub. M29 was the last milestone of the v0.4 plan (M18–M29); the next milestone is for the owner to choose. Not yet done: checking offline use once on the deployed site (the preview is behind Vercel's login, so it could not be checked from here), and deciding whether to raise `package.json` to 0.4.0.
**Why:** The owner gave the go-ahead to merge.
**User input:** "merge it"

## 2026-10-30 — Product renamed to ReSecArc
**Decision:** The product is now **ReSecArc**. Everything a user sees says ReSecArc: toolbar, page title, install name (manifest), offline notices, reports, the Markdown record, the draw.io host, the Attack Flow author identity, error messages, the command palette, and the saved file name (`*.resecarc.json`). The README, docs, CLAUDE.md, PROJECT_STATUS.md, LICENSE and tests say ReSecArc too; `package.json` is `resecarc`, and the drag-and-drop MIME types are `application/x-resecarc-*`. Earlier entries in this log keep the old name as history.
**Kept on purpose:** the `localStorage` keys (`conduitot:autosave`, `:resume`, `:blocks`, `:theme`, `:prefs`) and the service worker's cache prefix (`conduitot-`). Renaming the keys would silently drop everyone's autosaved design and settings. Renaming the cache prefix would leave old caches behind, because the cleanup only removes names with the current prefix. Both carry a comment saying why. Files saved before the rename (`.conduitot.json`) still open, since the open dialogs accept any `.json`; share links (`#share=v1.`) never contained the name.
**Repository:** the owner renamed it to `vijaykumargowdakk/ReSecArc` (GitHub redirects the old URL); the `origin` remote and the links now use the new name. **Domain:** the owner moved the live app to `https://resecarc.vijaykumarkk.in/`; the README links there, and the GitHub repo website and description were updated to match (2026-10-31). Note that a share link made on the old domain opens the app there, not here, because browser storage and the link are per site. Screenshots in `docs/images/` still show the old name in the toolbar.
**Why:** The owner is renaming the tool for the submission, and the launch video records the app, so the UI has to carry the new name.
**User input:** "I am renaming the tool as ReSecArc so do the needful changes … in the script also I want to refer to this as ReSecArc in the demo."

## 2026-10-31 — Rename merged
**Decision:** PR #8 (rename to ReSecArc) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. The `feat/rename-resecarc` branch stays on GitHub. Vercel deploys `main` on its own; no deploy settings were changed. Still open: retaking the screenshots in `docs/images/`, which show the old name.
**Why:** The owner gave the go-ahead to merge and deploy, ahead of filling in the submission form.
**User input:** "merge and deploy it and upadte the memory"

## 2026-10-31 — TRL 6 evidence run recorded (testresults/)
**Decision:** A dated, hashed test run for the submission's ReSecArc entry (RA-01 to RA-03) is kept in `testresults/`. It was run against `main` at `ce97656` in a fresh clone. CI passed (252/252 unit tests). Browser tests: 82/84 passed on the first parallel run, and the two timed-out files (a11y scan, 1,000-device perf) passed 19/19 when run one at a time; both logs are kept. `testresults/generate-evidence.ts` builds four variants of the water-treatment template (baseline, seeded IT→OT link, the same link through the firewall, a firewall deny rule) and checks 13 expectations taken from the existing unit tests; all 13 were met. The Attack Flow export passed the official schema with 0 errors. The same sample files were opened on the live site for screenshots, and the counts matched. Everything is listed in `testresults/SHA256SUMS`.
**Deviations, recorded in the folder:** port 4173 was held by an older `vite preview` that could not be stopped from here, so the browser tests used `testresults/playwright.evidence.config.ts` (port 4174, fresh server). `testresults/.gitignore` un-ignores `*.log` so the logs can be committed.
**Not done:** independent expert review, witness and video. The form says so instead of claiming them.
**Why:** The dossier forbids stating that a test passed until a supporting record exists. A recorded run turns "PASS — to confirm" into checkable evidence.
**User input:** "i hav eupdted and synced the new main" (after approving the plan for a recorded evidence run).

## 2026-10-31 — Evidence run merged; local install repaired
**Decision:** PR #9 (`testresults/`) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed, so the dossier can link to `tree/main/testresults`. The local `node_modules`, half-removed by the earlier `npm ci` that failed against a locked `esbuild.exe`, was reinstalled once the old preview server on port 4173 was gone. Locally `npm run ci` passes (252/252) and `npm run e2e` passes 83/84; the 1,000-device perf test times out only in the full parallel run on this PC and passes on its own (open 582 ms) and in GitHub CI.
**Why:** The owner asked for everything needed to be done and the ready version delivered.
**User input:** "do all the necessary thingd to fix it and give me the ready version..."

## 2026-11-02 — README refreshed; screenshots retaken by a script
**Decision:** The 11 screenshots in `docs/images/` are retaken from the current build by `npm run readme:images` (`e2e/readme-images.ts` with `playwright.readme.config.ts`). It reuses the e2e helpers and the 15-sensor fixture, and keeps each image's file name, size and scene. Its file has no `.spec` suffix, so the normal e2e run skips it. The README now matches the code: 252 unit tests (the CI diagram said 114, the pie 232 and left out `levels.test.ts`), 84 browser tests with the `levels` and `offline` spec files in the table, the source map diagram showing `export/`, `offline/`, `model/attack/`, `e2e/`, `scripts/` and `testresults/`, section 4.8 placed before 4.9, and a v0.4 entry in the project timeline.
**Why:** The screenshots still showed the old name and the numbers were stale; a long walkthrough video reads the README on GitHub, so it has to agree with the app. A script means the images can be refreshed whenever the interface changes.
**User input:** chose "Fix the README first" before the detailed walkthrough video.

## 2026-11-03 — Version 0.4.0 and GitHub releases for v0.1–v0.4
**Decision:** `package.json` goes to 0.4.0. The milestones in the README timeline become git tags and GitHub releases: v0.1.0 at `913d2e5` (the first editor and its setup chores), v0.2.0 at `c9dfbcf` (M6–M13), v0.3.0 at `6d09e1b` (M14–M17, the README and the bounded-loops fix), and v0.4.0 at the merge commit of this version bump (M18–M29, plus the rename, the evidence run and the README refresh). Each point is the last merge before the next roadmap's first milestone. Older tags keep history as it is: the app there says ConduitOT and `package.json` says 0.1.0 or 0.3.0. Every release is titled "ReSecArc v0.x", and the notes before v0.4 say the product shipped under its earlier name. v0.4.0 is marked Latest.
**Why:** The README showed "ReSecArc releases", but the repository had no tags or releases, so the GitHub Releases panel was empty. Tagging the merge of the version bump gives v0.4.0 the ReSecArc name and a version number that matches.
**User input:** The owner asked why the README's releases do not appear on GitHub, chose "Bump, then tag main", and asked to see the release notes before anything is pushed.

## 2026-11-03 — v0.1.0 to v0.4.0 released on GitHub
**Decision:** PR #11 (version 0.4.0) is merged into `main` with a merge commit after CI, e2e and the Vercel preview passed. Annotated tags v0.1.0 (`913d2e5`), v0.2.0 (`c9dfbcf`), v0.3.0 (`6d09e1b`) and v0.4.0 (`3f2a285`, the PR #11 merge) are pushed, and a GitHub release is published for each with the notes the owner reviewed. v0.4.0 is marked Latest. Before publishing, the notes' claims (device kinds, protocol count, test counts, the v0.1 conduit list and file checks, the v0.3 IP warnings) were checked against the code at each tagged commit.
**Why:** The Releases panel now matches the README's project timeline.
**User input:** "go ahead" (after reviewing the draft release notes).

## 2026-11-03 — A written release process (docs/RELEASING.md)
**Decision:** Every release follows `docs/RELEASING.md`. A version PR raises `package.json` and adds the version to the README timeline (section 24). The release notes are checked against the code at the tagged commit and approved by the owner. An annotated tag goes on the PR's merge commit on `main`, and the release is published with `gh release create`, titled "ReSecArc vX.Y.Z — <Name>". The release is then recorded here and in PROJECT_STATUS.md. Minor versions follow roadmaps, and patch versions are fix-only. A pushed tag is never moved or deleted; wrong notes are fixed with `gh release edit`, and wrong code with a new patch. CLAUDE.md has a working rule that points to the guide, and says to offer a release once a version's milestones are all merged.
**Why:** v0.1–v0.4 were released after the fact, once the owner noticed the Releases panel was empty. A written process keeps the tags, `package.json` and the README timeline in step from now on.
**User input:** "have u updated the thing that in the future also we have to follow these releases steps and things ...."

## 2026-11-03 — The video scripts live in video/, made with Showpilot
**Decision:** The launch video and walkthrough scripts move into `video/`, a separate project inside this repository that uses Showpilot (the video tool, now public and MIT-licensed at github.com/vijaykumargowdakk/showpilot) from its v0.1.0 release. The folder has its own `package.json` and lockfile, and its dependencies install into `video/node_modules` only. The app is unaffected: `eslint.config.js` ignores `video/`, and the app's tsc, Vitest, Playwright and Vite build already cover only `src/`, `e2e/` and their configs. The config records the app from its own production build (`../dist`), uses the favicon as the logo, and keeps the approved narrator. `lexicon.json` holds ReSecArc's pronunciations; the general ones are built into Showpilot. Recordings and videos go to `video/out/`, which is ignored. CLAUDE.md now also carries rules that were only in the owner's local assistant memory: merge only on the owner's go-ahead, no AI attribution, keep the `conduitot` storage prefix, and leave the Vercel settings alone.
**Why:** The owner chose to keep ReSecArc's own scripts with ReSecArc when the tool became a public project, without affecting the app's working.
**User input:** "In the ReSecArc repo"; "but don't affect ReSecArc working".

## 2026-11-04 — Run the repository like an open-source project, without changing the licence
**Decision:** ReSecArc stays all rights reserved (LICENSE unchanged), but the repository now has the files and habits of an open-source project: `CONTRIBUTING.md` (contributions by invitation, how to claim an issue, branch/commit/PR rules, the CI steps), `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1), `SECURITY.md` (private reporting through GitHub, supported versions, scope), `SUPPORT.md`, issue forms for bugs and features, a pull request template, `CODEOWNERS`, a label set in `.github/labels.json` synced by a **Labels** workflow, and monthly grouped Dependabot updates. The README gets badges and a Contributing subsection (22.5). Starter issues #14–#21 are filed from the known issues and limitations in PROJECT_STATUS.md and the README; #14 and #15 are labelled `good first issue`, #16 `help wanted`.
**Contribution terms:** contributors keep their copyright and grant the copyright holder a perpetual, irrevocable licence to use and **relicense** their work, including under a future open-source licence. The pull request template has a checkbox for this. It means a later switch to an open-source licence needs only a new LICENSE, not every contributor's consent. These terms are not legal advice; check them with a lawyer before relicensing. A DCO sign-off check was not added, to keep contributing simple for two people.
**Labels:** the workflow creates and updates labels from the file but never deletes one, so labels already on issues stay. It runs when `labels.json` changes on `main`, or by hand.
**Left for the owner (GitHub settings):** enable private vulnerability reporting (Settings → Code security), protect `main` (require a pull request, the `ci` and `e2e` checks and a CODEOWNERS review), add the second account and the friend as collaborators, optionally enable Discussions, and run the Labels workflow once after merging.
**Why:** The owner and a friend will contribute from other accounts and want the project run the proper open-source way, so that changing LICENSE later is all it takes to make it open source.
**User input:** "Like an actual open-source project but it will not be open-source, I'll and my friend will contribute from my other account so keep the license same as now but do all the things that are required to keep it like open-source like if I change the license file in future it becomes open-source way with all the proper ways"

## 2026-11-04 — Licence changed to AGPL-3.0-only, with commercial licences
**Decision:** ReSecArc is now open source under the GNU Affero General Public License, version 3 only. `LICENSE` is the gnu.org text, unchanged (checked word for word against SPDX's copy; only `http`/`https` in three links differ), so GitHub detects it. `NOTICE` carries the copyright and three section 7 additional terms: keep the "ReSecArc by Vijay Kumar Gowda K" attribution with a link in every copy, modified version and network interface (7(b)); mark modified versions as changed (7(c)); no right to use the ReSecArc name, logo or author's name to promote modified versions (7(e)). It also offers commercial licences for use the AGPL doesn't suit. `package.json` and the lockfile say `AGPL-3.0-only`. The README badge and licence section, CONTRIBUTING (anyone can contribute through a fork; contributions are AGPL and also licensed to the copyright holder for relicensing), SUPPORT and the PR template match. This is added to PR #22 because that PR creates the files it edits.
**Why:** The owner submitted ReSecArc to Black Hat Asia 2027 Arsenal, which is for open-source tools. The previous all-rights-reserved licence, or a non-commercial one such as PolyForm Noncommercial, risked rejection. The owner wanted it free to use and modify with credit, and commercial use handled differently; AGPL plus commercial licences (dual licensing) is the closest OSI-approved fit. The contribution terms from the earlier entry today are what make the commercial licences possible for contributed code.
**Note:** versions published under the AGPL stay available under it; the licence can change only for later versions. The app does not yet display the attribution in its interface (AGPL section 5(d) only requires it of modified versions if the original shows one); an About entry would make term 1 enforceable in the interface. The terms are not legal advice; have a lawyer check them before selling a commercial licence.
**User input:** "I already have submitted to blackhat asis Singapore, so what should ಯಥೇಚ್ಛ license be for the arsenal to not get rejected" → recommended AGPL-3.0 with commercial licences → "yes go ahead with AGPL"

## 2026-11-04 — Version 0.5.0 "Open source"
**Decision:** PR #22 (AGPL-3.0 licence and community files) and PR #24 (version 0.5.0) are merged into `main` with merge commits after CI, e2e and the Vercel preview passed. `package.json` is 0.5.0 and the README timeline has a v0.5 entry ("Open source"). The app code is the same as v0.4.0; v0.5.0 is a minor version because the licence changed. The release notes (licence, contributing, project) were checked against the merged files and approved by the owner. The annotated tag goes on `a0dccab`, the PR #24 merge commit. The cloud session could not push the tag (HTTP 403 from its git proxy, a policy denial, not retried) and has no tool to create releases, so the tag and release were done from the owner's PC (see the release record below). `docs/RELEASING.md` now says cloud sessions hand step 3 to the owner.
**Why:** ReSecArc became open source today, ahead of the Black Hat Asia 2027 Arsenal decision on 1 December.
**User input:** "make it agpl and release, just like those mongo d b and others did"; "notes approved, go ahead and release"; "go ahead, complete all the steps."

## 2026-11-04 — Dependabot: minor and patch npm updates only
**Decision:** `.github/dependabot.yml` ignores semver-major npm updates (PR #31). Dependabot's first run opened single-package major upgrades that all failed `npm ci` on peer dependencies: #26 TypeScript 7 (`typescript-eslint` allows < 6.1), #27 and #28 ESLint 10 (`eslint-plugin-react-hooks` 5 allows up to 9), #29 and #30 React 19 (`react` and `react-dom` in separate PRs). Those five were closed. The grouped minor/patch update (#25: `html-to-image` 1.11.13, `lucide-react` 1.66.0, `globals` 17.14.0) and the GitHub Actions update (#23: checkout, setup-node, cache, upload-artifact, github-script and the Pages actions to their current majors, which ends the Node.js 20 deprecation warnings) passed CI and e2e after Dependabot rebased them, and are merged. README 22.5 says what Dependabot updates and that major npm upgrades are done by hand, each as one PR with its related packages.
**Why:** `main` was green; the red PRs came from the Dependabot setup added earlier today, not from the code. A lone major bump can't pass when other packages pin the old version.
**User input:** "The CI for PR's have been failing for the last few PR's"; "merge it and close the failing dependabot PRs"; "merge #23 and #25".

## 2026-11-04 — v0.5.0 released
**Decision:** The annotated tag `v0.5.0` ("ReSecArc v0.5.0 - Open source") was created on `a0dccab`, the PR #24 merge commit, and pushed to `origin` (tag object `b7b5c12`). Before tagging: `a0dccab` was confirmed an ancestor of `origin/main`, its `package.json` says 0.5.0, and the tag existed neither locally nor on GitHub. The GitHub release "ReSecArc v0.5.0 — Open source" was then published with `gh release create --verify-tag --latest` using the owner-approved notes (not a draft, not a pre-release); `gh release list` shows it as Latest above v0.4.0. Live: https://github.com/vijaykumargowdakk/ReSecArc/releases/tag/v0.5.0
**Why:** Follows docs/RELEASING.md steps 3 to 5. The cloud session had handed these steps to the owner because it could not push tags.
**User input:** The owner ran the commands from the cloud session's hand-off ("Run these in your ReSecArc folder...") through the local assistant and asked to be told the result.

## 2026-11-04 — GitHub settings for an Arsenal-ready repository
**Decision:** Private vulnerability reporting is turned on (SECURITY.md sends reports there), the Labels workflow was run once to sync `.github/labels.json`, and twelve search topics were added (ot-security, ics-security, iec-62443, purdue-model, mitre-attack, network-architecture, firewall-rules, threat-modeling, security-tools, react, typescript, offline-first). Checked: the repository is public, GitHub detects the licence as AGPL-3.0, and the community profile is 100%. Branch protection was **not** turned on: a required CODEOWNERS review would block the owner's own PRs, since the owner is the only code owner and authors can't approve their own PRs. Collaborators are not added yet, because their GitHub usernames are needed.
**Why:** v0.5.0 went open source so ReSecArc qualifies for Black Hat Asia 2027 Arsenal (results 2026-12-01). Reviewers will look at the public repository, so its security policy, licence and discoverability should work as described.
**User input:** "Okay do all the needful things, and remember the objective of doing the release"

## 2026-11-04 — Protect `main` and turn on Discussions
**Decision:** Two branch rule sets were added for `main`, next to the existing "Force push" set (no force-push, no deletion), which was left as it was. **"Checks: PR and green CI"** has no bypass: every change comes through a pull request, the `ci` and `e2e` checks (GitHub Actions) must pass, and only merge commits are allowed. **"Owner review"** requires one approval from the code owner and resolved review threads, and dismisses approvals on a new push. The repository admin role may bypass it in pull requests only. Splitting the rules this way means other people's PRs, including the owner's second account and a friend's, can't be merged without the owner's approval, while the owner's own PRs can still be merged (`gh pr merge <n> --merge --admin`). GitHub doesn't let authors approve their own PRs, and the checks still apply to everyone. Discussions are enabled with the default categories (Announcements, General, Ideas, Polls, Q&A, Show and tell). The issue chooser, SUPPORT.md and CONTRIBUTING.md send questions to Q&A and early ideas to Ideas. Releases can open an Announcements discussion with `--discussion-category "Announcements"` (docs/RELEASING.md). README 22.5 describes the rules. GitHub Projects boards are not used for now: with two contributors and a handful of issues, labels (and milestones if needed) are enough. CLAUDE.md was not changed in this session (the assistant may not edit its own instructions); the merge rule is in PROJECT_STATUS.md.
**Why:** The owner wants every PR from anyone else to need their approval before it reaches `main`, which deploys the live site, and wants Discussions used properly instead of questions filling the issue list. The repository is also what Black Hat Arsenal reviewers will see.
**User input:** "please enable it so that I have to approve for anyone others who have created a PR to merge it into my project"; "discussions ... I want to make use of that feature properly"; "how do we make use of the project's feature ... Is it actually necessary?"

## 2026-11-04 — Fix issues #14 and #15; file the next to-dos as issues
**Decision:** The two `good first issue` chores are fixed on one branch. #14: `src/model/purdue.test.ts` checks that `NODE_HEIGHT` equals the height in the base `.device-node` rule of `styles.css`; it was confirmed to fail when either value is changed on its own, and the item left *Known issues*. #15: `e2e/perf.spec.ts` moved to its own Playwright project, `perf`, with `dependencies: ['chromium', 'tablet']`, as the issue suggested; the test count stays 84 and the benchmark ran last and passed (22.4 s of its 30 s). Trade-off: if any other browser test fails, the benchmark is reported as "did not run" (`npx playwright test --project=perf --no-deps` runs it alone). Six new issues were filed: #35 ESLint 10 with `eslint-plugin-react-hooks` 7 (now unblocked: plugin 7.1.1 allows ESLint 10), #36 React 19 (`@xyflow/react` and `zustand` allow it), #37 TypeScript 7 (labelled `blocked`: `typescript-eslint` 8.72.1 allows only `<6.1.0`), #38 Vite 8 / Vitest 5 / `@vitejs/plugin-react` 6, #39 make room in the startup bundle (3.7 kB left, `priority: high` because it gates #36 and new features) and #40 measuring report text instead of estimating it. Peer ranges and versions were checked with `npm view` on this date. Share links were considered and not filed: they are already deflate-compressed.
**Why:** The open issues (#14–#21) covered the known issues; what was still untracked were the major upgrades deferred when Dependabot was limited to minor and patch updates, and the nearly full bundle budget.
**User input:** "What can we do now? Can we solve some issues that are open and create new issues for the things that we have to do?"

## 2026-11-04 — Startup bundle: zod and the schema load on demand (#39)
**Decision:** The startup chunk went from 571.3 kB to 510.6 kB (budget 575 kB, unchanged) by moving zod and the project schema out of it. Startup modules now import only types from `src/model/schema.ts` and never import `src/model/io.ts`; the values they need live in the new zod-free `src/model/fileFormat.ts`, and they validate with `parseProjectText`, which loads the validator. Consequences: reading the autosave snapshot, the reload-to-update resume and saved blocks became asynchronous. App does not start autosave until the read has finished, and leaves it off with a message if the validator cannot load, so a stored snapshot is never overwritten unseen. Autosave and blocks load the validator only when something is stored, so a first visit never downloads zod (confirmed by watching requests in the built app). On a resume after an update the demo shows for a moment before the saved work replaces it. The demo, which is the store's first state, is only migrated, not validated, at startup; `demo.test.ts` checks that this equals the validated file (with `toStrictEqual`, since zod drops unknown keys). The new module is `fileFormat.ts`, not `format.ts`, because `src/ui/inspector/format.ts` already exists. Alternatives not taken: switching to zod 4's smaller "mini" API (rewrites every schema and changes error messages) and raising the budget (needs the owner, decisions.md 2026-10-28).
**Why:** Only 3.7 kB of budget was left, which blocked new features and the React 19 upgrade (#36).
**User input:** "yes watch it, then start on #39"

## 2026-11-04 — ESLint 10 and the React hooks rules 7 (#35)
**Decision:** `eslint` 9.39.5 → 10.14.0, `@eslint/js` 9 → 10.0.1 and `eslint-plugin-react-hooks` 5.2.0 → 7.1.1, in one PR. `eslint.config.js` needed no change. The plugin's new rules found 10 places; 9 are fixed and 1 is switched off on its line with a reason. Inputs that reset their draft when the value changes (number, VLAN, name, list options and the inventory tags cell) now share `useDraft` in `src/ui/form.tsx`, which resets while rendering instead of in an effect, so the old text is never shown for a frame. The share dialog derives "Copied" from the link last copied instead of resetting a flag in an effect. The outline keeps the last focused row in state instead of a ref written during render. The canvas updates its latest-view ref in an effect declared before the one that reads it. The canvas effect that merges the computed view into React Flow's node and edge state keeps its `setState`, with `eslint-disable-next-line react-hooks/set-state-in-effect`: React Flow owns that state (measured sizes, drag state), which is the external-system sync the rule allows for. `npm audit` shows 17 findings instead of 14 because the existing minimatch advisory (GHSA-g3hv-75wg-m249, dev-only, already reported through `typescript-eslint`) is now also counted under `eslint`, `@eslint/js` and `@eslint/config-array`; npm's suggested fix is a downgrade to ESLint 9, so it was left as it is.
**Why:** Major upgrades are done by hand since Dependabot was limited to minor and patch updates; this one was unblocked once the hooks plugin accepted ESLint 10.
**User input:** "merge #41, then start on #35"

## 2026-11-04 — Vite 8, Vitest 5 and @vitejs/plugin-react 6 (#38); React 19 parked (#36)
**Decision:** `vite` 5.4.21 → 8.3.5, `vitest` 2.1.9 → 5.1.0 and `@vitejs/plugin-react` 4.7.0 → 6.2.1, in one PR, plus `vite-node` 6.0.0 as a dev dependency. Vitest 2 had brought `vite-node` in, and `npx vite-node testresults/generate-evidence.ts` must keep running a pinned version. npm could not resolve the upgrade against the old lockfile, so only the old build-tool entries (Vite, Vitest, Rollup, esbuild and their helpers, 61 entries) were removed and resolved again; no other package changed version. Code changes: `vite.config.ts` uses `/// <reference types="vitest/config" />` (Vitest 5 dropped the old augmentation) and imports `./scripts/offline-plugin.ts` with its extension (Vite 8 warns otherwise; `tsconfig.json` gains `allowImportingTsExtensions`, allowed because of `noEmit`). **The bundle check changed:** Rolldown splits shared code into chunks that `index.html` preloads, and the old check measured only the first script named in `index.html`, which became a 0.2 kB icon chunk, so it would always have passed. `scripts/check-bundle.mjs` now adds up the entry and every `modulepreload` chunk. On `main` that gives the same 510.5 kB as before; with Vite 8 the startup is 499.2 kB in 16 files. The evidence generator gives byte-identical files in `testresults/samples/` with `failed: 0`. `npm audit` goes from 17 to 11 findings. **React 19 (#36)** was tried first and parked on a local branch: it adds about 77 kB raw and 22–23 kB gzipped (+14%) to the startup. That was 588.9 kB with Vite 5, and is 576.4 kB with Vite 8, still 1.4 kB over the 575 kB budget. It brings no user-facing gain for ReSecArc yet.
**Why:** Keep the build tools current while Dependabot handles only minor and patch updates, and see whether Vite 8 makes room for React 19.
**User input:** "Do what is best"; chose "Do #38 first, then decide" for React 19.

## 2026-11-05 — Prepare v0.5.1 "Faster start"
**Decision:** Version 0.5.1, a patch release: since v0.5.0 (`a0dccab`) `main` has fixes, a faster start and tooling upgrades, but no new features (docs/RELEASING.md: patch = fixes only). Included: the startup bundle from 571.3 kB to 499.2 kB (#42: zod and the project schema load on demand; #44: Vite 8), the `NODE_HEIGHT` test and the benchmark running last (#41), ESLint 10 and the React hooks rules 7 (#43), Vite 8, Vitest 5 and `@vitejs/plugin-react` 6 (#44), the Dependabot minor/patch updates (#23, #25), and Dependabot limited to minor and patch npm updates (#31). The README timeline gets `v0.5.1 Faster start` (checked to render with Mermaid 11). The release notes were drafted and checked against `main` at `529a2e5`; they wait for the owner's approval. The owner tags and publishes later from their own clone, since a cloud session cannot push tags.
**Why:** The owner asked to prepare the release now and run the release commands later, without their laptop.
**User input:** "Can you create the release and all those stuff now? ... I'll go and run the release command later."

## 2026-11-05 — Lane buttons on tablets and when zoomed out (#18, #19)
**Decision:** Both issues are about the lane label buttons (open a level tab, stack) and are fixed in one PR. Both were reproduced on `main` first: on a 1180 × 820 tablet the zoom and fit buttons covered L1's and L0's buttons after the site was framed, and zoomed out to 5 % the buttons were 2 px wide. **#18:** framing a site, and the Fit button, now give the left side enough padding to clear the zoom and fit buttons. The other sides keep the usual 10 %, so the lane labels never start underneath. The other corners were already taken (the legend top-right, the minimap bottom-right, and the L5 label top-left), so moving the controls was not an option. The framing uses `getViewportForBounds` with `setViewport`, because `fitBounds` is typed for a single padding number. **#19:** below 100 % zoom the buttons are drawn larger in canvas pixels, so they stay at least 24 px on screen (WCAG 2.5.8) and never smaller than their stylesheet size (44 px on touch screens). They never grow beyond 81 canvas px, the most a lane holds with its level and name (L4's name wraps onto two lines, so its label is 55 px, not 40), so below about 30 % zoom they shrink again (16 px on screen at 20 % instead of 5 px before) but never spill into the next lane. Hiding them there was tried and dropped: a wide site such as the 15-sensor test project is framed below 25 %, so the buttons vanished at its normal view (the level tab browser tests caught it). A first attempt used a CSS `transform: scale()` and a 44 px on-screen target on touch screens; measurements showed the buttons then spilled out of their lane at the tablet's normal zoom, so the size is set in layout pixels instead, letting the centred label column re-flow around them. New tests: `laneButtons.test.ts` (3), and browser tests for the controls on the tablet and for zooming out on desktop; both browser tests fail on `main`.
**Why:** The only open `bug` issue (#18), and the issue next to it (#19) is about the same buttons.
**User input:** "start working on other things and fixes" (recommended order: release, then #18 + #19).

## 2026-11-22 — Animated demo at the top of the README
**Decision:** The README now opens with a looping GIF, `docs/images/demo.gif`: the Riverbend demo plant, a link drawn from the office workstation (L4) straight to the pump station RTU (L1), the Security count going from 3 to 4 with the IEC 62443 communication violation, and the office → RTU attack path highlighted with its ATT&CK for ICS steps. It is about 19 s, 960 × 540 and under 1 MB. The static screenshot it replaces at the top moved under the chart in README section 3, "A tour of the screen". The GIF is recorded by a script, `e2e/readme-demo.ts` (`npm run readme:demo`, using the README Playwright config), like the screenshots, so it can be re-recorded after interface changes. For the recording only, it draws captions and a mouse pointer over the page, folds the device palette with its normal shortcut, and hides the minimap, which would otherwise cover the RTU where the demo ends. Frames come from Chrome's screencast (CDP) and `ffmpeg` builds the GIF with a palette made for it. Playwright's own video recording was not used because it needs a separate ffmpeg download (`playwright install ffmpeg`), which the cloud session's setup forbids; the screencast route needs only `ffmpeg` on the PATH. The frames were checked by eye before committing.
**Why:** A moving example shows what ReSecArc does faster than still screenshots: draw, get a finding, see the attack path.
**User input:** "put a small GIF kind of thing ... which shows some usage of the tool ... which keeps playing when the user opens the readme file."

## 2026-11-22 — Report names measured, not estimated (#40)
**Decision:** The static renderer (`siteSvg.ts`) now shortens device names, stub labels and area headings, and sizes label backgrounds, with an injectable `TextMeasure`. In the browser, the report and its print view pass `canvasTextMeasure()` (`src/export/measureText.ts`): a canvas `measureText` in the diagram's own font stack, with a cache. Where there is no canvas (unit tests, Node, `generate-evidence.ts`) the old estimate from the character count is used, so those outputs stay deterministic and the recorded evidence files don't change. `fit` now finds the longest start that fits with its ellipsis by halving the search, so any measure works. Port names keep the estimate, because they are drawn in the monospace font, which the measure doesn't cover. The clip on each device card stays, because a reader with other fonts than the machine that built the report may still see a name a little wider. Before the change, a device named "WWMM WMWM MW" rendered 132.8 px wide in its 116 px space (clipped), and a narrow name was cut short although it fitted; the new browser test checks both and fails on the previous code. draw.io is unaffected: it lays out its own text.
**Why:** Issue #40: long names were cut too early or clipped, in the report people share.
**User input:** "Take 40"

## 2026-11-24 — Drag palette items with a finger (#17)
**Decision:** On touch screens a palette item (a device kind or the text note) can now be dragged onto the canvas with a finger or pen, as well as tapped. HTML5 drag and drop, which the mouse uses, needs a mouse, so `src/ui/touchDrag.ts` adds pointer handlers for touch and pen only. A sideways slide of more than 12 px starts the drag; a mostly vertical one is left to the browser, which scrolls the palette (`touch-action: pan-y` on coarse pointers). While dragging, a copy of the item follows the finger. On release over the canvas, the hook dispatches an ordinary `drop` event whose `DataTransfer` carries the same type and data as a mouse drag, so the canvas's existing drop handler does the rest unchanged: the level and area from the drop point, level tabs, and notes only in the overview. No drop logic was duplicated. The click that can follow the lifted finger is swallowed, so one drag adds one device. Mouse dragging and tapping behave as before. Not covered: drawer mode below 900 px, where the palette covers the canvas; tap there. The new tablet browser tests drive real touch input through CDP: a PLC dragged into L2 lands in L2 under the finger, and a vertical swipe adds nothing. The drag test fails without the change.
**Why:** Issue #17: on tablets you could only tap to add, so you couldn't choose the level or the spot.
**User input:** chose "Merge #48, then #17".

## 2026-11-24 — draw.io: flows beside their links (#21)
**Decision:** In the draw.io export, each protocol flow drawn straight (no bend points, or merged onto a stack) now has fixed ends: `exitX`/`exitY` and `entryX`/`entryY` as fractions of its two cards, with `exitPerimeter=0` and `entryPerimeter=0`. They sit where the canvas draws the flow: the line between the cards' centres, shifted `FLOW_OFFSET` (9 px) to the left of its direction, the same normal as `routeBetween`, cut where it leaves each card. `routeBetween`'s own end points weren't used, because it shifts the whole box with the line, so its points can be up to 9 px off the real card edge. That doesn't show on the canvas, but draw.io would pin the flow inside or outside the card. A small `leaveCard` helper clips the shifted line at the real card instead. Links are left to draw.io as before, and flows with bend points keep their points. Known limit, now in README *Known limitations*: moving a device inside draw.io keeps the pinned ends relative to the card but doesn't recompute the offset. A unit test reads the pinned ends back from the XML and checks they're on each card's edge and 9 px to the correct side of the centre line. The demo export, before and after, was rendered with draw.io's own viewer script (viewer.diagrams.net): before, the Modbus flow from the filtration HMI to the PLC lay on its link; after, every straight flow runs beside its link. A check in the full app.diagrams.net editor is still worth doing once.
**Why:** Issue #21: flows hid their links in draw.io, and the workaround was hiding the flows layer.
**User input:** "then take up 21"

## 2026-11-25 — zod 4 (#53)
**Decision:** zod 3.25 → 4.6.7, which clears the only runtime `npm audit` finding: GHSA-mrhx-c7xc-m3w5, high, "Zod can exhaust memory while validating oversized constrained collections". ReSecArc validates untrusted input with many size-limited arrays (opened and merged files, share links, autosaves), so a crafted file could have frozen the tab that opened it. `npm audit --omit=dev` now reports 0. The schema needed one change: zod 4 wants the key type in `z.record`, so `fields` and flow `settings` became `z.record(z.string(), …)`. With one argument, the values came out as `unknown` and broke 22 type checks. All unit tests passed unchanged. Unknown keys are still dropped, the error paths users see are the same (for example `flows.0.port: Too big: expected number to be <=65535`), and every template and older file format still opens. The startup bundle is unchanged, because zod loads on demand since #39. The on-demand schema chunk grew from 58 kB to 94 kB (13.8 → 27 kB gzipped). zod 4's smaller "mini" API would rewrite every schema, so it wasn't used. The dev-only minimatch findings from the same issue remain (eslint and typescript-eslint dependencies).
**Why:** Issue #53, high priority: a runtime advisory on the code that checks untrusted files.

## 2026-11-25 — The tour card leaves the lane buttons clear (#52)
**Decision:** The first-run tour's first step points at the palette and placed its card just to the right of it, on the canvas's left edge, where the lane labels and their buttons are. At 1440 × 900 it covered L5's buttons, and at 1280 × 640 also L4's. `cardPosition` in `src/ui/Tour.tsx` now takes the lane buttons' positions and, if the card would cover any of them, moves the card right past them, provided it still fits on screen. The tour measures again whenever the canvas view moves, using a `MutationObserver` on React Flow's viewport, because the canvas frames the plant shortly after the project loads, and since #39 that happens asynchronously. An earlier version measured once after a fixed 450 ms and missed it. It measures the `.lane__button` elements themselves, not `.lane__actions`, which stretches across the whole lane. New browser tests at both sizes check that a click at every lane button's centre reaches the button while the tour is open; they failed on the previous code.
**Why:** Issue #52.
**User input:** "Go ahead and do the pending stuff ... resolve which you can already do, and merge the things which can be merged."

## 2026-11-25 — Finger drag from the palette drawer (#51)
**Decision:** Below 900 px the palette is a drawer over the canvas, so a finger drag from it (#17) had nowhere to drop under the drawer. Now `touchDrag.ts` puts a `touch-dragging` class on `<body>` while a finger drags a palette item. In the narrow layout that slides the open palette drawer off screen at once, with no transition, so the canvas under it is ready however quickly the finger moves. The drawer stays drawn, so the dragged item keeps its pointer. The drop target is found before the class is removed, since removing it slides the drawer back. After a drop on the canvas the hook sends `resecarc:palette-drop` on `window`, and `App.tsx` closes the drawer so the new device is in view. If the finger lifts anywhere else, the drawer comes back. A tablet browser test at 820 × 1180 drags a PLC to a spot the open drawer covers: it fails without the change and passes with it. The test drag starts sideways and then moves to the spot, because a mostly vertical slide is deliberately left to scroll the palette.
**Why:** Issue #51, a limitation left from #17.
**User input:** "Go ahead and do the pending stuff ... resolve which you can already do, and merge the things which can be merged."

## 2026-11-25 — A size limit on opened and merged files (#60)
**Decision:** Open and Merge now refuse a project file over 50 MB (`MAX_PROJECT_FILE_BYTES` and `fileTooLarge` in `src/model/fileFormat.ts`). The check runs on `file.size` **before** the file is read, so a huge or crafted file never ties up the tab with reading, `JSON.parse` and validation. The error is worded like the broken-file one: "Could not open huge.json: huge.json is 51 MB, larger than the 50 MB a project file can be." The current design is left as it was. 50 MB is far above any real design: a 1,000-device project is about 1 MB. Share links keep their own 8 MB cap. The limit sits in `fileFormat.ts`, not `io.ts`, so the startup Open path can check it without loading the validator. CSV imports aren't capped, because CSV files are small and parsed row by row; they can be added if needed. Tests: one unit test for the message and limit, and browser tests for Open and Merge. The browser tests write a just-over-50 MB file to disk, because Playwright won't pass a larger in-memory buffer; both failed without the change.
**Why:** Issue #60, a cheap guard suggested in #53 next to the zod 4 fix.
**User input:** "start working on them and set a timer ... to pick it up after the session resets"

## 2026-11-25 — Dev-only minimatch audit findings cleared (#59)
**Decision:** Ran `npm audit fix`, which made no breaking changes. It moved eslint 10.14.0 → 10.15.0 and typescript-eslint 8.72.1 → 8.74.0, which now depend on minimatch 11.0.9 instead of 10.2.6. `npm audit` now reports 0 findings, down from 9 moderate. Only `package-lock.json` changes; `package.json` ranges already allowed these versions, and nothing shipped to users changes (all dev dependencies). Lint was checked to still catch problems: a file with a conditional hook and an `any` gave both errors (`react-hooks/rules-of-hooks`, `@typescript-eslint/no-explicit-any`). `npm run ci` is clean. The commit sits on the #60 PR (#61) because this session can push to only one branch.
**Why:** Issue #59. Fixed upstream releases are now out, so no override is needed.
**User input:** "start working on them and set a timer ... to pick it up after the session resets"

## 2026-11-26 — React 19 (#36)
**Decision:**
- **Upgrade:** `react` and `react-dom` 18.3.1 → 19.3.1, `@types/react` 19.3.3 and `@types/react-dom` 19.3.0, in one PR. `@xyflow/react` stays at 12.12.0: 12.12.1 brought newer d3 packages that cost about 5 kB at startup and fixed nothing here. The types needed no code changes.
- **Bundle:** react-dom 19 is about 70 kB larger, which put the startup bundle at 579.2 kB, over the 575 kB budget. Following the 2026-10-28 rule (load on demand rather than raise the budget), the device, link and flow editors moved from `Inspector.tsx` into `src/ui/inspector/ItemInspectors.tsx`. It loads the first time one of them is selected, behind the panel's existing Suspense fallback. The firewall rule table now loads from there. Startup is now 567.6 kB in 17 files, leaving 7.4 kB. That is little room: the next feature that needs startup code will have to move something else out first, or ask the owner about the budget.
- **Canvas selection:** React 19 exposed a loop. When the diagram opened with something already selected (Show on diagram from the inventory, or going back from the outline), React Flow's `onSelectionChange` arrived a commit late, carrying the previous selection. The canvas took it, React Flow then reported the newer one, and the selection flipped until React stopped with "Maximum update depth exceeded" (error #185). Seven browser tests caught it: the a11y scans, port names and connecting from the properties panel. The handler now reads the selection from React Flow's current store state, not from the snapshot the event carries, so a late report matches what is shown and changes nothing. Upgrading React Flow to 12.12.1 did not fix it.
- **Checks:** `npm run ci` and all 94 browser tests pass, including the axe scans, the tablet project and the 1,000-device benchmark.
**Why:** Issue #36. The owner chose it as the next item.
**User input:** "Ask whatever permissions you want and then get it approved and go on working it." The owner picked "#36 React 19", and agreed that PRs may be merged once green ("Yes, merge when green").

## 2026-11-26 — Prepare v0.5.2 "Touch and polish"
**Decision:** Version 0.5.2, a patch release. Since v0.5.1 (`cba6f54`), `main` has fixes, touch support for the palette, dependency upgrades and README media, but no new modelling or analysis features.
- **Touch:**
  - finger drag from the palette (#17, PR #49);
  - finger drag from the palette drawer below 900 px (#51, PR #58);
  - lane buttons on tablets and when zoomed out (#18, #19, PR #46);
  - the first-run tour card kept clear of the lane buttons (#52, PR #57).
- **Output:**
  - report device names measured rather than estimated (#40, PR #48);
  - draw.io flows drawn beside their links (#21, PR #55).
- **Safety:** project files over 50 MB refused before reading (#60, PR #61).
- **Dependencies:** zod 4 (#53, PR #56), clearing the runtime advisory; React 19 (#36, PR #62); the dev-only minimatch advisories cleared (#59, PR #61).
- **README:** an animated demo GIF (PR #47) and retaken screenshots (PR #54).

The README timeline gets `v0.5.2 Touch and polish`. The notes are checked against `main` at `d98f6b3` and wait for the owner's approval. The owner tags and publishes from their own clone, v0.5.1 first.
**Why:** The owner chose "Prepare v0.5.2" once the merged work made a release worthwhile.
**User input:** "Prepare v0.5.2 (Recommended)", and "Yes, merge when green" for PRs. Tags and publishing stay with the owner.

## 2026-11-26 — v0.5.2 merged; publishing left for later
**Decision:** The owner approved the v0.5.2 notes, and the version PR #63 was merged once green (merge commit `056b3c0`). The owner will tag and publish v0.5.1 and v0.5.2 later from their own clone. So that the approved notes survive the cloud session, they are kept in `docs/release-notes/` (`docs/RELEASING.md` otherwise says to keep notes outside the repository unless the owner wants them kept). The exact commands are under "Owner to-do" at the top of `PROJECT_STATUS.md`, with the other owner checks.
**Why:** The owner wants to publish later and be handed the full list of their steps when they ask.
**User input:** "I approve the notes and go ahead and merge it once the checks are green." "Can I do this publish step later? ... when I'm gonna ask for these steps ... you give everything that has to be done till now."

## 2026-11-26 — IPv6 in the IP plan (#20)
**Decision:**
- **Format:** No file format change. Device addresses and network subnets were already free text, so `SCHEMA_VERSION` stays and older files open as before.
- **One code path:** `src/model/ipam.ts` now parses an address into `{ family: 4 | 6, value: bigint }` and a subnet into `{ family, base, prefix }`, so IPv4 and IPv6 share every check: invalid, duplicate, outside every planned network, reserved address, zone mismatch, host bits set in a subnet, and overlapping subnets. An IPv6 address matches only IPv6 networks, and the reverse.
- **Accepted forms:** `parseIpv6` takes `::` compression, any letter case and an IPv4 tail. It rejects zone ids (`%eth0`), which are link-local interface hints rather than plan addresses.
- **Canonical form:** addresses are compared after formatting to RFC 5952, so differently written forms of one address count as a duplicate. The warning shows the canonical form.
- **Reserved addresses:** for IPv6 this is the subnet-router anycast address (all host bits zero, RFC 4291), except in /127 and /128 (RFC 6164). IPv4 keeps network and broadcast, except in /31 and /32.
- **Counts and sorting:** "usable addresses" is now an exact BigInt, so a /64 shows 18,446,744,073,709,551,615. The sort key is a BigInt that puts IPv4 first, then IPv6, then invalid text. CSV export uses `compareAddresses`.
- **Suggestions:** "Add network" still suggests the next free IPv4 /24, ignoring IPv6 networks.
- **Tests and bundle:** 6 new unit tests and 1 new browser test. The startup bundle grows 1.7 kB, to 569.3 kB of 575 kB.
**Why:** Issue #20. The approach was posted on the issue before building.
**User input:** The owner chose "Yes, add IPv6 (Recommended)": full IPv6 with the same checks in the table, CSV and report, stopping to ask if a file format change were needed. None was.

## 2026-11-26 — The toolbar fits at 1280 px with a More menu (#16)
**Decision:**
- **More menu:** snap to grid, the edit history and the theme and text size move into a new **More** menu (`src/ui/MoreMenu.tsx`). Snap to grid is a toggle row showing On/Off. Edit history and Theme and text size are sections that open inside the menu (the existing `HistoryMenu` and `DisplayMenu`, restyled as inline sections). The "Show the edit history…" command opens More at the history.
- **Connection type stays on the toolbar.** The owner chose this when asked, because it is used on every connection and its active mode must stay visible. Below 1920 px its buttons read **Link** and **Flow**, keeping "Network link" and "Protocol flow" as their accessible names, which satisfies WCAG 2.5.3.
- **Breakpoints:**
  - The project name, the "Connect as" label and the Ctrl K hint now need 1920 px. They used to appear from 1601 px, where the brand was cut and "Connect as" wrapped.
  - Up to 1440 px the toolbar gap and button padding are a little smaller.
  - Below 1280 px the button words are hidden visually as before, and the brand name is hidden, since the logo alone reads better than "R…".
- **Result:** from 1280 px up, the toolbar shows ReSecArc, Find, Link, Flow, Security, New, Open, Save, Export and More on one 48 px row without overflow. This was checked at 1280, 1366, 1440, 1600, 1700, 1919 and 1920 px, and a browser test checks it at 1280 px.
- **Canvas bar:** Tidy and View keep their icon-only form below 1600 px. Showing their words squeezed the site tab to "M" at 1366 px. The canvas bar's own crowding is filed as #66.
**Why:** Issue #16.
**User input:** The owner chose "More menu (Recommended)". Asked again about the connection type, they chose "Keep it visible, shorter (Recommended)".

## 2026-11-27 — Standing rule: resume automatically after usage-limit pauses
**Decision:** CLAUDE.md "Working rules" now includes the owner's auto-resume rule. At the start of multi-step work, a session schedules a one-shot resume at now + 5 h 30 min, plus a backup 2 hours later. The messages are self-contained. Work in progress is pushed before long steps. A resume reads notifications, checks git and continues without asking again. The resume tasks are deleted when the work is done. This replaces the recurring every-2-hours resume tasks used so far.
**Why:** The owner often hits the usage limit overnight. The limit resets about 5 hours after it starts, so work should carry on without them typing "continue".
**User input:** "STANDING RULE: auto-resume after usage-limit pauses (apply for the rest of this session, without me asking again) ... If the repo has a CLAUDE.md, add this rule there under 'Working rules'."

## 2026-11-27 — Menus close on Escape and on a click outside (#69)
**Decision:**
- **The gap:** found in the find-and-fix audit. The `<details>` menus (Export, More with its two sections, View/layers and the filter chips) stayed open after Escape and after a click elsewhere.
- **The fix:** `src/ui/useMenuDismiss.ts`, used once in `App`, handles every `details.menu` and `details.filter`:
  - Escape closes the innermost open menu (the one holding focus, else the innermost) and returns focus to its summary.
  - That Escape is stopped, so it doesn't also clear the selection or reach other handlers.
  - A pointer press outside an open top-level menu closes it, and presses inside keep it open.
  - Sections inside More (Edit history, Theme and text size) aren't closed by a press elsewhere in More. The first version did that, and the shrinking history moved the next section before the click landed; the #16 toolbar test caught it. They close with Escape or with More.
- **Test:** a browser test covers the three toolbar/canvas menus, More's nested sections and the selection being kept. It fails without the hook.
- **Rest of the audit:** using the app on the dev build (properties, IPv6 address, inventory and IP plan, outline, Security and attack paths, More, Display, Export and share, New, help) showed no console errors or warnings.
**Why:** WAI-ARIA disclosure and menu patterns. Keyboard users expect Escape to close a menu, and an open menu shouldn't cover the work after a click elsewhere.
**User input:** The owner chose "Yes, find and fix": file issues for what is found, fix the clear ones and merge each when green.

## 2026-11-27 — Edit history "(now)" contrast (#71)
**Decision:** On the highlighted current step of the edit history, the "(now)" label now takes the step's own text colour, at normal weight, instead of the muted grey. axe had reported color-contrast (WCAG 1.4.3, serious) for it in the light and dark themes. The a11y browser tests now also scan the More menu with Edit history and Theme and text size open, in all three themes. The device IP field's placeholder now also gives an IPv6 example (`e.g. 10.0.0.10 or 2001:db8::10`), following #20.
Also fixed: a flaky tablet browser test ("a palette item dragged with a finger lands on the level it is dropped on", #17), which failed about half the time locally on `main`. The cause was in the test: it measured the L2 lane while the canvas was still animating its first framing. The lane then moved 60–150 px, so the finger either missed it or travelled more down than sideways, which the palette correctly treats as a scroll. The test now waits for the canvas to settle (`canvasSettled`) and passed 10 of 10 runs. Since other tests also measure positions right after opening (bend points, a locked device), `openApp` in `e2e/helpers.ts` now waits for the canvas to settle too, so every test starts from a still canvas. The browser suite takes about 0.3 s longer per test (2.6 → 2.9 min locally).
**Why:** Found in the find-and-fix audit with an axe scan of the open More menu. The existing scans never opened the history list.
**User input:** The owner chose "Yes, find and fix".

## 2026-11-27 — The canvas bar keeps the current site tab; one Filter menu below 1440 px (#66)
**Decision:**
- **Site tabs:** the current site's tab is never squeezed out. `SiteTabs` sets the tab list's minimum width to the active tab's width, and the nav's minimum to that plus the add and merge buttons; the other tabs scroll inside the list. The active tab is sticky, so it stays in view while the list scrolls. Site names are cut at 120 px with an ellipsis.
- **Filters:** below 1440 px the Zone, Type, Level, Protocol (and Tag) chips are replaced by one **Filter** menu with a section (fieldset) per kind and a total count. At 1440 px and up the chips are shown as before.
- **View switch:** below 1280 px the Diagram, Inventory and Outline buttons show only their icons, with tooltips. Their names stay for screen readers, as with the toolbar words.
- **Result:** no overflow at 1000, 1100, 1180 (the tablet width), 1280, 1366, 1440 and 1600 px, and the current tab is shown at every width. Before, the tab vanished at 1280 px and the bar overflowed by 28 px at 1100 px. A browser test checks this at 1280 px with three sites and a long site name, plus the Filter menu.
- **Bundle:** startup is 572.0 kB of 575 kB (+1.3 kB). The next feature that needs startup code must move something out first, or ask the owner.
**Why:** Issue #66, found while fixing #16.
**User input:** Asked in the Needs You inbox to choose between a minimum width for the active tab (a), one Filter menu (b) or a wrapping bar (c), the owner answered "Do the thing that you recommend to be done". The recommendation was (a) with (b), since (a) alone would push the chips off the bar at 1280 px.

## 2026-11-30 — Room in the startup bundle (#74)
**Decision:** The startup bundle goes from 572.0 kB to **558.9 kB** of the 575 kB budget, leaving 16.1 kB, by loading three things on demand:
- **Tidy layout:** `model/layout.ts` loads on first Tidy (`tidyOpenSite` imports it). The palette's `freeSpotInLane`, `rowY` and the lane constants move to the new `model/placement.ts`, which `layout.ts` re-exports so tests and `levelLayout.ts` are unchanged.
- **IP plan code:** the Networks section of the project panel is now `lazy()`, so `model/ipam.ts` loads with it. The address hooks (`useAddressReport`, `useLinkIssues` and their caches) move from `store/derived.ts` to the new `store/addressing.ts`, used only by panels that already load on demand. `parseVlans`, which forms need, moves to the new `model/vlans.ts`, re-exported from `ipam.ts`.
- **Share-link decoder:** `model/share.ts` loads only when the address has a `share=` fragment.

The only visible difference is that the Networks section appears a moment after the panel. The suite (269 unit, 99 local browser tests) passes unchanged, including the IPv6 network test and the share-link tests.
**Why:** At 572 kB almost any startup change would fail the budget, and the device CSV import comes next. The 2026-10-28 rule says to make room by loading on demand rather than raising the budget.
**User input:** On 2026-11-30 the owner chose all four suggested items: "Make bundle room", "Import devices from CSV", "Another audit round" and "Prepare v0.6.0 release".

## 2026-11-30 — Device CSV import can update existing devices (#76)
**Decision:** The Import devices dialog has a new option, **Update devices that already exist on this site (matched by name)**, on by default. A valid row whose name matches a device on the same site updates that device:
- **What changes:** kind, level, zone, criticality, the asset fields, notes, tags and custom fields. A column that is in the file replaces the value, and an empty cell clears it. A column that isn't in the file keeps the device's value.
- **What stays:** position, links, flows, ports, services and the lock. A new level moves the device into that lane with `moveDevice`, keeping its x, and clears its level-tab position.
- **Skipped rows:** a different type, since an import doesn't change a device's type (a type change would affect services and firewall rules), and a name that several devices on the site share. Both are skipped with the reason.
- **New rows:** rows that match nothing are added as before. The preview reads "N devices ready to import (A new, U updated)".
- **Option off:** the old behaviour, every row added.

Unchanged rows still count as "updated" (nothing is compared). The import is one undoable step, as before.
**Why:** Re-importing an edited device export, the obvious spreadsheet round trip, used to duplicate every device. The suggested feature "Import devices from CSV" turned out to exist already; this was the real gap.
**User input:** The owner chose "Add 'update existing' (Recommended)".

## 2026-11-30 — Prepare v0.6.0 "IPv6 and a tidier workspace"
**Decision:** Version 0.6.0, a minor release, because IPv6 in the IP plan and updating devices on CSV import are new features. It covers what was merged after v0.5.2 (`056b3c0`):
- IPv6 (#20, PR #65);
- the toolbar More menu (#16, PR #67);
- menus closing on Escape and outside clicks (#69, PR #70);
- the history contrast fix and steadier browser tests (#71, PR #72);
- the canvas bar (#66, PR #73);
- bundle room (#74, PR #75);
- device CSV import updating existing devices (#76, PR #77);
- plus the records and CLAUDE.md rule PRs #64 and #68.

Changes made for this release:
- `package.json` is 0.6.0, and the README timeline gets `v0.6 IPv6 and a tidier workspace`.
- The notes are in `docs/release-notes/v0.6.0.md`. They were checked against `main` at `0821121`: 272 unit and 101 browser tests, and a startup bundle of 558.9 kB.
- The owner approves the notes and says when to merge the version PR, as docs/RELEASING.md asks.
- The tags come from the owner's clone: v0.5.1, then v0.5.2 (not Latest, if v0.6.0 follows straight after), then v0.6.0 as Latest.
**Why:** The owner chose "Prepare v0.6.0 release" on 2026-11-30.
**User input:** "Prepare v0.6.0 release" (with the other three suggested items).

## 2026-12-01 — v0.6.0 notes approved; version PR #78 merged
**Decision:** The owner approved the v0.6.0 release notes, after the Copilot wording fixes (1280 px fit, the steadied test, the status date). The version PR #78 was merged once `ci` and `e2e` were green, as merge commit `5cce703`. The Vercel preview had failed only because of the free plan's daily deployment limit. The Owner to-do in PROJECT_STATUS.md now names `5cce703` as the v0.6.0 tag target. The order is unchanged: v0.5.1 (`cba6f54`), v0.5.2 (`056b3c0`, not Latest), then v0.6.0 (`5cce703`) as Latest, all from the owner's clone.
**Why:** docs/RELEASING.md: the owner approves the notes and says when to merge the version PR.
**User input:** Answered "Yes" in the Needs You inbox to "Approve the v0.6.0 release notes and merge version PR #78?".

## 2026-12-01 — cross-spawn critical advisory cleared (#83)
**Decision:** `npm audit fix` moves `cross-spawn` from 7.0.6 to 7.1.2. This is GHSA-ghv9-86vm-4v8m, a critical command-injection bug on Windows when spawning batch files. The package comes in only through eslint (a dev dependency), whose `^7.0.6` range allows 7.1.2, so only the lockfile changes. `npm audit` now reports 0 vulnerabilities. Dependabot's grouped PR #79 doesn't include this. The PROJECT_STATUS.md date moves to 2026-12-01, as Copilot asked on #80.
**Why:** GitHub flagged 2 critical alerts on the default branch when #80 was pushed. Nothing shipped to users is affected, but contributors run eslint.
**User input:** The owner's standing request: find and fix issues, and merge PRs that fit the agreed direction once green.

## 2026-12-01 — Dependabot PRs #79 and #81 merged
**Decision:** With the owner's go-ahead, merged Dependabot's grouped minor and patch updates (#79; 11 packages: React Flow 12.12.1, Vite 8.4, Vitest 5.1.2, ESLint 10.16, Playwright 1.65.1, zustand 5.1, lucide-react 1.82 and others) and the `cross-spawn` 7.1.2 security bump for the separate `video/` project (#81). Both had green `ci` and `e2e`. After them:
- `npm run ci` and all 100 local browser tests pass.
- Vite 8.4 bundles the startup code into one file, now 562.0 kB of the 575 kB budget (558.9 kB before, in 11 files), so 13 kB is left.
- Dependabot's #82 duplicates #84 for the app, and should close itself once #84 is on `main`.
**Why:** It keeps the toolchain current and clears the second critical alert (in `video/`).
**User input:** "Merge #81 (video)" and "Merge #79 (11 updates)".

## 2026-12-01 — Dependency and security upkeep once a month, in one PR
**Decision:** Feature and fix work keeps shipping as several PRs whenever there is work. Dependency updates and security advisories are handled once a month, in **one** PR:
- **Scheduled task:** "ReSecArc monthly dependency and security review" (new session each run, phone notification) runs on the 2nd of each month at 10:17 IST. That is the day after Dependabot's monthly grouped PRs open on the 1st.
- **What it does:** it runs `npm audit` on the app and `video/`, folds every open Dependabot PR plus fixes for any advisories into one branch, and runs `npm run ci` and the full browser suite. It then opens one PR, "Monthly dependency and security review YYYY-MM", merges it when `ci` and `e2e` are green, under the owner's standing approval now written into the CLAUDE.md Git rule, and closes the Dependabot PRs it replaced. Semver-major upgrades of react, typescript, eslint and vite stay out; they get their own issues.
- **Rules:** CLAUDE.md "Working rules" records this. Between runs, Dependabot PRs wait for the review unless the owner asks, or a critical advisory affects code shipped to users.
- **Owner setting:** "Dependabot security updates" should be turned off in the repository settings, so mid-month security PRs stop. This session can't change that setting (the API is blocked here), so it's in the Owner to-do. Until then, the review folds in any security PRs Dependabot opens. Dependabot's version-update schedule (monthly, grouped minor/patch, majors ignored) stays as it is.
**Why:** On 2026-12-01 Dependabot opened three PRs in a day (#79, #81, #82). The owner wants this upkeep batched, while feature work keeps its pace.
**User input:** "Whenever I like to continue whatever I am doing right now. But for security review, you can do that one PR per month. But for this one, you do currently as we are doing, shipping multiple PRs." The owner then chose "Monthly review task (Recommended)".

## 2026-12-01 — CLAUDE.md Git rule records the standing merge approval
**Decision:** The CLAUDE.md Git rule used to say a PR is merged only when "the owner says so". It now records the owner's standing approval to merge PRs a session opens, once `ci` and `e2e` are green and the PR follows agreed plans and decisions. These still wait for the owner's go-ahead: version PRs (docs/RELEASING.md), changes of direction or design choices not yet agreed, and PRs opened by others (for example Dependabot). The monthly dependency and security review merges under this approval.
**Why:** Copilot's review of #85 pointed out that the monthly review's automatic merge contradicted the old wording. The wording lagged behind what the owner had already approved.
**User input:** 2026-11-26: "Yes, merge when green". 2026-11-30: "don't forget to merge any PRs that you create, which can be merged which won't affect our upcoming future plans or previously decided things or preferences". 2026-12-01: the monthly review task, which merges its PR when green.
