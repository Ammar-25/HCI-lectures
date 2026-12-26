# HCI Lectures

Interactive slide-by-slide study viewers for **Human Computer Interaction (HCI)** — FCIS, Ain Shams University.

**Live Site (GitHub Pages):** https://ammar-25.github.io/HCI-lectures/

## Features
- Original lecture slides with clean zoomable canvas and auto-mark Done on Next
- Concise English explanations with light Arabic glosses for new/academic terms
- Strictly conceptual Exam Focus highlights, inline Quick Checks, and integrated End-of-Lecture Exams (Study & Exam modes)
- Light & Dark mode support + persistent local progress tracking

## Project Structure
- `index.html` — Lectures hub page (GitHub Pages entry point)
- `assets/` — Shared theme (`theme.css`), interactive slide & exam engine (`viewer.js`), and site icon (`favicon.svg`)
- `lectures/` — Lightweight lecture pages (`lecture1.html`, `lecture2.html`, ...)
- `data/` — Lecture manifest (`lectures.js`) and per-lecture slide/exam data (`lecture1.js`, `lecture2.js`, ...)

## Available Lectures
- **Lecture 1** — Introduction to HCI & Usability (`lectures/lecture1.html` — 34 slides, 14 inline quick checks, 10-question conceptual end exam)
- **Lecture 2** — Learnability, Interaction Styles, Models & Principles (`lectures/lecture2.html` — 58 slides, 20 inline quick checks, 12-question conceptual end exam)
- **Lecture 3** — Efficiency, Fitts’s Law & KLM (`lectures/lecture3.html` — 47 slides, 16 inline quick checks, 12-question conceptual end exam)
- **Lecture 4** — Safety, Human Error, Control & Undo (`lectures/lecture4.html` — 35 slides, 15 inline quick checks, 12-question conceptual end exam)
- **Lecture 5** — UX & User-Centered Design (UCD) (`lectures/lecture5.html` — 44 slides, 16 inline quick checks, 12-question conceptual end exam)
- Lectures 6–9 — Coming soon

## Run Locally
Open `index.html` directly in your browser (works offline via `file://`), or run a local server if you prefer:

```bash
python3 -m http.server 8765
```

Then visit `http://localhost:8765`.
