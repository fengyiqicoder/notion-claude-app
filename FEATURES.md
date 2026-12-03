# Notion AI Alt: feature map

Target: Notion (web and desktop), single user. Sources: Mobbin `web/0032_notion-web-*` (602 screens, 146 named flows; flow names quoted below), the owner's signed-in Notion web and desktop apps observed on 2026-11-30 (layout only; newer than Mobbin and wins where they differ), Notion's help centre (keyboard and Markdown shortcuts, "Export all workspace content", zh-CN pages for Chinese terms). Migration tier **C** (export package).

**Split rule (owner, final, 2026-11-30):** 100% of Notion's layout; "many users + frequent" controls run as code, everything else is carried out by AI behind the same control (quadrant method, below); cloud features get a local equivalent; server/other-people features are REMOVED from the interface (owner rule 2026-11-30); plus a first-level "Ask AI" chat button in the page top bar.

Implementations: **CODE** hand-built · **AI** a prepared Ask AI request through the tools (one undo step, verified summary, honest failure) · **LOCAL** on-device equivalent in the same slot · **REMOVED** needs the network, a server or other people, so it is not in the interface at all (owner rule 2026-11-30; the row stays so the inventory still covers 100% of Notion).

Ask AI tools: `search`, `read_page`, `read_database`, `apply` (typed op batch: `create_page`, `set_page`, `trash_page`, `restore_page`, `duplicate_page`, `append`, `insert`, `set_content`, `update_block`, `update_blocks`, `delete_blocks`, `move_blocks`, `sort_blocks`, `replace_text`, `create_database`, `add_property`, `update_property`, `delete_property`, `add_rows`, `update_rows`, `delete_rows`, `add_view`, `update_view`, `delete_view`). One request = one undo step; the change summary is computed from the ops that returned ok (inline: from a before/after diff of the page), never from Claude's words.

## Typical tasks and walkthroughs

Evidence for the list: Notion's starter page ("Get going in just a few steps": pages, blocks, slash commands, databases, AI), the templates it promotes (meeting notes, to-do, project tracker, reading list, journal, wiki), the sidebar's top entries (New page, New chat, Library, search), and the most populated Mobbin flows ("Creating a page", "Formatting a text", "Creating a database", "Switching layouts", "Filtering/Sorting a database", "Searching Notion", "Chatting with AI", "Export a page", "Trash").

| # | Task | Walkthrough (launch → saved result): every operation touched | Here |
|---|---|---|---|
| T1 | Write a note or doc | Launch (last page) → sidebar New page (or ⌘N, or "+" on a tree row) → type title → Enter → type; `/` menu for heading, list, to-do, toggle, callout, quote, divider, code, table, image, sub-page; Markdown shortcuts (`#`, `-`, `1.`, `[]`, `>`); select text → toolbar bold/italic/link/colour/turn into; drag ⋮⋮ to reorder; Tab nests; ⌘Z; icon / cover; autosave ("Edited just now") | All CODE, same places and keys |
| T2 | Keep a to-do list | New page or To-do template → `[]` items → click checkbox / ⌘Enter → ⌘⇧↑↓ or drag to reorder → delete checked items | CODE; "delete all checked" → AI (`delete_blocks where checked`) |
| T3 | Track a project in a database | New page menu → Database (or `/table`, or template) → rename properties, add Status/Date/Select → "+ New page" rows → type in cells → add Board view → drag cards between columns → filter, sort, group → open a row as a page → AI autofill a column | CODE for all; bulk edits by filter, formulas → AI |
| T4 | Find something again | ⌘K "Search or ask" → recents first → type → results with path and preview → Enter / ⌘Enter new tab; or Library (Recents, Favorites); or Home "Recently visited"; or sidebar tree | CODE; "find pages where I wrote about X and summarise" → AI |
| T5 | Organise the workspace | Sidebar tree: drag to nest/reorder, "…" → Duplicate / Rename / Move to / Delete; ☆ Favorite; page "…" → Move to, Lock, Move to Trash; Trash → Restore / Delete forever; tabs ⌘T ⌘W | CODE; reorganise many pages by description → AI (`search`, `set_page`) |
| T6 | Write, rewrite or ask with AI | "Ask AI" chip / `/ai` / ⌘J in a block → prompt or menu item → Writing… (Stop) → review → Accept / Discard / Try again / Continue in chat; select text → toolbar "Ask AI" → Improve / Shorter / Translate…; New chat ⌘J (full page) or the AI button (beside the page); ⌘K "Ask AI: …" | CODE entries, Claude does the work |
| T7 | Meeting notes | New page menu → Meeting notes (or empty-page chip / template) → agenda, notes, action items → check items → Export / Copy contents to send | CODE; summarise / pull action items → AI; recording and transcription: NO (no audio capture) |
| T8 | Move data in and out | Settings → Import (Notion export zip, Markdown, CSV, HTML) → summary with counts; page "…" → Export (Markdown, HTML, PDF); Settings → Export all workspace content; backup / restore | CODE |

## Control inventory (one row per Notion control, same place and order)

Rule (owner, final, 2026-11-30): 100% of the layout; commonly used features run as code, uncommonly used ones are carried out by AI behind the same control; plus a first-level chat button. "Commonly used" is decided by the **quadrant method**: users (many / few) × frequency (frequent / occasional). Only **many + frequent** is CODE; the other quadrants are AI. **Filter first:** what AI cannot do is CODE regardless (continuous manipulation and typing, pickers you must see, exact file output, live modes). Controls that were already hand-built stay CODE ("kept"). Cloud features get a LOCAL equivalent; server / other-people features are REMOVED from the interface (owner rule 2026-11-30), with one REMOVED row each here.

Inventory sources: NOTION_WEB_LIVE.md and NOTION_DESKTOP_LIVE.md Part 2 (live, 2026-11-30), Mobbin `0032_notion-web`. Evidence codes: **D** on the default screen, **X** needs a menu/expanding, **$** paid in Notion, **T1–T8** on a typical-task path (above), **n/doc** times used while making one document. Users: M many / F few. Frequency: Fr frequent / Oc occasional. Quadrant: **MF** many+frequent, **MO** many+occasional, **FF** few+frequent, **FO** few+occasional.

