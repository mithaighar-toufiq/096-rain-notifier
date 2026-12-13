# #096 — Rain Notifier (Intermediate)

Rain-alert rules over a simulated hourly forecast, with a simulated notification log.

## Features
- Deterministic seeded forecast generator: same city + date + scenario always gives the same 24-hour probability/rainfall curve (diurnal shape + pseudo-random variation), shown as a bar chart with peak probability and total mm.
- Threshold rules (probability % OR mm/hour) with add/delete and validation; a labelled sample rule is preloaded.
- "Run check" evaluates every rule against the forecast and writes simulated notifications (or a no-alert entry) to a persistent log.
- Rules, log, and scenario seed persist in `localStorage`; empty states throughout.

## Run
Open `index.html` directly in a browser (`file://` works). No server or internet needed.

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript, inline SVG logo, `localStorage`. No CDN, external assets, or APIs.

## Honest limits
- **Simulated forecast (labelled in the UI):** generated locally by a seeded model — it is not real weather and must not be used for real decisions.
- Notifications are simulated log entries only; nothing is pushed to a phone or sent anywhere.
- Checks run only when you press the button (no background scheduling in a static page).

Built by MITHAIGHAR TOUFIQ
