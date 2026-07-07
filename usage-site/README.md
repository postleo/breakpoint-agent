# BreakPoint Agent — Usage Site

A multi-page, animated documentation website for BreakPoint Agent, covering all
three access methods (CLI, REST API, Telegram). It's a visual companion to the
root [`USAGE.md`](../USAGE.md).

## Viewing it

It's a fully static site — no build step. Open it any of these ways:

```bash
# Simplest: open the file directly
open usage-site/index.html          # macOS
xdg-open usage-site/index.html      # Linux

# Or serve it (recommended — nicer URLs, no file:// quirks)
cd usage-site
python3 -m http.server 8080
# then visit http://localhost:8080
```

Any static host works too (GitHub Pages, Netlify, S3, etc.) — just publish the
`usage-site/` folder.

## Pages

| File | Purpose |
|------|---------|
| `index.html` | Overview, the pipeline, and the three access methods |
| `setup.html` | Shared install + environment variable reference |
| `cli.html` | Command line guide (commands, three input methods, examples) |
| `api.html` | REST API guide (endpoints, auth, request/response, streaming) |
| `telegram.html` | Telegram bot setup, commands, and guided flow |
| `reference.html` | Input fields, output explanation, troubleshooting |

## Structure

```
usage-site/
  *.html                 # pages
  assets/
    css/styles.css       # design system (terracotta + cyan theme)
    js/components.js      # shared header/footer/nav injection
    js/main.js            # reveals, copy buttons, tabs, timelines, counters
```

## Design notes

- **Palette:** warm terracotta + cyan on a warm cream base, with deep warm-charcoal sections.
- **Type:** Space Grotesk (display), Inter (body), JetBrains Mono (code) via Google Fonts.
- **Theme:** a "stress-test" motif — fault lines, scenario branching, a resilience gauge.
- **Motion:** scroll reveals, a typewriter terminal, animated step timelines, sliding tab
  indicators, count-ups, copy-to-clipboard feedback. All respect `prefers-reduced-motion`.
- Content mirrors [`USAGE.md`](../USAGE.md); update both together when the app changes.
