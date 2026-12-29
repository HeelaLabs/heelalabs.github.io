# Heela Labs · هیله

[Visit the website](https://heelalabs.github.io/) · [Organization documents](https://github.com/HeelaLabs/.github/blob/main/README.md)

Static HTML, CSS and JavaScript. Run `python -m http.server 8000` locally and open http://localhost:8000/. GitHub Pages serves the root of main.

## Daily refresh

Run `python build.py`, `python -m unittest` and `node --check catalog.js`. The Refresh explorer workflow does this at 07:43 UTC and on manual dispatch. Only this repository receives writes. Pashto is read via its technical, paper and study indexes. The other languages publish independent indexes. If an index fails, its previous snapshot is retained and marked stale. See the [API guide](https://heelalabs.github.io/api/) and [health dashboard](https://heelalabs.github.io/#health).

Each run samples up to 100 eligible URLs and 48 public Hugging Face cards, oldest checks first. HTTP errors can be temporary. Model card metrics and hardware notes are excerpts, not independently measured benchmarks. Details list the evidence for classification. Duplicate indicators do not suppress entries. The search UI and CSV use the same versioned snapshot.
