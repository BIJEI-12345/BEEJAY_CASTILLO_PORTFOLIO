# Beejay Portfolio (HTML/CSS/JS)

Single-page portfolio: dark theme (optional light toggle), project filtering, screenshot viewer, responsive navigation.

## Files
- `index.html` - all content. **This is the only file you edit day to day.**
- `styles.css` / `script.js` - design and behavior; no changes needed when adding content.

## Updating content (HTML only)
- **New project:** copy a `project-card` block in `index.html`, paste it above `ADD NEW PROJECTS ABOVE THIS LINE`.
- **New certification:** copy a `cert-card` block, paste it above `ADD NEW CERTIFICATIONS ABOVE THIS LINE`.
- **Resume:** put your PDF in this folder and set the `href` in the Resume section (`id="resumeDownload"`).
- **Contact:** replace the placeholder email and social links in the Contact section.

## Preview
Run `serve.bat` and open http://localhost:8080/ (or open `index.html` directly).

## Hosting
GitHub Pages, Netlify, or Vercel. Those hosts do not list folders, so list screenshots explicitly with
`data-gallery="images/App/1.jpg|images/App/2.jpg"` on each project before publishing.
