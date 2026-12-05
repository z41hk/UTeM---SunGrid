# Cara Memulihkan UI Asal (Revert Instructions)

The following three methods restore the original flat-white UI:

---

## Kaedah 1 — Git tag `original-ui-v1`

```bash
git checkout original-ui-v1
```

This checks out a detached HEAD at the exact commit before any UI changes. To make it a branch:

```bash
git checkout -b restore/original-ui original-ui-v1
```

---

## Kaedah 2 — Branch `backup/original-ui`

```bash
git checkout backup/original-ui
```

This branch was created from the original `main` commit before any Liquid Glass changes were applied. It is also pushed to `origin`.

---

## Kaedah 3 — Manual file copy from `_backup_original_ui/`

```bash
cp _backup_original_ui/index.html index.html
```

Or on Windows:

```powershell
Copy-Item -LiteralPath "_backup_original_ui\index.html" -Destination "index.html" -Force
```

The `_backup_original_ui/` folder contains the original `index.html` with all original CSS and HTML intact. No other files were added by the Liquid Glass restyle (only `liquid-glass.css` was added and `index.html` was modified).

---

## To undo only the Liquid Glass stylesheet (keep HTML structure changes)

Remove or comment out the `<link rel="stylesheet" href="liquid-glass.css">` line in `index.html`. The original styles embedded in `<style>` remain untouched.

---

## Files changed by the Liquid Glass feature branch

- `index.html` — `<link>` tag added to load `liquid-glass.css`; minor class additions for glass styling hooks
- `liquid-glass.css` — new file containing all Liquid Glass design tokens and overrides

## Files NOT changed

- All map logic, GeoJSON data, quiz questions, image galleries
- The `<style>` block inside `index.html` (original styles preserved)
- All files in `/images/`
