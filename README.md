# Yasir Rahim — Personal Portfolio

A black and gold personal portfolio website. Plain HTML, CSS and JavaScript: no framework, no npm, no build step.

**Build. Learn. Grow.**

The JavaScript animation code was written with AI assistance.

## Main features

- Animated hero with a real photograph and a 3D gold orbit
- Smooth scrolling, parallax and scroll-triggered reveals
- Pinned "Build. Learn. Grow." section
- Horizontal project gallery on desktop, vertical list on phones
- Skills shown with plain level labels (no percentages)
- Responsive navigation with a mobile menu and active-section highlight
- Keyboard friendly, respects "reduce motion", works if the libraries fail to load

## Technologies

| Technology | Job in this project |
|---|---|
| HTML5 | Content and structure |
| CSS3 | Design, layout, 3D tilt, responsive rules |
| Vanilla JavaScript | Menu, reveals, mouse effects, copy button |
| GSAP 3.15 | Hero entrance and scroll animation |
| ScrollTrigger | Connects animation to scrolling, pins sections |
| Lenis 1.3 | Smooth scrolling |
| Three.js r149 | The 3D orbit around the photo |

Libraries load from the jsDelivr CDN, fonts from Google Fonts.

## Folder structure

```
yasir-portfolio/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── profile.jpg           original photograph
    ├── profile-cutout.webp   same photograph, background removed (hero)
    └── workspace.jpg         picture in the About section
```

## Installation and running

1. Unzip the folder.
2. Double-click `index.html`.

That is all. Internet is needed for the animations and fonts. Offline, the page still shows all content.

To edit, open the folder in a text editor such as VS Code. Save, then refresh the browser.

## Replace the profile photograph

The hero uses `assets/profile-cutout.webp`.

- **Easy way:** save your new photo as `assets/profile.jpg`, then delete `profile-cutout.webp`. The page uses the normal photo automatically. A square or portrait photo with your face near the top works best.
- **Cut-out look:** remove the background with any background-removal tool, export a square transparent WebP, and save it as `assets/profile-cutout.webp`.

The About picture is `assets/workspace.jpg` (landscape, about 1200 × 800). Replace it with any photo using the same name, and update its `alt` text in `index.html`.

## Change personal information

| What | Where |
|---|---|
| Name, title, taglines, About text | `index.html` |
| Email | `index.html` (search for `yasirrahim1499@gmail.com`, change every place) |
| GitHub link | `index.html` (search for `github.com/yasir-rahim`) |
| Skill levels | `index.html`, the `level` lines in the Skills section |
| Colours | `style.css`, the `:root` block at the top |
| Footer year | `index.html`, in the footer |

When you learn JavaScript, change its card from `Not yet learned` and remove the word `pending` from that card's `class`.

## Add a new project

1. In `index.html`, find `HOW TO ADD A PROJECT`.
2. Copy one complete `<article class="project ...">` block and paste it after the last one.
3. Change the number, title, status, description and tags.
4. For a screenshot, put the image in `assets/` and replace the `<svg>...</svg>` with:
   ```html
   <img src="assets/my-project.jpg" alt="Screenshot of my project" loading="lazy">
   ```
5. When the links are real, replace `<p class="note">...</p>` with:
   ```html
   <a class="btn btn-line" href="YOUR-REPOSITORY-LINK" target="_blank" rel="noopener noreferrer">View code</a>
   <a class="btn btn-gold" href="YOUR-LIVE-LINK" target="_blank" rel="noopener noreferrer">Open website</a>
   ```

Use `<span class="status live">` for in-progress or finished work, and `<span class="status">` for planned work.

## Upload to GitHub

**In the browser (easiest)**

1. Go to github.com, choose **New repository**, name it `yasir-portfolio`, set it to **Public**, and create it.
2. Choose **uploading an existing file**.
3. Drag in `index.html`, `style.css`, `script.js`, `README.md` and the `assets` folder.
4. Choose **Commit changes**.

`index.html` must be at the top level of the repository, not inside another folder.

**With Git**

Create the empty repository first, then run these inside the project folder:

```bash
git init
git add .
git commit -m "Add portfolio website"
git branch -M main
git remote add origin https://github.com/yasir-rahim/yasir-portfolio.git
git push -u origin main
```

## Publish with GitHub Pages

1. Open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then **Save**.
4. Wait a few minutes. The address will be `https://yasir-rahim.github.io/yasir-portfolio/`.

After it is live:

- In `index.html`, change the `og:image` value to `https://yasir-rahim.github.io/yasir-portfolio/assets/profile.jpg` so link previews show your photo.
- Add the live link and repository link to Project 01.

## Performance and troubleshooting

- **Feels slow?** In `script.js`, set `ENABLE_3D` to `false`.
- **No 3D ring?** It runs only on wide screens with enough memory and working graphics. Otherwise a flat CSS ring is shown, which is expected.
- **No animations at all?** Check the internet connection, and check whether "reduce motion" is turned on in your system settings.
- **Change not visible online?** Wait a few minutes, then press `Ctrl + F5`.
- **Errors?** Press `F12` and open the **Console** tab.

## Cinematic upgrade

| Animation | Where to change it |
|---|---|
| YR preloader (about 1.3 s), metallic name sweep, drawn lines, photo wipe, icon drawing, card light, project numbers, envelope orbit | `style.css`, section 16 |
| Floating 3D shapes | `script.js`, `floaters` |
| Project preview drift | `script.js`, "Previews drift" |
| Cursor dot, section lines | `script.js`, `initExtras` |

Local test: double-click `index.html`. Publish: upload the changed files to the repository (Add file, Upload files, Commit changes), wait a few minutes, press `Ctrl + F5`.
