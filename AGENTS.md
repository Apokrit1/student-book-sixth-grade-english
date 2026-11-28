# Agent Instructions — English 6th Grade Digital Coursebook & Workbook

## 1. Source Reading Policy: OCR-First, Single-Page PDF Vision Fallback

This repository contains both extracted OCR text (`text/`, `text_workbook/`) and split unit PDFs (`split/`, `split_workbook/`). Follow this strict workflow to preserve context, speed, and token efficiency:

1. **Always start from OCR text (`text/` and `text_workbook/`)**:
   - Do **not** open or read full PDFs when the extracted OCR text is complete and clear.
2. **Trigger PDF inspection ONLY when visually necessary**:
   - Open a PDF page **only** if an activity explicitly depends on photos, signs, maps, charts, or diagrams (*"Look at the pictures/signs..."*), OR if the OCR has garbled Greek/English characters or a `book_check` note indicating incomplete OCR.
3. **Render ONLY the single needed page (never the entire PDF)**:
   - Use `pdftoppm` to extract only the target page `N` to a temporary scratch directory (outside the repo, e.g., `/tmp/pdf_page`):
     ```bash
     pdftoppm -png -r 150 -f <N> -l <N> split_workbook/<unit_file>.pdf /tmp/pdf_page
     ```
   - Inspect only that single rendered PNG image.
4. **Cache the visual extraction permanently**:
   - Immediately write the extracted text/labels/descriptions into the unit's data file (`unitN/data/unitN_workbook_data.js` & `.json`) and into a small `visual_extract.md` file inside the corresponding `text_workbook/<unit_dir>/` folder.
   - Future sessions must read the cached `visual_extract.md` / data file and **never reopen the PDF** for already-extracted pages.

## 2. Interactive Workbook Standard

All 10 units share the interactive workbook engine in `vocabulary-st-modern/shared/app_coursebook.js` and styles in `vocabulary-st-modern/shared/comic.css`.

- Every workbook activity must use an interactive mode rather than a static PDF-style blank:
  - **Matching (`pairs`)**: Drag-and-drop + tap-to-match partner board.
  - **Fill-in-the-blanks (`gaps`)**: Drag-and-drop + tap-to-fill word bank (single-use or reusable) + typing support.
  - **Multiple Choice (`items` with `options`)**: Tactile option pills with live inline blank preview.
  - **Reading (`letter_text` + `questions`)**: Styled letter/e-mail card + key-fact auto-checking.
  - **Guided Writing / Mediation / Speaking (`checklist`, `word_bank`, `sentence_starters`, `model_text`)**: Click-to-insert chips, live keyword checklist, and non-destructive Model Answer reveal.
  - **Specialized structured grids**: `shop_cards`, `landforms`, `adverbs`, `starters`, `survey_items`, `sign_cards`, `incoming_email`, `greek_timetable` + `subject_translations`.
- Keep `unitN/data/unitN_workbook_data.js` and `unitN/data/unitN_workbook_data.json` strictly in sync.
- Maintain 0 external CDN/network URLs in `vocabulary-st-modern/shared/app_coursebook.js` and `app_companion.js` (100% offline).
- Always run `node vocabulary-st-modern/test_modern_all_units.js` after changes.
