# Upload MoodTune to GitHub

Follow these steps in **Windows PowerShell** (right‑click the Start button → "Terminal" or "Windows PowerShell").

I've already added the files you need (`.gitignore`, `LICENSE`) to the folder. All you have to do is run the commands below.

---

## Step 1 — tell git who you are (one-time setup)

Skip this if you've done it before. Replace with your real name and your GitHub email.

```powershell
git config --global user.name "Goku"
git config --global user.email "parthbhaip523@gmail.com"
```

---

## Step 2 — initialise the repo locally

```powershell
cd "D:\Music\Music App"
git init
git add .
git commit -m "Initial commit: MoodTune v2 — mood-based music & movie recommender"
git branch -M main
```

At this point the project is a local git repo with one commit. Next you need a remote on GitHub to push to.

---

## Step 3 — create the GitHub repository

Pick **one** of the two paths below.

### Path A — easiest (via browser)

1. Go to <https://github.com/new>
2. **Repository name:** `moodtune`  *(short and clean — change if you want)*
3. **Visibility:** Public
4. **Do NOT** tick "Add a README", "Add .gitignore", or "Add LICENSE" — you already have those locally, and ticking them causes a merge conflict on the first push.
5. Click **Create repository**
6. Copy the HTTPS URL GitHub shows you. It'll look like:
   `https://github.com/<your-username>/moodtune.git`

Then back in PowerShell:

```powershell
git remote add origin https://github.com/<your-username>/moodtune.git
git push -u origin main
```

You'll be prompted to authenticate. The easiest way on Windows is to install **GitHub CLI** (`winget install --id GitHub.cli`) and run `gh auth login` once — after that, pushes just work.
Alternatively, when the browser pop‑up appears, sign in with your GitHub account and approve the device — git will remember the token.

### Path B — one-liner (via GitHub CLI)

If you have (or install) the GitHub CLI:

```powershell
winget install --id GitHub.cli   # only if not already installed
gh auth login                    # pick GitHub.com, HTTPS, login via browser
gh repo create moodtune --public --source=. --remote=origin --push
```

That single `gh repo create` command creates the GitHub repo AND pushes your code in one step. Done.

---

## Step 4 — future updates

Every time you tweak MoodTune, push the changes with:

```powershell
cd "D:\Music\Music App"
git add .
git commit -m "Short description of what you changed"
git push
```

---

## Troubleshooting

**"'git' is not recognised..."** — install git from <https://git-scm.com/download/win>, reopen PowerShell, try again.

**"remote origin already exists"** — you already added one. Swap it:
```powershell
git remote set-url origin https://github.com/<your-username>/moodtune.git
```

**Big files complaint** — this project is only a few hundred KB of text, so you shouldn't hit the 100 MB GitHub limit. If you ever do, `git rm --cached <big-file>` and add it to `.gitignore`.

**"Updates were rejected because the remote contains work..."** — only happens if you ticked "Add README" on GitHub by mistake in Step 3. Fix with:
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## What's in the repo

- `index.html` — shell, styles, CDN loaders
- `app.js` — full React app (~1,450 lines, JSX via Babel Standalone)
- `README.md` — feature list and how-to-run
- `LICENSE` — MIT
- `.gitignore` — keeps local/editor/OS junk out of the repo

That's it. Once the first push succeeds, share the repo URL with your evaluator — MoodTune is ready.
