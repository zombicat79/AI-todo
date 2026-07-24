# AI Todo — Personal Task Manager

A lightweight browser-based task manager built with TypeScript and Webpack.

## Introduction

AI Todo is a personal task management application that lets you create, organise, and track your tasks across multiple views. It was conceived as a small training project to explore AI-assisted software development workflows. The repository owner and author (**David Castejon Ferrer**) drove the engineering decisions and architecture, while AI agents (Kiro / GitHub Copilot) acted as code assistants throughout the implementation.

---

## Getting started locally

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm v9 or later

### Installation

```bash
git clone https://github.com/<your-username>/AI-todo.git
cd AI-todo
npm install
```

### Run the mock API

The app relies on a local JSON-based REST API powered by [json-server](https://github.com/typicode/json-server).  
Start it in a dedicated terminal before launching the dev server:

```bash
npm run mock:db
```

This serves the task data from `db/db.json` on **http://localhost:3001**.

### Start the development server

```bash
npm run dev
```

Open **http://localhost:8080** (or the port shown in the terminal) in your browser.

### Build for production

```bash
npm run build
```

The optimised bundle is written to the `dist/` folder.

---

## Features

### Task creation
Create tasks from the home page or directly from a calendar day cell. Each task carries a title, description, status (`pending` / `in-progress` / `completed`), priority level (`low` / `medium` / `high`), and a due date.

### Task editing
Edit any existing task through an inline modal. All fields are editable except the original creation timestamp.

### Task deletion
Delete individual tasks from the list, grid, or calendar views.

### Three display views
Switch between three ways to visualise your task list using the view selector in the sidebar:

- **List view** — a compact vertical list of all tasks.
- **Grid view** — a card-based grid layout for a broader overview.
- **Calendar view** — a monthly calendar that groups tasks by due date. You can click a day to create a task pre-filled with that date, and drag tasks between days (including across months) to reschedule them.

### Filtering
The filter panel (accessible from the sidebar) lets you narrow down the task list by:

- **Free-text search** — matches against task title and description.
- **Status** — show only tasks with one or more specific statuses.
- **Priority** — show only tasks with one or more specific priority levels.

Filters apply instantly across all views.

### Sorting
The sort panel lets you reorder tasks by:

- Status
- Priority
- Due date
- Creation date

Each criterion supports ascending and descending order, toggled with a single button.

---

## Tech stack

| Layer | Technology |
|---|---|
| Language | TypeScript |
| Bundler | Webpack 5 |
| Styling | Bootstrap 5 + custom CSS |
| Mock API | json-server |
| Testing | Jest |
| Linting | ESLint + TypeScript ESLint |

---

## Available scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Webpack dev server with hot reload |
| `npm run build` | Run tests then produce a production bundle |
| `npm run mock:db` | Start the json-server mock API on port 3001 |
| `npm test` | Run the Jest test suite |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run lint` | Lint TypeScript files with ESLint and `tsc --noEmit` |
| `npm run lint:fix` | Auto-fix ESLint issues |
