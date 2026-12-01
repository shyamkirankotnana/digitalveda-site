# Digital Veda website (Growth Arcade)

The new [digitalveda.in](https://digitalveda.in/): a cartoon "growth arcade" for local businesses. Built with Vite, three.js, GSAP ScrollTrigger, Lenis and anime.js. The free tools are built separately in [digitalveda-tools](https://github.com/shyamkirankotnana/digitalveda-tools).

## Edit the text

All text, prices, links, contact details and testimonials are in [`src/content.js`](src/content.js).

- `email` is empty by default, so the email row stays hidden until you add an address.
- Testimonials: each person's name and role is filled in, but the quote is empty. Paste the original quotes from the old site; a card only appears once its quote is filled, and the whole section stays hidden until then.
- Plan prices have an optional `period` (for example "per month") that shows only when filled.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # static files in dist/ (index.html and privacy.html)
```

## Checks

- `?selftest=1` runs the built-in checks (nav links, WhatsApp message, rupee format, hidden testimonials, hero, card contrast) and shows `SELFTEST PASS n/n`.
- `?nowebgl=1` forces the flat SVG street that phones without WebGL (and visitors who prefer reduced motion) see.

## Share image

Run **Render share image** from the Actions tab. It builds the site and writes `public/og.png` (1200x630) from the hero.

## Deploy

`dist/` is a plain static site with relative paths. Put it at the web root with the free tools from `digitalveda-tools` under `/tools/`. The contact form only opens WhatsApp, so no server is needed.

## Licence

MIT. © 2026 Digitalveda Marketing Concepts.
