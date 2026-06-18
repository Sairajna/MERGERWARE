# Simple Todos — Meteor.js + Blaze

A to-do app built with **Meteor.js** and the **Blaze** templating engine, based on
the official [Meteor Blaze "Simple Todos" tutorial](https://blaze.meteor.com/),
plus the two requested enhancements:

1. **Task Categories** — every task belongs to a category (**Work**, **Personal**,
   **Urgent**, **General**). You can pick a category when creating a task, change it
   later from a dropdown on the task, and **filter** the list by category. Categories
   are colour-coded with badges.
2. **Drag-and-Drop Reordering** — reorder tasks by dragging the ⠿ handle. The new
   order is persisted to MongoDB (via the `tasks.reorder` method) so it survives a
   reload. Powered by [SortableJS](https://sortablejs.github.io/Sortable/).

## Features

- Add / complete / delete tasks (classic Simple Todos behaviour)
- Per-task category with a coloured badge + inline category switcher
- Filter by category chips and a "Hide completed" toggle
- Drag-to-reorder, persisted to the database
- Reactive UI: open two tabs and watch changes sync instantly
- Sample data seeded on first launch
- Basic Mocha tests for the methods (`tests/main.js`)

## Project structure

```
.
├── .meteor/                 # Meteor release + package list
├── client/
│   ├── main.html            # <body> mount point
│   └── main.js              # imports the UI
├── imports/
│   ├── api/
│   │   ├── tasks.js             # the TasksCollection
│   │   ├── categories.js        # shared category list + validation
│   │   ├── tasksMethods.js      # insert / remove / setChecked / setCategory / reorder
│   │   └── tasksPublications.js # the 'tasks' publication
│   └── ui/
│       ├── App.html / App.js / App.css   # main template: form, filters, list, DnD
│       └── Task.html / Task.js           # one task row
├── server/
│   └── main.js              # registers methods/publications + seeds data
├── tests/
│   └── main.js              # Mocha tests for the methods
└── package.json
```

## Running it

> **Requires the Meteor CLI.** This app targets Meteor 3.

```bash
# 1. Install Meteor (if you don't have it)
npm install -g meteor

# 2. From the project folder, install npm deps (sortablejs, etc.)
meteor npm install

# 3. Start the app
meteor run
```

Then open http://localhost:3000.

### Running on Windows — important note

Meteor's CLI has trouble installing on Windows unless a couple of OS settings are
enabled (it needs to create deeply-nested symlinks while unpacking its dev bundle).
If `npm install -g meteor` fails with `Invalid argument` / `tar` errors, enable:

1. **Long path support** (PowerShell as Administrator):
   ```powershell
   Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' `
     -Name LongPathsEnabled -Value 1
   ```
2. **Developer Mode** (Settings → Privacy & security → For developers → Developer Mode),
   which grants the privilege needed to create symlinks.

Then reboot and retry `npm install -g meteor`.

The most reliable route on Windows is **WSL2** (Ubuntu), where Meteor installs
cleanly:
```bash
wsl --install        # in an elevated PowerShell, then reboot
# inside Ubuntu:
npm install -g meteor
```

## Running the tests

```bash
meteor add meteortesting:mocha
meteor test --once --driver-package meteortesting:mocha
```

## Design notes

- **Ordering** is stored as a numeric `order` field on each task. New tasks get the
  next-highest order; `tasks.reorder` rewrites `order` to match the dragged sequence.
  Because the `tasks.reorder` method runs as an optimistic stub on the client first,
  the list snaps into place instantly with no flicker.
- **Drag is enabled only on the unfiltered "All" view** (and when "Hide completed"
  is off). Reordering a filtered subset can't produce a coherent global order, so the
  app disables dragging and shows a hint in that case.
- **Validation** is shared: `imports/api/categories.js` is the single source of truth
  for valid categories, used by both the UI and the server-side `check()` calls.
"# MERGERWARE" 
