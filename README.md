# Practicum Journal — Personal BSIT Blog

An editorial personal practicum blog and digital journal built with HTML5, CSS3, and vanilla JavaScript, organized with Vite for easy local viewing and deployment on GitHub and Vercel.

## Project Structure

```
.
├── index.html          # Main page content and structure
├── style.css           # Visual design and responsive layout
├── script.js           # Navigation, weekly journal tabs, gallery lightbox, and scroll effects
├── assets/             # All image assets referenced by the website
├── vite.config.ts      # Vite configuration (bundles HTML, CSS, JS, and assets/)
├── vercel.json         # Vercel deployment settings
└── package.json        # Scripts and build tooling
```

## Local Development

### Option 1: Using Vite (Recommended for testing production builds)
```bash
npm install
npm run dev
```

To build for production:
```bash
npm run build
npm run preview
```

### Option 2: Using VS Code Live Server
1. Open this folder in VS Code.
2. Install the **Live Server** extension if not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.

## Deploying to Vercel via GitHub

1. Push this project folder to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. Import your GitHub repository.
4. Vercel automatically detects `vercel.json` and Vite settings (`npm run build`, output directory `dist`).
5. Click **Deploy**.

## Notes

- Replace bracketed placeholders in `index.html` with your own information and actual practicum experiences.
- All uploaded image files are stored in `assets/`. Note that `assets/blank.png` is preserved from the uploaded files but is not referenced on the page.
