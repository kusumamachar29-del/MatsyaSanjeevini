# Visual implementation guide
Use the working index.html and Dashboard.png side by side. The new references guide the dark palette, sidebar, miniature charts and nature imagery. Keep the pond, status and speaker as the main visual focus. Avoid a Wokwi console, spreadsheet, technical circuit graphic or equal-sized catalogue of numbers.

## Composition
Desktop uses a 222 px fixed rail, 12-column main area, 16 px gaps, 18 px corners, restrained outlines and generous whitespace. Use #0A151B canvas, #0E1D24 rail, #12232B surfaces, #273941 borders, #F2F8F7 headings and #A6BCC2 secondary labels. Primary action and oxygen use #66ECD0. Temperature uses #FFD081, pH and forecasts #86BAFF, motor current #FFA697. Always provide labels alongside colours. Prefer Segoe UI and Noto Sans for local scripts.
- Top row has an 8-column photo panel and 4-column oxygen dial. Preserve the gradient behind text. Add a clear data-source chip. At smaller desktop widths use 7 and 5.
- Four touch tiles combine full numbers with sparklines. Use separate times for periodic readings. Give each tile an accessible name and spoken response.
- Lower analytics use 6, 3 and 3 columns. At 1300 px and below, put the trend above two half-width charts. Collapse the rail to a left drawer below 1050 px. Stack analytics below 720 px. Avoid clipped Indic glyphs and horizontal scrolling. Use at least 48 px primary targets.
- Keep confirmed feedback, backup availability, motor load and prediction in a separate detail row. The active menu item must be highlighted. Each navigation control must change the available information.

## Chart semantics
- DO arc uses 0–10 mg/L for the sample range, with a marker at 5. For a larger real reading expand the scale. Never cap or reinterpret oxygen as a percentage. Missing DO leaves an empty arc.
- Oxygen trace uses 1, 6 or 24 hours ending at 10:00 in the demo. Solid measured series, dashed prediction to +30 min and gold dotted limit. Leave missing samples as gaps. Add a time/value table in the production version.
- Ring shows exclusive hours of primary only, backup only and both off. Demo totals are 12, 3 and 9. For real data include simultaneous and unknown intervals. The denominator must sum to the stated window. Do not mix unrelated sensor units in a pie.
- Energy bars show daily kWh, with a partial current day highlighted. Axis begins at zero. Mark estimates and missing days. Do not derive real energy from current alone.

## Opening
Use assets/Welcome.mp4 once, muted, inline and cover. Use a localized HTML greeting with a working Skip. Remove overlay at end, playback failure or 5.7 seconds. No cartoon, animated logo, fake camera movement or synthetic background. Keep the credit in the footer. In production, begin receiving data immediately and interrupt playback for warnings.
