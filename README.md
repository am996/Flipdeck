# FlipDeck

**Free flashcards and study games, with no ads, no account and no tracking.**

FlipDeck is a free, open-source alternative to Quizlet. It's a static website made of plain HTML, CSS and JavaScript. There's no build step, server or database, so it runs on GitHub Pages for free.

## Features

- **Flashcards**: flip, star and shuffle cards, then sort them into "know it" and "still learning". Keyboard shortcuts and touch swipe work.
- **Learn**: adaptive rounds. Each card starts as multiple choice and moves to a typed answer once you get it right. It forgives small typos and has an "I was right" override.
- **Test**: a graded practice test with true/false, multiple-choice and written questions.
- **Match**: clear the board of term–definition pairs against the clock. Best times are saved.
- **Meteor**: type answers to destroy falling meteors before they hit, and get faster each level.
- **Blitz**: 60 seconds of rapid-fire true/false with streak multipliers.
- **Import**: paste exported text from Quizlet, Excel or Google Sheets, or import `.json`, `.csv`, `.tsv` or `.txt` files.
- **Share links**: the whole set is packed into the link, so nothing is uploaded anywhere.
- **Other**: progress tracking, read-aloud, dark mode, mobile layout. It works offline and can be installed as an app (PWA).

Your sets are saved in your browser's localStorage. To move them to another device, use **Back up all sets** on the home page and import that file on the other device.

## Launch on GitHub Pages (about 2 minutes)

**Option A: in the browser, no git needed**
1. Go to https://github.com/new and create a **public** repository, e.g. `flipdeck`.
2. Click **uploading an existing file** and drag in *all* the files from this folder, including the hidden `.nojekyll` file. Then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set Source to **Deploy from a branch**, Branch to **main** and the folder to **/ (root)**, then click **Save**.
4. After about a minute your site is live at `https://YOUR-USERNAME.github.io/flipdeck/`.

**Option B: with git**
```bash
cd flipdeck
git init
git add .
git commit -m "Launch FlipDeck"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/flipdeck.git
git push -u origin main
```
Then turn on Pages as described in step 3 above.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | All styling (light and dark themes) |
| `app.js` | The whole app: storage, router, editor and every study mode |
| `sw.js` | Service worker for offline support |
| `manifest.webmanifest`, `icon*` | Lets people install the site as an app |
| `fonts/` | Bricolage Grotesque and Atkinson Hyperlegible (both SIL Open Font License), self-hosted so there are no third-party requests |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

To ship an update, edit the files and push. The service worker fetches from the network first, so visitors get the new version on their next load.

## License

MIT. Use it, fork it, rename it, and share it.