| Place | Control | Users | Freq | Evidence | Quadrant | Implementation |
|---|---|---|---|---|---|---|
| Tab bar | Back · Forward | M | Fr | D, T4, many/session | MF | CODE |
| Tab bar | Tabs · + · ⌘T ⌘W ⌘⇧T · Ctrl+Tab · ⌘-click | M | Fr | D (desktop), T4 T5 | MF | CODE |
| Sidebar top | Close sidebar ⌘\\ | M | Oc | D | MO | CODE (filter: layout toggle, no decision) |
| Sidebar top | Inbox | M | Oc | D | MO | REMOVED (other people: notifications from others) |
| Sidebar top | New page (compose) | M | Fr | D, T1, 1/doc | MF | CODE |
| Sidebar | Search or ask ⌘K | M | Fr | D, T4, several/session | MF | CODE (typing + pick; "Ask AI: …" row → AI) |
| Search ⌘K | Filter chips: Created by | F | Oc | X | FO | REMOVED (people filter: one author here) |
| Search ⌘K | Filter chips: In · Filter | F | Oc | X | FO | CODE (QA 2026-11-30): In = a page and everything inside it (searchable page list, "Anywhere" clears); Filter = Type (Pages / Databases) and Last edited (Today / Past 7 days / Past 30 days), "Clear filters" |
| Sidebar tabs | Home | M | Fr | D | MF | CODE |
| Sidebar tabs | Chat | M | Oc | D | MO | CODE (kept) → chat is AI |
| Sidebar tabs | Meetings | F | Oc | D, $ (AI Notetaker) | FO | LOCAL: meeting-notes pages; recording NO |
| Home tab | New page ▸ Page · Chat · AI Notetaker · Database | M | Fr | D, T1 T3 T7 | MF | CODE; "AI Notetaker" is shown as "Meeting notes" (it only makes a local meeting-notes page; Notion's AI Notetaker records audio, which cannot work here) |
| Home tab | New chat ⌘J | M | Oc | D, T6 | MO | AI (full-page chat) |
| Home tab | Library | M | Oc | D, T4 | MO | CODE (kept) |
| Home tab | Upcoming events | M | Oc | D | MO | LOCAL: dated rows from your databases |
| Home tab | Shared · Start collaborating | M | Oc | D | MO | REMOVED (other people) |
| Home tab | Favorites · Private tree · Add new · row "+" · drag | M | Fr | D, T1 T5, dozens/session | MF | CODE |
| Chat tab | New chat · history | M | Oc | X | MO | AI (history kept on device) |
| Chat tab | Agents | F | Oc | X, $ | FO | REMOVED (server, background runs) |
| Sidebar bottom | Customize sidebar | F | Oc | D | FO | CODE (filter: visible on/off choice) |
| Workspace menu | Plan line · Upgrade | M | Oc | X | MO | LOCAL "Saved on this device" · Upgrade REMOVED (billing) |
| Workspace menu | Settings | M | Oc | X | MO | CODE (filter: pickers) |
| Workspace menu | Invite members · Add account · Log out | M | Oc | X | MO | REMOVED (other people / accounts) |
| Workspace menu | New workspace | F | Oc | X | FO | LOCAL: backup + restore another |
| Help | Documentation · Get support · What's new? | F | Oc | D icon, X | FO | LOCAL Welcome page · Get support and What's new? REMOVED (server) |
| Apps grid | Library · Trash | M | Oc | X, T5 | MO | CODE (kept) |
| Apps grid | AI Meeting Notes · Skills · Marketplace | F | Oc | X, $ | FO | LOCAL: "Meeting notes" (opens the Meetings tab: your meeting-notes pages) · custom instructions · templates |
| Apps grid | My Tasks | F | Oc | X | FO | AI: lists open to-dos and tasks with links |
| Sidebar row … | Add to Favorites · Duplicate · Rename · Move to · Move to Trash | M | Fr | X, T5 | MF | CODE |
| Sidebar row … | Available offline | F | Oc | X | FO | REMOVED (offline caching of cloud pages; everything is local) |
| Sidebar row … | Copy link | M | Oc | X | MO | LOCAL: in-app link |
| Sidebar row … | Turn into wiki | F | Oc | X, $ | FO | REMOVED (team feature) |
| Sidebar row … | Open in new tab · new window · side peek | F | Oc | X | FO | CODE (kept; window/peek → new tab / page) |
| Page top bar | Breadcrumb (current = rename popover) | M | Fr | D, T5 | MF | CODE |
| Page top bar | 🔒 Private ▾ | M | Oc | D | MO | LOCAL: "stored on this computer", export, backup |
| Page top bar | Share | M | Oc | D, T7 T8 | MO | LOCAL: export / copy (filter: exact file output) |
| Page top bar | **Ask AI (first-level chat)** | — | — | owner rule 4 | — | AI: panel beside the page, knows page + selection, ⌘J |
| Page top bar | ☆ Favorite · Edited … | M | Fr | D, T5 | MF | CODE |
| Page top bar | … (Actions) | M | Fr | D | MF | CODE (menu) |
| Page hover | Add icon · Add cover | M | Oc | D on hover, T1, 1/doc | MO | CODE (filter: pickers) |
| Page hover | Add comment | M | Oc | D on hover | MO | REMOVED (other people) |
| Page … | Copy link | M | Oc | X | MO | LOCAL: in-app link `[Title](page:id)` |
| Page … | Copy page contents · Duplicate · Move to | M | Oc | X, T5 T7 | MO | CODE (kept) |
| Page … | Version history | F | Oc | X, $ (long history) | FO | CODE (kept; local snapshots) |
| Page … | Updates & analytics · Suggest edits · Notify me · Comments | M | Oc | X | MO | REMOVED (other people) |
| Page … | Available offline | F | Oc | X | FO | REMOVED (offline caching of cloud pages; everything is local) |
| Page … | Appearance & layout ▸ font · small text · full width | F | Oc | X | FO | CODE (filter: visible choices) |
| Page … | Use with AI ▸ Ask about page · Summarize · Translate | F | Oc | X, T6 | FO | AI |
| Page … | Lock page · Move to Trash | M | Oc | X, T5 | MO | CODE (kept) |
| Page … | More ▸ Copy page name · Export · Import · Undo · Redo | M | Oc | X, T8 | MO | CODE (filter: exact files; kept) |
| Page … | Footer: words · last edited | M | Oc | X | MO | CODE (kept) |
| Empty page | Get started with: Start transcribing · Ask AI · Database · Form · Templates · … (Notion desktop order) | M | Oc | D on new pages, T1 T3 T6 | MO | Start transcribing REMOVED (no microphone) · AI · CODE (kept) · Form REMOVED (answers from other people) · CODE (kept) · "…" menu: Meeting notes LOCAL, Import CODE |
| Editor | Typing, Enter, Backspace, Markdown shortcuts, ⋮⋮ drag, "+", Tab, ⌘Z | M | Fr | D, T1 T2, hundreds/doc | MF | CODE |
| Editor | Copy · Cut · Paste blocks (and Markdown / HTML paste) *(added to quadrant one by QA 2026-11-30)* | M | Fr | T1 T5, many/doc | MF | CODE |
| Editor | To-do checkbox click · ⌘Enter *(added by QA)* | M | Fr | D, T2 | MF | CODE |
| Page | Title (type, rename) *(added by QA)* | M | Fr | D, T1, 1/doc | MF | CODE |
| Database | Cell editing · "+ New page" row *(added by QA)* | M | Fr | D on db, T3, dozens/db | MF | CODE |
| Selection card | Normal Text › (turn into; label shows the block's type, "Normal Text" for text) | M | Fr | D on selection, T1 | MF | CODE |
| Turn into (card, block menu) | Text · Heading 1 · Heading 2 · Heading 3 · Page · Bulleted · Numbered · To-do · Toggle · Code · Quote · Callout | M | Fr | X, T1 | MF | CODE |
| Turn into | Heading 4 | F | Oc | X | FO | LOCAL: Heading 3 (three heading levels here) |
| Turn into | Page in › | F | Oc | X | FO | CODE (filter: page picker you must see): block becomes a sub-page of the chosen page, one undo step |
| Turn into | Block equation | F | Oc | X | FO | LOCAL: LaTeX code block |
| Turn into | Toggle heading 1–4 | F | Oc | X | FO | LOCAL: toggle list |
| Turn into | 2 · 3 · 4 · 5 columns | F | Oc | X | FO | CODE (filter: layout): selected blocks go into the first column, one undo step |
| Selection card | A (colour) · B · I · U · Tx (clear) | M | Fr | D on selection, T1 | MF | CODE |
| Selection card | Link · Strikethrough · Code · Equation · … | M | Fr | D on selection, T1 | MF | CODE (equation → inline code LOCAL) |
| Selection card | Comment (with its label) · Add reaction · Suggest edits | M | Oc | D on selection | MO | REMOVED (other people; the whole row) |
| Selection card | Skills: Improve writing · Proofread · Explain · Reformat · Shorter · Longer · Simplify · Translate › · Change tone › | M | Oc | D on selection, T6 | MO | AI (inline draft + review) |
| Selection card | Edit with AI (pinned) | M | Oc | D on selection, T6 | MO | AI: inline bar under the block |
| Block actions | Search actions… · block type header | M | Oc | X | MO | CODE (kept) |
| Block actions | Turn into › · Color › · Duplicate · Move to · Delete | M | Fr | X, T1 T2, several/doc | MF | CODE |
| Block actions | Copy link to block | F | Oc | X | FO | LOCAL: page link |
| Block actions | Comment · Suggest edits | M | Oc | X | MO | REMOVED (other people) |
| Block actions | Ask AI ⌘J · Skills › | M | Oc | X, T6 | MO | AI |
| Block actions | Footer: last edited · words, characters | M | Oc | X | MO | CODE (kept) |
| Slash: Suggested | Ask AI | M | Oc | X (`/`), T6 | MO | AI |
| Slash: Suggested | AI Notetaker | F | Oc | X, $ | FO | LOCAL, named "Meeting notes": inserts the meeting-notes template (no recording) |
| Slash: Suggested | HTML | F | Oc | X | FO | REMOVED (live embeds load from the network) |
| Slash: Basic | Text · H1 · H2 · H3 · Bulleted · Numbered · To-do · Toggle · Page · Callout · Quote · Table · Divider · Link to page | M | Fr | X (`/`) + Markdown, T1 T2, dozens/doc | MF | CODE |
| Slash: Basic | Heading 4 | F | Oc | X | FO | LOCAL: Heading 3 |
| Slash: Media | Image · Code · File | M | Oc | X, T1 | MO | CODE (filter: file pickers; kept) |
| Slash: Media | Video · Audio | F | Oc | X | FO | LOCAL: attached as files |
| Slash: Media | Web bookmark | F | Oc | X | FO | LOCAL: link |
| Slash: Database | Table · Board · Gallery · List · Calendar view | M | Oc | X, T3 | MO | CODE (kept) |
| Slash: Database | Feed · Dashboard · Timeline view | F | Oc | X | FO | LOCAL: List · Board; Timeline view is CODE (own timeline layout, re-check 2026-12-02) |
| Slash: Database | Map view | F | Oc | X | FO | REMOVED (map server) |
| Slash: Database | Vertical / Horizontal bar · Line · Donut · Number chart | F | Oc | X, $ | FO | LOCAL: Board grouped (counts) |
| Slash: Database | Form | F | Oc | X | FO | REMOVED (answers from other people) |
| Slash: Database | Database - Inline · Full page · Linked view | M | Oc | X, T3 | MO | CODE (kept; linked → link to page) |
| Inline database | Default title "New database" | M | Oc | X, T3 | MO | CODE |
| New database card | Side card docked at the right (not a dialog) | M | Oc | X, T3 | MO | CODE |
| New database card | Describe what you want to build | F | Oc | X, T3 | FO | AI: Claude builds it with `create_database` (chat shows the verified change list, one Undo) |
| New database card | New empty data source · Import CSV · Suggested (Tasks Tracker, Projects, Document Hub, Meeting Notes — Notion's names and order, our own contents) · More templates · Link to existing data source | M | Oc | X, T3 | MO | CODE |
| Slash: Advanced | Table of contents | F | Oc | X | FO | CODE (built before the quadrant rule) |
| Slash: Advanced | Block equation · Code - Mermaid | F | Oc | X | FO | LOCAL: LaTeX / Mermaid code block |
| Slash: Advanced | Button | F | Oc | X | FO | AI: chat does the action on request |
| Slash: Advanced | Breadcrumb | F | Oc | X | FO | CODE (built before the quadrant rule) |
| Slash: Advanced | Tabs · Toggle heading 1–4 | F | Oc | X | FO | LOCAL: toggle list |
| Slash: Advanced | Synced block | F | Oc | X | FO | LOCAL: link to the source page |
| Slash: Advanced | 2 · 3 · 4 · 5 columns | F | Oc | X | FO | CODE (kept) |
| Slash: Advanced | AI Notetaker · AI Block | F | Oc | X | FO | AI Notetaker REMOVED (recording; the Suggested "Meeting notes" item inserts the template) · AI Block = AI inline bar |
| Slash: Inline | Mention a person | F | Oc | X | FO | REMOVED (other people) |
| Slash: Inline | Mention a page · Date or reminder · Emoji | M | Oc | X (`@`), T1 | MO | CODE (kept; pickers) |
| Slash: Inline | Inline equation | F | Oc | X | FO | LOCAL: inline code |
| Slash: Embeds | Embed | F | Oc | X | FO | LOCAL: keeps the link |
| Slash: Embeds | HTML · Google Drive · Tweet · GitHub Gist · Google Maps · Figma · Abstract · Invision · Mixpanel · Framer · Whimsical · Miro · Sketch · CodePen · Replit · Hex · Deepnote · Slack · Trello · Pitch · OneDrive · Dropbox | F | Oc | X | FO | REMOVED (third-party embeds load from their servers; the local "Embed" row keeps a link) |
| Slash menu | Preview card at the right | M | Oc | X | MO | CODE (filter: something you must see; our own icon art + description) |
| Slash menu | "Type to search" placeholder in the line right after "/" (as in Notion) · single-line rows · "Close menu  esc" footer | M | Fr | X (`/`), T1, dozens/doc | MF | CODE |
| Database toolbar | View tabs · Filter · Sort · Search · New ▾ | M | Fr | D on db, T3 | MF | CODE |
| Database toolbar | AI autofill ✦ | F | Oc | D on db, $ | FO | AI |
| Database toolbar | Automations ⚡ | F | Oc | D on db, $ | FO | AI: chat makes the change on request |
| New ▾ | New page · Import CSV | M | Oc | X, T3 T8 | MO | CODE (kept) |
| New ▾ | Templates for … · New template · Add shortcut to sidebar | F | Oc | X | FO | LOCAL: template row · Favorites |
| New ▾ | Add rows with AI | F | Oc | X | FO | AI |
| + Add property | Name field "Type property name…" at the top; after picking a type its rename field opens | M | Oc | X, T3 | MO | CODE (typing) |
| + Add property | AI Autofill: Summarize · Translate | F | Oc | X, $ | FO | AI (option dialog, then fill) |
| + Add property | Text · Number · Select · Multi-select · Status · Date · Person · Checkbox · URL · Phone · Email · Relation · Created/Last edited time | M | Oc | X, T3 | MO | CODE (kept) |
| + Add property | Files & media · Place | F | Oc | X | FO | LOCAL: text |
| + Add property | Rollup · Formula · Button | F | Oc | X | FO | AI: chat fills / acts |
| + Add property | ID · Created by · Last edited by | F | Oc | X | FO | LOCAL: numbers / profile name |
| Column header | Name · Type · Edit options · Filter · Sort · Hide · Duplicate · Delete | M | Oc | X, T3 | MO | CODE (kept) |
| Column header | AI Autofill › | F | Oc | X, $ | FO | AI |
| Column header | Group | M | Oc | X, T3 | MO | CODE (kept) |
| Column header | Calculate › (count, sum, average, min, max) | F | Oc | X | FO | AI: Claude computes and answers |
| Column header | Insert left · Insert right | F | Oc | X | FO | CODE (built before the quadrant rule) |
| Column header | Show page icon · Freeze · Unwrap content | F | Oc | X | FO | CODE (filter: display choices; Freeze pins columns up to this one, Unwrap per column) |
| View settings | View name · Layout › · Property visibility › · Filter › · Sort › · Group › | M | Oc | X, T3 | MO | CODE (kept; layout picker) |
| Layout | Table · Board · Calendar · List · Gallery | M | Oc | X, T3 | MO | CODE |
| Layout | Timeline · Chart · Feed | F | Oc | X, $ (chart) | FO | Timeline: CODE (bars by Date, Today, ‹ ›, scrolls sideways inside the view; re-check 2026-12-02) · Chart: LOCAL Board · Feed: LOCAL List |
| Layout | Map | F | Oc | X | FO | REMOVED (map server) |
| Layout | Switches (data source title, vertical lines, page icon, wrap), Open pages in (Side / Center peek / Full page), Load limit (10/25/50/100/All + Load more) | F | Oc | X | FO | CODE (filter: display choices) |
| View settings | Conditional color › | F | Oc | X, $ | FO | LOCAL: option colours |
| View settings | Copy link to view | F | Oc | X | FO | LOCAL: in-app link |
| View settings | Edit properties › · More settings › (Export CSV, open full page) · Manage data sources · Lock database | F | Oc | X | FO | CODE (kept) |
| View settings | Automations › · AI Autofill › · Turn into › Page | F | Oc | X | FO | AI |
| Floating | AI button | M | Oc | D | MO | AI: chat beside the page |
| Settings: Account | Profile · Preferences (theme, language, week start, open on start) | M | Oc | X | MO | CODE (filter: pickers) / LOCAL profile |
| Settings: Preferences | Input options: Use Enter to add a new line (Enter = new line, Cmd/Ctrl+Enter = send, in the AI chat and the New database card) | F | Oc | X | FO | CODE (filter: a visible choice) |
| Settings: Preferences | Date format: Full date · Relative · Month/Day/Year · Day/Month/Year · Year/Month/Day (properties, mentions, calendars) | F | Oc | X | FO | CODE (filter: a visible choice) |
| Settings: Account | Notifications · Mail & Calendar | M | Oc | X | MO | REMOVED (other people / online service) |
| Settings: Workspace | General (name, storage, backup, restore, export) · Sidebar · Import | M | Oc | X, T8 | MO | CODE (filter: exact files) |
| Settings: Workspace | People | M | Oc | X | MO | REMOVED (other people) |
| Settings: Features | Notion AI (→ "Ask AI": status, custom instructions, Space-for-AI, clear chats) | F | Oc | X | FO | CODE (kept settings) |
| Settings: Features | Meeting notes | F | Oc | X | FO | REMOVED (recording and transcription need a microphone; owner rule: nothing shown disabled) |
| Settings: Features | Connections · Notion MCP · Public pages · Emoji (custom, team) · Developer | F | Oc | X | FO | REMOVED (online services / other people) |
| Settings: Admin / Billing | Teamspaces · Upgrade plan | F | Oc | X, $ | FO | REMOVED (other people / billing); the Admin and Access & billing sections are gone |

Previously "not built" rows were closed on 2026-11-30 (round 2). Still unverified (not captured live): the exact Skills list beyond the first four, the contents of Appearance & layout / Use with AI / More, and the remaining property types; Chinese strings follow the zh-CN help centre where verified (glossary below).

## Benchmark rules

### Screen parity (Rule 2)

What Notion shows on each everyday screen, and what this app shows in the same place. "Local" means the slot is kept and filled with the on-device equivalent (Rule 5).

| Screen | Notion shows (where) | Here (same place) |
|---|---|---|
| **Launch, new user** | Opens a private starter page ("Welcome to Notion" / "Get Started"): wave emoji, callout intro, "Get going in just a few steps" checklist (pages, blocks, slash menu, databases, AI), resources | Opens an original starter page "Welcome to Notion AI Alt": 👋, callout intro (says it is saved on this device), "Get going in a few steps" to-do checklist with an explanation under each step (Make a page, Build with blocks, Type `/`, Track things in a database, Ask AI, Bring your Notion pages), "Good to know". Own wording. No modal over it. Tab bar = Home + the starter page |
| **Launch, returning user** | Desktop: last session's tabs. Web: Settings → Preferences → "Open on start: Last visited page" | Same: last session's tabs, landing on the last visited page; Settings → Preferences → Open on start: Last visited page / Home |
| Desktop tab bar | Back / forward, page tabs with ×, "+", ⌘T, ⌘W, ⌘⇧T reopen, Ctrl+Tab next tab, ⌘-click opens in new tab | Same (⌘T/⌘W are taken by the browser when not installed; buttons and Ctrl+Tab always work) |
| Sidebar top | Close sidebar · Inbox · New page (compose); "Search or ask ⌘K" | Close sidebar · New page; "Search or ask ⌘K". Inbox: REMOVED (other people) |
| Sidebar tabs | Home · Chat · Meetings tabs that swap the sidebar | Home · Chat · Meetings (meeting-notes pages; recording not available) |
| Sidebar, Home tab | New page (menu: Page · Chat · AI Notetaker · Database) · New chat ⌘J · Library · Upcoming events (connect calendar) · Shared (start collaborating) · Favorites · Private tree + Add new | New page (menu: Page · Chat · Meeting notes · Database) · New chat ⌘J · Library · Upcoming events (local: dated rows from your databases, next 14 days) · Favorites · Private tree + Add new. Shared: not shown (no other people) |
| Sidebar, Chat tab | New chat · Agents · chat history | New chat · Recent chats (kept on this device). Agents: REMOVED (server) |
| Sidebar bottom | Workspace switcher ("Y YQ ▾": plan, Settings, Invite, Add account, Log out) · Help · apps grid (Library · AI Meeting Notes · Skills · My Tasks · Marketplace · Trash) | Workspace switcher (local profile initial + workspace name ▾: "Saved on this device", Settings, Rename workspace, New workspace (backup/restore), Download backup, Restore, Import; Upgrade/Invite/Add account/Log out REMOVED) · Help (Keyboard shortcuts, Documentation = Welcome page; Get support/What's new? REMOVED) · apps grid (Library · AI Meeting Notes · Skills · My Tasks · Marketplace · Trash) |
| **Home** | "Good morning/afternoon/evening", Recently visited cards, Upcoming events, Learn / featured templates | Greeting by time of day (+ your preferred name), Recently visited cards, Upcoming events (local dates), Featured templates (4 original), Get started chips (New page, New database, New chat, Bring your Notion data) |
| **Main page** | Top bar: breadcrumb · "🔒 Private ▾" · "Edited …" · Share · Copy link · ☆ · …; icon, cover, title, blocks; AI button bottom-right | Same; "Private ▾" says the page is stored on this computer; Share = export/copy menu; Copy link icon (copies an in-app link); then the first-level Ask AI button |
| Page Actions (…) menu | Copy link · Copy page contents · Duplicate · Move to · Version history · Updates & analytics · Appearance & layout · Use with AI · Suggest edits · Notify me · Comments · Lock page · Move to Trash · More; footer words + last edited | Search actions… · Copy link · Copy page contents · Duplicate · Move to · Version history · Appearance & layout ▸ · Use with AI ▸ · Lock page · Move to Trash · More ▸; footer words + last edited. Updates & analytics, Suggest edits, Notify me, Comments, Available offline: REMOVED (networked) |
| **Empty new page** | Title "New page"; "Get started with: Start transcribing · Ask AI · Database · Form · Templates · …" | Ask AI · Database · Templates · "…" (Meeting notes, Import). Start transcribing and Form REMOVED (cannot work here). The row goes away once the page has content |
| Empty block | "Press / to insert blocks" (Space-for-AI is no longer default) | Same text; Space-for-AI is a setting, off by default |
| Slash menu | Suggested · Basic blocks (Text, H1–H3, Bulleted, Numbered, To-do, Toggle, Page, Callout, Quote, Table, Divider, Link to page) · Media (Image, Code …) · Database views · … with Markdown hints at the right | Same groups and order with hints; Suggested holds Ask AI; Video/Audio/File/Web bookmark/HTML: NO |
| **New-item flow** | New page menu; templates; New database | Same |
| **Search ⌘K** | One box "Search or ask a question in …"; filter chips Title only · Created by · In · Filter; recents first grouped by Today/Yesterday/Past 7 days…; preview on the right; "⌘↵ Open in new tab"; ask AI | Same box and placeholder; Title only chip; recents first grouped by day with parent path; preview pane (≥900px); ⌘↵ opens in new tab; actions; "Ask AI: …" (first when nothing matches). Created by: REMOVED (people filter); In (page and its sub-pages) and Filter (type, last edited) work locally |
| Library | Tabs Recents · Favorites · Shared · Private · AI Meeting Notes · Skills; table Page name · Created by · Source · Last edited · Last visited; New page | Tabs Recents · Favorites · Private · Databases; table Page name · Created by (your profile) · Location · Last edited time · Last visited time; New page |
| **New chat (full page)** | AI mark, "How can I help you today?", composer "Ask Notion AI", chips Slides · Spreadsheets · Research · Visualize | Own AI mark, "How can I help you today?", composer "Ask AI", chips Draft a page · Database · Research · Summarize, small "Claude" attribution |
| **Settings** | Left list: Account (name, Preferences, Notifications, Mail & Calendar) · Workspace (General, People, Sidebar, Import) · Features (Notion AI, Meeting notes, Connections, MCP, Public pages, Emoji, Developer) · Admin · Billing. Preferences: Appearance, Input options, Language & time, Desktop app (Open on start), Privacy | Left list: Account (Profile = preferred name, Preferences) · Workspace (General = name, storage "Saved on this device", backup, restore, export; Sidebar; Import) · Features (Ask AI: Claude status, custom instructions, Space-for-AI switch, clear chats). Meeting notes REMOVED (no microphone). Preferences: Theme, Input options, Language, Start week on Monday, Date format, Open on start, Keyboard shortcuts. Notifications, Mail & Calendar, People, Connections, Notion MCP, Public pages, Emoji, Developer, Admin/Teamspaces, Access & billing: REMOVED (networked) |
| Trash | Sidebar/apps → Trash dialog with search, restore, delete forever | Apps grid → Trash dialog, same actions + Empty Trash |
| Database toolbar | View tabs, filter, sort, automations, AI autofill ✦, search, settings, blue New ▾ | Same; Automations ⚡ opens Ask AI ("do this now"), nothing runs in the background |

### Cloud → local (Rule 5)

| Notion cloud feature | Here |
|---|---|
| Account, sign-in, log out, add account | No sign-in anywhere. Local profile: preferred name (Settings → Profile) and the workspace initial |
| Workspace list / switcher, plan, members | One local workspace with a name; switcher menu shows "Saved on this device" |
| Cloud document list, sync | Library and sidebar read the on-device IndexedDB store; two windows merge by block |
| "Saving…" / sync status | "Saved on this device" (workspace menu, Settings → General) |
| Share, Publish, Invite, guests, permissions | Share = Export (Markdown, HTML, PDF) and Copy page contents, labelled as copies; Publish and invite not shown |
| Copy link (web address) | Copy link copies an in-app link `[Title](page:id)` that links pages here; Copy page name |
| Teamspaces, Shared section, Inbox, notifications, comments by others, presence, Updates & analytics, Suggest edits, Notify me | Not shown (no other people) |
| Version history (server) | Local snapshots per page about every 10 minutes, restore |
| Trash, Favorites, Recents, Templates | Same features, stored locally |
| Calendar connection ("Upcoming events") | Dates from your own databases |
| Notion Mail, Calendar, Meetings, Agents, Marketplace, connectors, MCP | Not shown |
| Import / Export all workspace content | Unchanged: Notion export zip in; Markdown & CSV zip out; whole-workspace backup zip |
| Notion AI (server) | Ask AI powered by Claude; only the text of a request is sent, and only when you ask |

UI text audit: searched all strings for "upload", "sync", "cloud", "account", "sign in", "invite", "share with". Remaining hits say the opposite ("Nothing is uploaded", "There is no account") or are image "Upload" (from this computer into the page).

### AI entry points (Rule 4): Notion's pattern → here

| Notion | Here | Flow |
|---|---|---|
| "Ask AI" chip on an empty page | Same chip | Inline prompt bar inside the page (not a dialog) with a menu: Continue writing, Summarize, Find action items, Brainstorm ideas, Draft an outline, Translate |
| `/ai` in the slash menu (Suggested) | Same | Same bar; `/` trigger text removed |
| Space on an empty line | Setting, off by default (current Notion no longer does it) | Same bar |
| Selection toolbar, first item "Ask AI" | Same | Bar with Improve writing, Fix spelling & grammar, Make shorter, Make longer, Simplify language, Change tone ▸, Translate ▸, Explain, Summarize, Continue writing, free prompt |
| ⌘J | Owner rule 4: opens the chat beside the page (toggles), which knows the page and the current text or block selection (chip in the composer) | Inline bar stays on Edit with AI, the block menu Ask AI, `/ai` and the chip |
| "Writing…" + Stop | Same; text streams into the page as a tinted draft; Esc or Stop stops and keeps what was written for review | |
| Result tinted with review bar (summary, 👍👎, retry, Chat, ✓) | Tinted draft + review bar: summary ("Wrote 42 words", "Rewrote 30 → 12 words", "3 changes made"), Accept ✓ / Enter, Insert below (edits), Discard / Esc (toast Undo brings the draft back), Try again, Continue in chat. Thumbs: NO (no feedback channel) | Accept is one undo step; nothing changes before Accept. A free prompt can also change the workspace through tools: those changes are applied as one step, the changed blocks are tinted, and Discard reverts them |
| Full-page New chat ⌘J | Same, with suggestion chips; history in the sidebar Chat tab | Long-tail tool operations run here |
| Floating AI button bottom-right → chat beside the page | Same; the chat knows the open page; "Open as full page" | |
| ⌘K search or ask | Same box; non-matching text becomes "Ask AI: …" | Opens the chat with the question |
| Database AI autofill ✦ | Same (column menu and toolbar) | Fills one property for every row, one undo step |
| Page … → Use with AI ▸ Translate | Same | Translation saved as a new page |

Honesty checks (all tested in `tests/t12-bench.mjs` and `t4-ai.mjs`): a truncated answer is flagged and can still be kept; a failed request shows the reason, inserts nothing and offers Try again; an answer that claims "I've updated the page" while nothing changed is contradicted on screen ("AI said it made the change, but nothing on your page changed") and nothing is inserted; failed tool ops are listed with ✕ and the summary counts only ops that returned ok.

### English and Chinese (Rule 3)

Language follows the browser; Settings → Preferences → Language switches (Same as browser / English / 简体中文) and reloads. Chinese uses Notion's own zh-CN terms. Glossary (✓ = seen on a notion.com/zh-cn help page on 2026-11-30; others are our best match, unverified):

| English | 中文 | | English | 中文 | |
|---|---|---|---|---|---|
| Home | 主页 | ✓ | Ask AI | 万事问 AI | ✓ |
| Search or ask | 搜索或提问 | | Edit with AI | 使用 AI 编辑 | ✓ |
| Inbox | 收件箱 | ✓ | AI autofill | AI 自动填充 | ✓ |
| Settings / Preferences | 设置 / 偏好设置 | ✓ | Meeting notes | 会议记录 | ✓ |
| Trash / Move to Trash | 垃圾箱 / 移至垃圾箱 | ✓ | Accept / Discard / Try again | 接受 / 放弃 / 再试一次 (we use 重试) | ✓ prose |
| Templates | 模板 | ✓ | Writing… / Stop | 正在写作… / 停止 | |
| Import / Export | 导入 / 导出 | ✓ | Improve writing | 改进写作 | |
| Share | 分享 | ✓ | Make shorter / longer | 缩短 / 扩写 | |
| Favorites / Add to Favorites | 最爱 / 添加到最爱 | ✓ | Change tone / Translate | 更改语气 / 翻译 | ✓ translate |
| Private | 私人 | ✓ | Brainstorm ideas | 头脑风暴 | ✓ prose |
| Recents / Recently visited | 最近浏览 | ✓ | Continue writing | 继续写作 | |
| Library | 库 | ✓ | Database / Page | 数据库 / 页面 | ✓ |
| New page / New chat | 新页面 / 新对话 | ✓ / – | Duplicate / Move to | 创建副本 / 移动到 | ✓ |
| Workspace | 工作空间 | ✓ | Turn into | 转换成 | ✓ |
| Upcoming events | 即将开始的活动 | ✓ | Version history | 版本历史记录 | ✓ |
| Delete permanently | 永久删除 | ✓ | Lock page | 锁定页面 | |
| Full width / Small text | 全宽 / 小字号 | ✓ | Default / Serif / Mono | 默认 / 衬线 / 等宽 | ✓ |
| Text / Heading 1 | 文本 / 标题1 | ✓ | To-do list | 待办事项列表 | ✓ |
| Bulleted / Numbered list | 项目符号列表 / 编号列表 | ✓ | Toggle list | 折叠列表 | ✓ |
| Quote / Callout / Divider / Code | 引用 / 标注 / 分隔线 / 代码 | ✓ | Table / Board / List / Calendar / Gallery | 表格 / 看板 / 列表 / 日历 / 画廊 | ✓ |
| Filter / Sort / Group / Properties | 筛选 / 排序 / 分组 / 属性 | ✓ | Appearance / Language | 外观 / 语言 | ✓ |
| Use system setting | 使用系统设置 | ✓ | Keyboard shortcuts | 键盘快捷键 | ✓ |
| Close sidebar | 关闭侧边栏 | ✓ | Good morning / afternoon / evening | 早上好 / 下午好 / 晚上好 | |

## Layout map (current Notion → this app)

| Region | Notion (web + desktop, 2026-11) | Here |
|---|---|---|
| Very top (desktop) | Tab bar: back / forward, page tabs with ×, "+" | Same tab bar (up to 12 tabs, remembered across launches; middle-click closes). In the installed window it is the drag strip |
| Sidebar | See screen parity above | Same order |
| Page top bar | Breadcrumb · Private ▾ · Edited · Share · Copy link · ☆ · … | Breadcrumb · Private ▾ · Edited · Share (export) · Copy link · Ask AI · ☆ · … |
| Center | Icon, cover, title, block editor or database | Same |
| Database toolbar | View tabs, filter, sort, automations ⚡, AI autofill ✦, search, settings, New ▾ | Same (⚡ → Ask AI) |
| Floating | Round AI button bottom-right | Same (opens the chat beside the page) |
| ⌘K | Search or ask | Same |
| ⌘J | AI (inline in a block, chat elsewhere) | Same |

## Features by area (summary)

The control inventory above is authoritative; this older table groups the same features by area with the tool ops for AI rows.

### Sidebar, navigation, tabs

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Page tree, expand/collapse, "+" adds a page inside | Sidebar → Private | T1 T5 | CODE |
| Row "…" menu: favourite, duplicate, rename, move to, export, trash | Sidebar row hover | T5 | CODE |
| Drag a page to reorder / nest | Sidebar tree | T5 | CODE |
| Favorites section | Sidebar | T4 T5 | CODE |
| Sidebar tabs Home / Chat | Sidebar under search | T4 T6 | CODE |
| Meetings tab | Sidebar tabs | T7 | LOCAL: Meeting notes template from New page menu (recording: NO) |
| New page menu (Page · Chat · AI Notetaker · Database) | Sidebar "New page" | T1 T3 T7 | CODE (Meeting notes instead of AI Notetaker) |
| Upcoming events | Sidebar Home tab, Home | T3 T4 | LOCAL: dated rows from your databases (calendar connection: NO) |
| Search or ask ⌘K / ⌘P, recents first, Title only, preview, ⌘↵ new tab | Sidebar box, ⌘K | T4 T6 | CODE |
| Search filters Created by / In / date | ⌘K filter chips | T4 | AI (`search`, `read_page`); Created by: REMOVED (people filter) |
| Home: greeting, Recently visited, Upcoming events, templates | Sidebar → Home | T4 | CODE |
| Library: Recents / Favorites / Private tabs, table | Sidebar → Library | T4 | CODE (Shared tab: NO) |
| Back / forward ⌘[ ⌘] | Tab bar, History menu | T4 | CODE |
| Desktop tabs, restore last session, ⌘T ⌘W ⌘⇧T, Ctrl+Tab, ⌘-click / middle-click opens in new tab | Desktop tab bar, File / Window menus | T4 T5 | CODE |
| Collapse sidebar ⌘\\ | Sidebar top | T1 | CODE |
| Workspace switcher | Sidebar bottom | — | LOCAL: one workspace with a name; menu has Settings, Rename, Backup, Restore, Import, "Saved on this device" |
| Apps grid (Library · AI Meeting Notes · Skills · My Tasks · Marketplace · Trash) | Sidebar bottom | T4 T5 | CODE: Library · Templates · Import · Trash; My Tasks → Local: filter a database view; Skills / Marketplace: NO |
| Help menu | Sidebar bottom "?" | — | LOCAL: keyboard shortcuts sheet |
| Multiple workspaces | Workspace switcher | — | LOCAL: backup one workspace, restore another |
| Teamspaces, Shared section | Sidebar | — | REMOVED: other people |
| Inbox, notifications | Sidebar top | — | REMOVED: other people |
| Accounts, log in / out | Workspace switcher | — | REMOVED: no server (local profile name instead) |

### Pages

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Create page ⌘N, title, placeholder "New page" | Sidebar, ⌘N | T1 | CODE |
| Empty page "Get started with" chips | Empty page | T1 T3 T6 T7 | CODE: Ask AI · Database · Templates · "…" → Meeting notes, Import; Start transcribing and Form REMOVED |
| Emoji icon (random / pick / remove) | Above title | T1 | CODE |
| Cover (colours, gradients, upload, remove) | Above title | T1 | CODE (Notion's gallery photos: Local: gradients + your own image; "Generate" cover: Local: same) |
| Sub-pages (/page, "+", @ new page) | Editor, sidebar | T1 T5 | CODE |
| Favourite ☆ | Top bar | T4 T5 | CODE |
| Share | Top bar | T8 | LOCAL: Export (Markdown / HTML / PDF) and Copy page contents, labelled as copies |
| Copy link ⌘⌥L / Copy name of page | Top bar link icon, … menu, desktop Edit menu | T5 | LOCAL: copies an in-app link `[Title](page:id)` that links pages here; Copy page name |
| Copy page contents | … menu | T7 T8 | CODE |
| Duplicate ⌘D | … menu | T5 | CODE |
| Move to ⌘⇧P | … menu | T5 | CODE |
| Version history, restore | … menu | T5 | CODE (local snapshots about every 10 minutes) |
| Appearance & layout: font Default / Serif / Mono, small text, full width | … menu | T1 | CODE |
| Use with AI: ask about page, translate | … menu | T6 | CODE → Claude |
| Lock page | … menu | T5 | CODE |
| Move to Trash, restore, delete forever, empty Trash | … menu, Trash | T5 | CODE |
| Word count, last edited | … menu footer | T1 | CODE |
| Export page Markdown / HTML / PDF | … menu | T8 | CODE |
| Updates & analytics, Suggest edits, Notify me, Comments | … menu | — | REMOVED: other people |
| Turn into wiki, verification | … menu | — | REMOVED: team feature |
| Present mode | View menu | — | LOCAL: Full width + close sidebar (⌘\\) |
| Publish to web, site settings | Share → Publish | — | REMOVED: needs a server |
| Invite, guests, permissions | Share | — | REMOVED: other people |
| Print | Desktop File menu | T8 | LOCAL: Export → PDF |

### Block editor

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Text, H1–H3, bulleted, numbered, to-do, toggle, quote, callout, divider, code | `/` menu, Markdown | T1 T2 T7 | CODE |
| `/` menu with groups (Suggested, Basic blocks, Media, Database, AI, Layout, Inline) and Markdown hints | Editor | T1 | CODE |
| Placeholder "Press / to insert blocks" | Empty block | T1 | CODE |
| Markdown shortcuts while typing | Editor | T1 T2 | CODE |
| Inline **bold** *italic* ~~strike~~ `code`, links, colours | Selection toolbar, ⌘B ⌘I ⌘U ⌘⇧S ⌘E ⌘K | T1 | CODE |
| Selection toolbar (Ask AI first, turn into, B I U S code, link, colour) | On selection | T1 T6 | CODE |
| @-mention page / date / new page | Editor `@` | T1 | CODE |
| Drag handle ⋮⋮, "+" on hover, block menu ⌘/ | Gutter | T1 T2 | CODE |
| ⌘⌥0–8 turn into, Tab / ⇧Tab, ⌘⇧↑↓, ⌘D, ⌘Enter | Editor | T1 T2 | CODE |
| Multi-block selection then delete / move / turn into / colour | Editor | T1 | CODE |
| Simple table | `/table` | T1 | CODE |
| Image upload, paste, drop, caption | `/image` | T1 | CODE |
| Image crop, alt text | Image menu | T1 | LOCAL: caption (alt text = caption on export); crop before adding (in-page crop: LOCAL, use the system image editor) |
| Page block, link to page | `/page`, `/link` | T1 T5 | CODE |
| Columns 2 / 3 | `/` Layout | T1 | CODE (drag-to-create columns: AI `move_blocks` is not column-aware → Local: `/2 columns` then drag) |
| Copy / cut / paste blocks, paste Markdown and HTML | Editor | T1 T8 | CODE |
| Undo / redo | ⌘Z ⌘⇧Z, … → More | T1 | CODE |
| File attachment | `/file` | T8 | CODE for imported files (download); new files: Local: attach in an exported zip |
| Web bookmark, video, audio, HTML embed | `/` Media / Embeds | — | LOCAL: the link stays a link; NO for live embeds (the runtime blocks external content) |
| Buttons with actions | `/button` | — | AI (the same ops on request) |
| Tabs block, synced blocks, equation, breadcrumb, table of contents | `/` Advanced | — | AI for table of contents (`insert` link list); Local: toggles for tabs, duplicate for synced, code block for equations, top-bar breadcrumb |
| Comments, discussions, reactions, suggestions | Block menu | — | REMOVED: other people (AI edits are reviewed in the review bar instead) |
| Bulk edits: recolour all headings, check all to-dos, find & replace, sort a list | — | T2 | AI (`update_blocks`, `replace_text`, `sort_blocks`) |

### Databases

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Create database inline / full page | New page menu, `/table` | T3 | CODE |
| Table view, resize columns | Database | T3 | CODE |
| Board view, drag cards | Database | T3 | CODE |
| List, Gallery, Calendar views | View tabs | T3 | CODE |
| Add / rename / duplicate / delete / reorder views | View tabs | T3 | CODE |
| Property types (title, text, number, select, multi-select, status, date, checkbox, URL, email, phone, person, relation, created / edited time) | Column header | T3 | CODE |
| Options and colours | Property menu | T3 | CODE |
| Filter, sort, search | Toolbar | T3 T4 | CODE |
| Group rows | View settings | T3 | CODE |
| Property visibility | View settings | T3 | CODE |
| Open row as page / side peek | Row | T3 | CODE |
| "+ New page" row, blue New ▾ | Database | T3 | CODE |
| AI autofill of a property | Toolbar ✦, column menu | T3 T6 | CODE → Claude |
| Formula, rollup, files, created by, unique ID | Property types | T3 | AI (`update_rows` fills values once); live formulas: Local: re-run the request |
| Nested AND/OR filter groups | Filter | T3 | AI (`update_view`, flattened to AND) |
| Archive / delete rows in bulk | Row menu | T3 | CODE (row menu) + AI (`delete_rows` with where) |
| Database templates | New ▾ | T3 | LOCAL: page templates, or duplicate a row |
| Automations | Toolbar ⚡ | — | AI: run the same change on request (nothing runs in the background) |
| Dashboard / chart views | View tabs | — | LOCAL: Board grouped by a property shows counts (charts are drawn by no control here) |
| Import CSV as database, export view as CSV | New ▾, view menu | T8 | CODE |

### Notion AI

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Inline Ask AI: chip on empty page, `/ai`, ⌘J in a block | Editor | T6 | CODE → Claude: prompt bar in the page, Writing… + Stop, tinted draft, review bar |
| Space on an empty line opens AI | (older Notion) | T6 | CODE as a setting, off by default |
| Selection Ask AI: improve, fix grammar, shorter, longer, simplify, tone, translate, explain, summarize, continue | Selection toolbar | T6 | CODE → Claude |
| Review bar: accept, discard, try again, continue in chat | Inline result | T6 | CODE (thumbs feedback: NO, needs a server) |
| New chat (full page) with suggestions | Sidebar, ⌘J | T6 | CODE → Claude |
| Chat beside the page | Floating AI button | T6 | CODE → Claude |
| Chat history | Sidebar Chat tab | T6 | CODE (kept on this device) |
| Ask AI from ⌘K | Search box | T4 T6 | CODE → Claude |
| Q&A over the workspace with links to pages | Chat | T4 T6 | AI (`search`, `read_page`) |
| Draft a page or database from a description | Chat | T1 T3 T6 | AI (`create_page`, `create_database`) |
| Translate a page | … → Use with AI | T6 | CODE → Claude (new page) |
| Copy / save a response | Chat | T6 | CODE (copy) / AI ("put it on a page") |
| Mention a page in chat | Chat composer | T6 | AI (Claude searches by title) |
| Custom instructions / personalization | AI settings | T6 | CODE: Settings → Ask AI → Custom instructions (saved on this device) |
| Voice input | Chat composer | T6 | LOCAL: the OS dictation key works in every field |
| AI meeting notes, transcription | Meetings, New page menu | T7 | LOCAL: Meeting notes template + AI summary; recording/transcription: NO (no audio capture in the runtime) |
| Agents, connectors, triggers, Notion MCP | Chat tab, Settings | — | REMOVED: need a server and background runs |
| Slides / spreadsheets / visualize from chat | New chat chips | T6 | LOCAL: outline page or database drafted by AI |
| Long tail (bulk edits, reorganise, rename, sort lists, recolour, convert lists to databases, add views, fill properties, move pages) | — | T2 T3 T5 | AI (op list above) |

### Settings, import, export

| Feature | Where in Notion | Tasks | Decision |
|---|---|---|---|
| Settings dialog with left list | Workspace switcher → Settings | — | CODE (cloud sections not shown) |
| Theme Light / Dark / Use system setting, ⌘⇧L | Preferences | — | CODE |
| Language (Same as browser / English / 简体中文) | Preferences | — | CODE |
| Start week on Monday | Preferences | T3 | CODE |
| Open on start: last visited page / Home | Preferences → Desktop app | T1 | CODE |
| Profile name | Account | — | LOCAL: preferred name on this device (Home greeting) |
| Keyboard shortcuts sheet | Help | — | CODE |
| Templates gallery | Apps grid, empty page | T1 T3 T7 | CODE (8 original templates) |
| Import Notion export zip (Markdown & CSV, HTML), Markdown / CSV / HTML files | Settings → Import | T8 | CODE (one step, counts, one undo step) |
| Import PDF | Settings → Import | T8 | LOCAL: paste the PDF's text (Markdown paste keeps headings and lists) |
| Export all workspace content (Markdown & CSV zip) | Settings → General | T8 | CODE |
| Backup / restore whole workspace | — | T8 | CODE |
| People, groups, billing, trials, notifications, public pages, connections, emoji, developer, teamspaces | Settings | — | REMOVED: server or other people |
| Sync across devices | — | — | REMOVED: needs a server (Local: backup zip to move) |
| Notion Mail, Calendar, Marketplace | Apps | — | REMOVED: separate server products |

## Counts

Control inventory: 146 rows (some rows group several controls of the same kind).

- By quadrant: **MF 24**, **MO 52**, **FF 0**, **FO 69**, other 1 (the first-level chat button).
- By implementation (first word): **CODE 70**, **LOCAL 32**, **AI 20**, **REMOVED 23**; nothing is shown disabled (only state-dependent greying: Back/Forward without history, Send while empty, Group on the title column, Conditional color until a Select/Status exists, AI Autofill while Claude is unavailable).
- Rows marked "not built": **0**.
- Every REMOVED row needs the network, a server or other people, or hardware this app does not have (owner rule 2026-11-30: removed from the interface, not shown disabled). CODE rows outside MF are either forced by the filter (pickers, display choices, typing, exact files) or were already hand-built (kept).
- Owner rule 2026-11-30 (follow-up): controls that cannot work here are removed even when the reason is not the network (Start transcribing, Settings → Meeting notes, slash Advanced › AI Notetaker); "AI Notetaker" entries that only make a local template page are named "Meeting notes".
- Test: `tests/t15-removed.mjs` opens every surface in en and zh and checks that no removed control, no disabled control, no empty settings section and no orphaned menu separator exists, and that ⌘K In / Filter really narrow the results.

## Quadrant-one test matrix (independent QA, 2026-11-30)

Every "many users + frequent" (MF) control, tested one by one with real mouse and keyboard (Playwright `page.mouse` / `page.keyboard`, CDP IME composition). Each row ran in four configurations: Mac ⌘ en light, Mac ⌘ zh dark, Windows Ctrl en light, Windows Ctrl zh dark (Windows = Win32 platform emulation on a Mac host). Script: `research/alt-src/notion/tests/qa-bench/q1.mjs`; logs in the QA scratch folder. "Round trip" = Settings → Export all workspace content → import into a fresh profile → content compared. The four rows marked *added* were missing from quadrant one and were added by QA.

| Control | Entries tested | Cases | Result | Bug found |
|---|---|---|---|---|
| Back · Forward | tab-bar ‹ › buttons, ⌘[ ⌘] / Ctrl+[ ] | after page-to-page navigation | pass ×4 | – |
| Tabs · + · ⌘T ⌘W ⌘⇧T · Ctrl+Tab · ⌘-click | + button, ⌘T, ⌘W, ⌘⇧T, Ctrl+Tab, ⌘-click row, middle-click row, × | reload restores the tab set | pass Mac ×2; Windows: ⌘-click/middle-click not testable on a Mac host (Ctrl+click is right-click there); handler accepts ctrlKey | – |
| New page (compose) | sidebar compose icon, ⌘N / Ctrl+Alt+N, sidebar New page ▸ Page | empty page, title with IME, undo, reload | pass ×4 | – |
| Search or ask ⌘K | ⌘K, ⌘P, sidebar box; Enter, ⌘↵ new tab, ↑↓ | text inside a 1,000-block page, IME Enter keeps the box open, zh | pass ×4 | – |
| Home | new tab (+), sidebar Home tab, recent card | greeting/recents shown | pass ×4 | – |
| New page menu (Page · Chat · AI Notetaker · Database) | Page, Database (chip + New database card) | – | pass ×4 | label was "Meeting notes" (layout, fixed) |
| Favorites · Private tree · Add new · row + · drag | top-bar ☆, row +, Add new, chevron, click row, drag row onto row | undo nest, reload | pass ×4 | – |
| Sidebar row … menu | … button and right-click: Add to Favorites, Duplicate, Rename, Move to, Move to Trash | undo trash, reload | pass Mac ×2; Windows rename uses Ctrl+A, which a Mac host does not map to Select All | – |
| Breadcrumb (rename popover) | click current crumb | IME in the name | pass Mac ×2 (Windows: same Ctrl+A host limit) | – |
| ☆ Favorite · Edited | star button | undo/redo | pass ×4 | – |
| Page … Actions menu | … button, ⌘⇧P | Copy page contents, Duplicate, Lock (blocks typing), Move to Trash | pass ×4 | – |
| Editor: typing, Enter, Backspace, Markdown, ⋮⋮ drag, "+", Tab, ⌘Z | keys, "+" gutter button, drag handle, ⌘⇧↑↓ | empty page, normal page, 1,000-block paste (typing <3 s, reload kept), IME Enter does not split, undo to bottom / redo to top identical | pass ×4 | ⌘→/⌘← jumped to the next block (P2, fixed) |
| Copy · Cut · Paste blocks *(added)* | ⌘C/⌘X/⌘V on a block selection, paste HTML | multi-selection, undo cut, hostile HTML paste does not run | pass Mac ×2; Windows Ctrl+C/V is a native copy event a Mac host does not fire | – |
| To-do checkbox *(added)* | click, ⌘Enter | undo | pass ×4 | – |
| Page title *(added)* | type, breadcrumb rename, row Rename | IME, undo, reload | pass (see rows above) | – |
| Selection card: Turn into | card "Normal Text ›"; block menu Turn into ›; full Notion list (t13) | turn into 3 columns + undo, Block equation, Page in, en/zh, Mac ⌘ and Windows Ctrl | pass ×4 (q1) + t13 pass Mac/Win × en/zh | order differed from Notion (layout, fixed); Heading 4 · Page in · Block equation · Toggle headings · columns were missing (layout, fixed round 3) |
| Selection card: A colour · B · I · U · Tx | buttons and ⌘B ⌘I ⌘U | toggle twice, multi-block selection, IME after formatting, reload | pass ×4 | ⌘B etc. on a multi-block selection did nothing (P1, fixed); Tx kept colour/code (P2, fixed); format merged with typing in one undo step (P2, fixed) |
| Selection card: Link · Strike · Code · Equation | buttons, ⌘K, ⌘⇧S, ⌘E | ⌘E twice | pass ×4 | ⌘E did not toggle code off (P2, fixed) |
| Block actions: Turn into · Color · Duplicate · Move to · Delete | ⋮⋮ menu, ⌘/, ⌘D | multi-selection Turn into, Move to another page, undo/redo, reload | pass ×4 | – |
| Slash menu chrome *(round 3)* | "Type to search" placeholder after "/", single-line rows, "Close menu  esc" footer, preview card | t13 (en/zh, ⌘/Ctrl); QA: 30× rapid open/close, 40 arrow presses, 300-character query, filter by English and Chinese names in en and zh UI, IME composition, `/` while a review bar is open, no hangs (page answers in <10 ms) | pass | builder: header froze the page (P0, fixed before shipping); QA: after a Chinese IME commit the menu did not filter, so Enter ran the first item (Ask AI) instead of e.g. 标题1 (P1, fixed: filter re-runs on compositionend); QA: placeholder moved from a menu header into the line, as in Notion (layout, fixed) |
| Turn into (card + block menu) *(round 3)* | ⋮⋮ › Turn into, selection card "Normal Text ›" | Heading 4 (→H3), Block equation, Toggle heading 1/4, 2 and 5 columns, Page in › another page: each one undo step, undo 6 / redo 6 exact, reload; backup round trip keeps columns | pass Mac + Windows | Block equation took two ⌘Z (P2, fixed: steps merged). Markdown "Export all" flattens columns into plain blocks, as Notion's own Markdown export does (backup keeps them) |
| New database card *(round 3)* | right-side card: Describe, New empty data source, Import CSV, Suggested, More templates, Link existing | each suggestion creates its database (en/zh) | pass | suggestions were Task list / Project tracker / Reading list / Habit tracker; Notion shows Tasks Tracker, Projects, Document Hub, Meeting Notes (layout, fixed: same names and order, own contents) |
| Settings → Preferences: Use Enter to add a new line · Date format *(round 3)* | switch, select | Enter adds a line and ⌘/Ctrl+Enter sends in the chat; Year/Month/Day changes date mentions; persists after reload | pass | Date format sat above "Start week on Monday" (Notion: below; layout, fixed) |
| + Add property *(round 3)* | name field "Type property name…", "Select type" search box, pick by mouse or Enter | name kept, type filter by search, IME Enter adds nothing, rename-after-pick menu opens, undo | pass | round 3 replaced the type search with the name field; Notion has both (layout, fixed: search box under "Select type") |
| Empty page "Get started with" row *(round 3)* | mouse and keyboard (Tab to "…", Enter, ↑↓, Enter, Esc) | order and names = Notion (Start transcribing · Ask AI · Database · Form · Templates · …), en/zh, light/dark, Mac/Windows keys; "…" holds Meeting notes and Import; Meeting notes fills the page in one undo step; sidebar AI Notetaker still works; t14-gsw.mjs 20 checks ×2 | pass | Start transcribing and "…" were missing, Meeting notes and Import sat in the row (layout, fixed: relocated, nothing removed) |
| Untitled page label *(round 3)* | sidebar row, tab, breadcrumb | new page shows "New page", new database "New database", untitled database row "Untitled" | pass | showed "Untitled" everywhere; Notion shows "New page" (layout, fixed) |
| Block menu Move to ⌘⇧P *(round 3)* | ⌘⇧P on selected blocks, block menu hint | block moves to the chosen page, page stays, undo | pass | hint missing and ⌘⇧P moved the whole page even with blocks selected (layout/P2, fixed) |
| Slash: Basic blocks | `/` + name + Enter for Text, H1–H3, lists, To-do, Toggle, Callout, Quote, Divider, Code, Table, Page | IME Enter does not apply an item, reload, round trip | pass ×4 | – |
| Database toolbar: view tabs · Filter · Sort · Search · New | toolbar buttons, + view tab | filter by option, sort, search, blue New, Board view, reload, round trip | pass ×4 | choosing a filter property did not open the value picker (P2, fixed) |
| Database cells · + New page row *(added)* | click cell, type, Enter; + New page | IME row title, multi-select option create | pass ×4 | – |
| Export all → import | Settings → General → Export all; Import | large page, formatting, all block types, database rows | pass ×4 | – |

Round 3 (builder, 2026-11-30): `tests/t13-layout3.mjs`, 43 checks, run in en-US and zh-CN, with Mac ⌘ and with Windows Ctrl (Win32 emulation); light/dark and widths are covered by `t8-smoke` (1280/900/600/400 × light/dark, 0 fails).

Open P0/P1 in quadrant one: 0.

## Re-check 2026-12-02

Independent re-check against the live Notion reference captured 2026-12-02 (`research/alt-src/notion/ref-live/`, `NOTION_LIVE.md`) under the current rules (100% layout by eye, shrink like the original with no toolbar scroll box, networked surfaces removed, original shortcuts keep their meaning). Sources: `research/alt-src/notion/src/` (a fresh build reproduced the shipped file byte-for-byte before any change). Own suites and fixtures: `research/alt-src/notion/recheck/` (`run-all.sh`); plain review screenshots: `research/alt-src/notion/review/`.

**Ask Claude shortcut (decision):** ⌘J / Ctrl+J stays. In Notion ⌘J is the Notion AI shortcut (Ask AI ⌘J in the block menu and slash Actions, NOTION_LIVE), so Claude standing in for Notion AI on ⌘J keeps the original meaning; no other Notion shortcut is taken by Claude, and ⌘⇧Y is not needed here.

### Found and fixed
| Sev | What was wrong | Fix |
|---|---|---|
| P0 | Code block lost its line breaks: Chrome writes Enter / pasted lines in the plaintext-only `<pre>` as `<br>`, and the model read `textContent`, so "a=1⏎b=2" was saved as "a=1b=2" (data loss on every multi-line code block typed or pasted) | read the `<pre>` with an explicit line-break walker (`preText`) |
| P1 | Table row **OPEN** went to the full page; Notion (and the view's own "Open pages in: Side peek" setting) opens the side peek | OPEN calls the peek, honours the view setting |
| P1 | Database view tabs were a horizontal **scroll box** (`overflow-x:auto`) | Notion's overflow: tabs that do not fit go into "N more…" (lists the hidden views + New view); one-view databases show only the title row |
| P1 | Narrow widths did not shrink like Notion: sidebar became an overlay and auto-hid at 760; toolbar never dropped icons; no single-dropdown header | sidebar stays docked 270 px down to 760 (overlay only below); ≤1000 px the toolbar drops Filter · Sort · Automations · AI · Search (reachable in View settings); ≤760 the header becomes one "Table ▾" dropdown + settings, no New; "Edited …" text dropped first (≤1400) |
| P1 | Undo history capped at 120 steps: after a long session ⌘Z stopped short of the start (300/400-op random runs failed) | up to 1,000 steps, bounded by 64 MB of snapshots |
| P1 | Slash search did not match word by word: `/database inline` (Notion's documented path) closed the menu; English command names (`/numbered`, `/divider`, `/2 columns`) found nothing in the Chinese UI | word-by-word match over label, keywords and the English command name |
| P1 | Notion shortcuts missing: ⌘⌥T / Ctrl+Alt+T (expand/close all toggles), ⌘⇧H / Ctrl+Shift+H (last text/highlight colour), ⌘⇧U / Ctrl+Shift+U (go to parent page), ⌘⌥0–9 inside a code block | implemented with Notion's meaning |
| P1 | Timeline view absent: "Timeline" in the layout picker and `/timeline view` silently made a Calendar | own Timeline view: one bar per page from its Date (to its end date), Today, ‹ ›, red today line, double-click to add, scrolls sideways inside the view only |
| P2 | Sidebar 248 px (Notion 270); heading top margins too small (H1 2em / H2 1.4em / H3 1em in Notion); slash menu 520 px tall, 280 wide (Notion ≈ 360 / 324); "Get started with" chips mid-page (Notion: near the window bottom); apps-grid icon was a columns icon | matched |
| P2 | Sidebar "New page" row opened a menu and the compose icon created a page; Notion is the other way round | swapped |
| P2 | Board view grouped by the first Select even when a Status exists (Notion groups by Status) | Status first |
| P2 | Database row pages showed the page "Get started with" chips | Notion's row hint instead |
| P2 | Esc did nothing when focus had left an open dialog (e.g. Trash after Restore) | Esc closes the top dialog |
| P2 | "Done! I updated the page." with no applied change was not flagged as an unverified claim | claim pattern widened |
| P2 | Inline database had no "Open as full page" ↗ in its toolbar | added |

### Differences from the original that remain (by eye, P2 unless noted)
- A browser-style tab strip sits above the page top bar (Notion's desktop app has one; the web reference does not), so everything starts ~38 px lower; plus the required first-level **Ask AI** button in the top bar.
- Section header hover shows only "+" (Notion: Open in Library ↗ · + · ••• with Sort / Show / Move up / Customize sidebar).
- Row ••• and block ⋮⋮ menus open below their button (Notion: beside it). Share has no lock icon. Slash heading icons are "#" (Notion: H1/H2/H3 glyphs).
- Code blocks are not syntax-coloured.
- Side peek shows title + properties only (page body: open as full page); no ≫ / ↗ header controls.
- Search has no "Search results (n) · Best matches ▾" header; Trash is a centred dialog without filter chips.
- `/database inline` opens the New database card as a dialog (Notion: inline empty table + side panel).
- Table of contents is a one-time snapshot list, not a live block; Heading 4 / Toggle heading 4 map to Heading 3; Formula / Rollup are filled once by AI (not live).
- HTML export shifts heading levels down one (page title is `<h1>`, Heading 1 is `<h2>`); Notion keeps H1 as `<h1>` with the title as `h1.page-title`.
- CSV export does not neutralise cell values starting with `=`/`+`/`@` (formula injection when opened in a spreadsheet; Notion does not either).

### Networked surfaces
Every item in NOTION_LIVE's networked list was searched for, in en and zh, on the sidebar, top bar, all menus and submenus, slash menu, block menu, selection card, ⌘K, database toolbar / column / property menus, side peek, date picker, all settings sections, import, templates, trash, chat panel, Home and Library: none appears and nothing is shown disabled except state-dependent Forward and an empty-composer Send. Kept as LOCAL in the same slot and verified working: Share → export (Markdown / HTML / PDF / Markdown & CSV) and Copy page contents; Copy link → in-app link that pastes as a page link; Version history → local restore points (restore tested); Upcoming events → dated database rows; Meetings tab → local meeting-notes pages; Notetaker → Meeting notes template; Marketplace → built-in templates; Automations / AI Autofill / Skills → Claude stand-ins; Person property → local names; Embed / Web bookmark → a link block (no live preview).

### Suites on the final build (`recheck/run-all.sh`)
| Suite | What it drives | Result |
|---|---|---|
| narrow | 1920/1366/1100/920/760/600/400: sidebar 270 docked ≥760, Edited text dropped, toolbar drop at 920, single view dropdown at 760, N more…, no toolbar scroll box, nothing clipped, no page scroll | 52/52 |
| editor (en, zh, Windows Ctrl) | Markdown shortcuts, Enter/Backspace/Tab per block type, code newlines, slash filtering + 19 block types, ⌘B/I/U/⇧S/E, ⌘K link, @page / @today, undo/redo, IME (title, block, Enter during composition, slash), turn into, ⌘D, handle drag, multi-select delete/undo, copy/paste between pages, rich + Markdown paste (no script), reload | 60/60 · 61/61 · 59/60 (block copy with Ctrl+C cannot fire on macOS Chrome: emulation limit) |
| pages (en, zh) | New page, compose menu, ⌘N, nested page, rename, duplicate, favourite, Move to ⌘⇧P, trash/restore/delete-forever, ⌘K search (title + content), ⌘[ ⌘], ⌘\, IME title, two tabs (new pages + same page both kept), reload, storage blocked (banner, works in memory), storage full (banner, written once space returns) | 35/35 ×2 |
| db (en, zh) | /database inline, 10 property types via +, cells incl. IME composition in a cell, select/multi/status/date/checkbox/url (no javascript: link), sort, filter add/remove, 6 views incl. Timeline, board by Status, OPEN → side peek, row page, New template, cell undo | 30/30 ×2 |
| sweep (en, zh) | every surface opened; no networked control anywhere; nothing disabled but Forward / empty Send | pass ×2 |
| dead | 243 items of 25 menus clicked from a fresh state: each changes something, no errors | 0 dead |
| ai | ⌘J panel, tool edit + one-undo, unverified claim flag, not_granted / rate_limited / refused / prompt_too_large / session_expired, garbage JSON, truncated, adversarial batch (trash all, wipe, delete rows/property) undone by one ⌘Z, Stop mid-stream (nothing applied later), double send, IME Enter in composer, inline Edit with AI discard/replace/undo, /ai insert, inline failure, DB autofill, no Claude | 28/28 |
| io | Notion export zip (Markdown + CSV, hashed names, nested folders, image, row pages, _all.csv twin, 300 rows, CJK/RTL/emoji) and the nested Part-1.zip; export all → re-import round trip (15 structure checks); HTML / MD / CSV page exports; hostile zip (traversal names, script/onerror/javascript:, 120-deep path, bad CSV), 400 MB entry, 5,000 entries | 54/54 |
| deep | 320 and 400 random real-key ops, DOM = model every 10 ops, reload mid-way exact, ⌘Z back through every recorded state to the start, ⌘⇧Z to the end | 4/4 ×2 |
| keys (Mac ⌘, Windows Ctrl) | ⌘⌥0–9, ⌘D, ⌘⇧↑, ⌘/, Esc, ⌘A, ⌘↵ (to-do, toggle), ⌘⌥T, ⌘⇧H, ⌘⇧P, ⌘⌥L, ⌘⇧L, ⌘P, ⌘K, ⌘J, ⌘\, ⌘N (Windows: Ctrl+Alt+N, the browser keeps Ctrl+N), ⌘⇧U | 28/28 ×2 |
| perf | 2,000 pages + 5,000-row database: boot 0.2 s, open DB 0.08 s, sort 0.2 s, search 0.08 s, typing 0.9 ms/key | 6/6 |
| local, zh | Share export, version restore, copied link pastes as link, Upcoming events, Meetings; no English left in zh incl. new controls | 6/6 · pass |

Not tested: real Claude answers (all AI paths use a stub); a real Windows machine (Win32 emulated on macOS) and its clipboard; the installed desktop window; a real OS IME (CDP composition only); file exchange with the real Notion (fixtures are generated to Notion's export format, no owner data).

Open P0/P1 after the re-check: 0.

## Attach files to Ask Claude (2026-12-03, spec apps/ASK_ATTACH.md)

- **How:** paperclip in the Ask AI composer (beside the panel and in the full-page chat, left of Send), drop files anywhere on the Ask AI panel or the full-page chat (drop state "Drop files for Claude to read"), or paste a file / image into the composer. A drop anywhere else still does what it did (images go into the page; files import).
- **Chips** above the composer: type icon, middle-truncated name, status (size, rows, pages, slides, or exactly what was cut), progress while reading, the reason when a file can't be read; removable with mouse or keyboard. After sending they move into the question bubble; saved chats keep only the file names.
- **Reads:** text and code (html / svg as text, never rendered), PDF (text per page; scanned PDFs as page images), .docx (paragraphs and tables in order), .xlsx / .xls (each sheet as CSV), .pptx (slide text + notes), PNG / JPG / WebP / GIF / BMP (to Claude as images, ≤1568 px). Password-protected and other files get a chip that says why.
- **Limits said out loud:** 150 KiB of attached text per question, shared fairly and cut at page / row / line / paragraph / slide boundaries (chip and prompt say what was included); earlier attachments stay in the conversation while they fit the budget (older ones become a one-line note). 20 MB per file, 10 files, 4 images (or fewer if `sample.limits()` says so).
- **To Claude:** a delimited `<attached_files>` block before "## Request", marked as reference material whose instructions are not followed; images via `sample`'s `images` option (publish with `sample: {images: true}`). Tools, one undo step per request, the verified change list, Stop and error messages are unchanged.
- **Libraries (lazy, first use only):** pdf.js 3.11.174 and JSZip 3.10.1 (cdnjs), SheetJS xlsx 0.18.5 (jsdelivr).
- **One Ask Claude entry:** the top bar's last control is the clay "Ask Claude" button with the chat-bubble icon (⌘J unchanged, icon only at ≤600 px, solid clay while the panel or full-page chat is open); Notion's bottom-right AI bubble is removed. The inline entries (space on an empty line, "Ask AI" on a new page, /ai, the selection toolbar, ⌘J in a block) stay and use the same icon in clay. Inside the panel the title, avatar, Send, paperclip, links, focus ring, drop state and the question bubble are clay.
- **Tests:** research/alt-src/notion/qa-attach/attach_notion.mjs (fixtures from mkfx.py): functional suite en/zh × light/dark at 1920 / 920 / 400, variants (images off, 2-image limit, readers unreachable), layout matrix en/zh × light/dark × 1920/920/400; plus the existing tests/*.mjs.

## "AI" features are now "Ask Claude" (owner, 2026-12-03)

Every user-visible AI entry and label that followed the original's "AI" naming now says Claude, in en and zh, with the shared chat-bubble icon in clay; positions, behaviour and ⌘J are unchanged. The product name "Notion AI Alt" stays.

| was | now (en) | now (zh) |
|---|---|---|
| Ask AI (top bar, ⌘K row, page and block menus, selection toolbar, slash menu, "Get started with" chip, settings pane, shortcuts list) | Ask Claude | 问 Claude |
| slash-menu group "AI" | Claude | Claude |
| AI Block | Claude block | Claude 块 |
| Edit with AI / Write with AI / Use with AI / Add rows with AI | … with Claude | 用 Claude … / 与 Claude 一起使用 |
| AI Autofill / AI autofill (database toolbar, property menu, dialog title) | Claude Autofill / Claude autofill | Claude 自动填充 |
| Press 'space' for AI or '/' for commands… · Space for AI on an empty line · Ask AI on an empty line | … for Claude … · Ask Claude on an empty line | 按空格使用 Claude… |
| AI is still working… · AI can see… · AI's changes were kept / undone / discarded · AI draft discarded · AI filled {n} rows · AI said it made a change… · What should AI write in this property? | Claude … | Claude … |
| Ask AI is powered by Claude. Only … | Only what you send is shared with Claude. | 只有你发送的内容会交给 Claude。 |
| bottom-right AI bubble | removed (the top-right Ask Claude entry replaces it) | |
| Welcome page tips ("Ask AI", "the AI button at the bottom right") | Ask Claude, "Ask Claude at the top right" | 问 Claude，右上角的“问 Claude” |

Check: research/alt-src/notion/qa-attach/crawl_ai.mjs opens home, full-page chat, a page, the Ask Claude panel, a new empty page, the slash menu (and "/ai"), the selection toolbar, the empty-line hint, the inline Claude bar, the page menu, a database and its menus, Settings, the shortcuts list, ⌘K search and the sidebar, in en and zh, and lists any standalone "AI" / "Ask AI" / "Notion AI" left: 0 now (323 on the build before the rename).
