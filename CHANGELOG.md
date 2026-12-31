# Changelog

## 2.0.1 - Unreleased

Dependency update. Requires Mendix 11, like 2.0.0. Building it needs Node 22.20 or later.

### Changed

-   `chart.js` 4.6.4, with fixes to how charts are drawn (axis ticks and labels, fills, tooltips).

### Security

-   Build and test packages updated, which clears all their known vulnerabilities.
-   `minimist`, `node-fetch` and `tmp`, which x-data-spreadsheet installs through `opencollective`, are held at fixed
    versions. They were never part of the .mpk.

## 2.0.0 - 2026-12-02

Requires Mendix 11 (Pluggable Widgets Tools 11, React 19).

### Added

-   Excel styling: fonts, colours, fills, borders, alignment, wrapped text, column widths, row heights, hidden rows and
    columns, frozen panes. Kept on Save and Download.
-   Charts (column, bar, line, area, pie, doughnut, scatter, radar) and pictures drawn over the grid, updated live, and
    kept in saved .xlsx/.xlsm files.
-   Height property; the widget follows its container and applies its class and style.
-   Studio Pro: Design mode shows a spreadsheet as it looks in the app; Structure mode a compact box with the
    settings. Checks and a help link.
-   Formula engine (fast-formula-parser): about 280 Excel functions, recalculated as you edit.
-   Charts: data labels, secondary axes, trendlines; charts move with inserted and deleted rows and columns, and clicks
    reach the cells below them.
-   Save method setting: save through the file property (Mendix's file upload API).
-   Translatable Save and Download captions.

### Changed

-   Save keeps the format of the loaded file; Book Type applies to Download.
-   Loaded formulas show Excel's result; simple formulas recalculate after edits. Results are cached until a cell
    changes, so scrolling doesn't recalculate, and long chains of formulas (e.g. a running total down thousands of rows)
    are calculated instead of showing #REF!. A loop in such a chain shows #REF! straight away.
-   The widget reloads when the file or Editable changes and cleans up its listeners.
-   `xlsx` 0.20.3 (fixes GHSA-4r6h-8v6p-xvw6 and GHSA-5pgg-2g8v-p4x9).
-   The Type export option is deprecated.
-   Styles are written by the widget itself; xlsx-js-style (a second SheetJS copy) is no longer bundled.
-   The .mpk includes LICENSE on every OS (the build didn't add it on Windows).
-   LICENSE copyright line: Copyright (c) 2025-2026 Stoneworx.

### Fixed

-   A chart's secondary value axis uses its own number format (e.g. percentages next to a currency axis) instead of
    the primary series' format (#6).

### Security

-   Font names from files are restricted to plain names; fonts are registered with the FontFace API.
-   Only raster pictures (no SVG) are shown; files above 20 MB aren't opened.
-   Cell text is never parsed as HTML in the cell editor (x-spreadsheet put it in a measuring div with innerHTML, so a
    crafted cell value could run script for whoever edited it).
-   `REPT` is capped at 32,767 characters, so a crafted formula can't freeze the tab.

## 1.0.3

-   No data loss when saving or downloading; columns beyond Z are shown.
