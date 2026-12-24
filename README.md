# Jaideep Patel — Revenue Intelligence
A static portfolio with eight scroll-linked camera stops, using Jaideep's V2 content and headshot. The layout and motion are based on Ankit Dhaka's portfolio, with permission. Scene geometry is generated locally. Three.js and its license are included in vendor/.
## GitHub Pages
Extract this archive and commit its contents to the root of your repository. Under Settings → Pages, choose Deploy from a branch, select your branch and /(root), and save.
## Local preview
Run python3 -m http.server 8000 in the extracted directory and open http://localhost:8000. Use an HTTP server for the ES modules. The 3D scene uses WebGL 2 with a software canvas fallback that shares its camera path. With reduced motion enabled the camera stays at its opening view.
