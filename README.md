# Logo therapist

A self-guided meaning coach in one static page. It is built on Viktor Frankl's logotherapy and adds exercises from ikigai, Naikan, Stoicism and existential philosophy.

- **Today**: a rotating daily question and one weekly task
- **Compass**: nine statements that show which path to meaning you are neglecting
- **Exercises**: fourteen written exercises, filterable by tradition
- **Notebook**: everything you save, with a copy-all backup

## Not a therapist

This is a self-help tool. It does not diagnose or treat anything and is no substitute for professional care. If you are in danger or thinking about ending your life, call your local emergency number. In the Netherlands: 113 or 0800-0113, or chat at [113.nl](https://www.113.nl). Elsewhere: [findahelpline.com](https://findahelpline.com).

## Privacy

- No accounts, no analytics, no cookies, no network requests after the page loads.
- Everything you write is stored in your browser's `localStorage` under the key `logo-therapist-v1`. It never leaves your device and does not sync between devices. Clearing site data deletes it.
- Fonts are self-hosted. A strict Content-Security-Policy blocks all third-party scripts, styles and connections.

## Run it

Plain HTML, CSS and JavaScript with no build step. Open `index.html` through any static server:

```
python3 -m http.server 8000
```

The Talk tab (a Socratic conversation answered by Claude) only appears when the page runs as a Claude artifact. On GitHub Pages it is hidden.

## Credits

Fonts: Noto Serif Display and Hanken Grotesk, both under the SIL Open Font License (see `fonts/`). The exercises paraphrase ideas from Viktor E. Frankl, the Stoics, Naikan practice and existential philosophy.
