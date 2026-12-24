# Jaideep Patel — Revenue Intelligence Engine V2

A static website with a Three.js 3D scene, GSAP ScrollTrigger, Lenis smooth scrolling, and responsive content. All runtime libraries are included locally; no build step or CDN is required.

## Deploy on GitHub Pages
1. Extract this archive.
2. Open your existing website repository's Code page.
3. Upload the contents of the extracted folder (including the vendor folder), replacing files with matching names. Keep index.html at the repository root.
4. Commit changes to main.
5. In Settings > Pages select Deploy from a branch, main, / (root). Save if needed.
6. Check the Actions tab for a successful deployment. Open the published URL.

All assets and scripts use relative paths, so this works on both user and project Pages sites. For local testing use a local HTTP server (for example python -m http.server 8000) rather than opening index.html directly, since ES modules require HTTP.

The scene includes a canvas fallback for browsers without hardware-accelerated WebGL and respects reduced-motion settings. Third-party notices are in vendor/README-LICENSES.txt. GSAP uses its standard no-charge license rather than an MIT license.

Your profile, headshot and contact details will be publicly accessible on GitHub Pages.
