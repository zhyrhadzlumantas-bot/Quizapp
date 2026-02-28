# Quiz App

Simple quiz app with two tabs: Preview Quiz and Quiz Settings.

Run:

```powershell
npm install
npm start
```

Open http://localhost:3000 in your browser.

Features:
- Preview Quiz tab shows the first quiz item (Exercise 2 behavior preserved).
- Quiz Settings tab: add, edit, delete quiz items.
- Timer in settings (seconds) is used in Preview; when timer reaches 0, the quiz auto-submits.

Notes:
- Settings are stored in `localStorage` so they persist in your browser.
- The app is intentionally minimal to be easy to run and inspect.
