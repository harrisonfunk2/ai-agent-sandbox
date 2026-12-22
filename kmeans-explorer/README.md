# K-means Explorer

An interactive, dependency-free visualization of K-means clustering. Open `index.html` directly in a modern browser, or serve the repository root with `python3 -m http.server` and visit `/kmeans-explorer/`. All assets use relative paths, so the app also works on GitHub Pages.

Choose 2–6 clusters, then run the animation or step through assignments and centroid movements. Pause, restart with new random centroids on the same data, or generate a fresh synthetic dataset. Changing the cluster count also restarts clustering. Speed controls affect the automatic animation. The iteration count records completed centroid updates. Inertia is the sum of squared distances to assigned centroids, scaled by 10,000 for readability; it is updated after each assignment. A run ends when the centroids stop moving. Empty clusters retain their previous centroid.

The numerical implementation is in `kmeans.js`; `app.js` handles the visualization and interaction. Test the algorithm with `node kmeans-explorer/test.js` from the repository root. No build step, backend, or network access is required.
