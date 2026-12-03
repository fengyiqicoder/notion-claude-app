# Build

`../index.html` is generated from the files in this folder. From this folder run:

    python3 i18n/mk.py . && python3 build.py

`i18n/mk.py .` builds the dictionary `$STORE_REPO/data/i18n/alt-notion.json` from the `i18n/*.tsv` files. `build.py` joins `src/00-head.html` and `src/*.js` into one page (with a `node --check`), then runs the store's three after-build steps (`data/i18n/apply.py`, `data/icons/apply_dock_icons.py`, `data/apply_install_prompt.py`), and writes local test pages (`test.html`, `plain.html`). `assemble_features.py` assembled `FEATURES.md`.

The build writes `$STORE_REPO/apps/alt-notion/index.html`, so it needs a checkout of [Claude AppStore](https://github.com/fengyiqicoder/claude-appstore). Paths written as `$STORE_REPO` (that checkout) are placeholders and must be set before building: replace them in the scripts (the Python files use them as literal text). It needs Python 3 and Node, and no network.

Checked on 2026-12-03: with the store at the commit that shipped this `index.html`, the build reproduces it and the dictionary in `../i18n/` byte for byte.
