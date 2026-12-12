# PropStax page: the HTML page

`propstax/` is the whole page: `index.html` with its pictures, fonts and one
script. There is nothing to build or install. It works on phones, tablets and
desktops.

## What to change

1. Put the `propstax/` folder where your site serves files as they are. In a
   Vite app that is the `public/` folder, so the page is at
   `/propstax/index.html`.
2. Then use it in one of two ways:
   - **Inside your header and footer:** put `PropStaxEmbed.jsx` beside your
     platform pages, and use its default export where the PropStax page
     component is now, on `/platforms/propstax`. It shows the page in a
     frame. If the folder sits somewhere else, change `PAGE_URL` at the top
     of the file.
   - **As a page of its own:** link to `/propstax/index.html`. The page has
     its own All Platforms link back to `/platforms`.

## What the frame does

- **Height:** the frame takes the page's height, so the page scrolls with
  yours and never shows a scroll bar of its own.
- **Section dots:** each of the page's seven sections gets an invisible
  marker with the same `data-section` label, at the same height, so the dots
  on the right work as on your other platform pages.
- **"How to Connect Rithmic":** this button scrolls your page to the steps,
  clear of your sticky header (80px; see `HEADER_OFFSET`).
- **Screenshots, larger:** when a visitor opens a desktop screenshot larger,
  the page asks the component which part of the frame is on screen, below
  your header, so the viewer covers the screen and not the top of the frame.
- **Links:** sign-up and help links open in a new tab. All Platforms opens
  `/platforms` in the same tab.
- **Messages:** the page talks only to a frame parent on its own site, and
  the component reads messages only from its own site and its own frame.

## Updating it

- **Links** (each appears once unless noted):
  - `https://app.propstax.com/signup` (twice: hero and Get Started)
  - `https://propstax.com/pricing` (Current Plans)
  - `https://help.propstax.com/connecting-brokers/rithmic/`
  - `https://help.propstax.com`
  - `https://propstax.com/prop-firms`
  - `https://propstax.com`
  - `https://x.com/propstax`
- **Section names:** if you rename or add a `data-section`, change `SECTIONS`
  in `PropStaxEmbed.jsx` to match.
- **Pictures:** replace a file in `img/` under the same name. Each connection
  step has two: the phone capture, shown below 640px, and the desktop one.
- **Caching:** serve `index.html` uncached, or revalidated, so an edit shows
  at once. Give a changed picture a new file name if your pictures are
  cached for long.

## What is in the page

- **The prices** are read from `https://propstax.com/pricing.json` as the
  page loads, so they change when PropStax's do, with nothing for you to
  edit. Each plan shows its monthly price, and under the code Pro's monthly
  price is struck through beside Pro's quarterly price by the month, in the
  code's yellow. If the file cannot be read, the page shows no prices, so it
  never shows an old one. If your site ever sends a Content-Security-Policy,
  its `connect-src` must allow `https://propstax.com`.
- **The hero background** is PropStax's cursor field,
  `js/satellite-dots-cursor.js`. It pauses when the hero is off screen
  and stands still for visitors who ask for reduced motion.
- **The connection steps** show one at a time, with Previous and Next, dots
  (or the list of steps on a desktop), the arrow keys and a swipe on a
  phone. Without script they show as a plain grid.
- **Screenshots, larger:** the five desktop screenshots show at half their
  size or less on every screen. The small arrows button in each one's
  corner, or on a touch screen a tap on the picture, opens it larger in a
  viewer to drag around with a finger or the mouse. A double tap or double
  click zooms out to the whole picture and back in, as a phone's own photo
  viewer does. It closes with its X, Escape, a tap or click beside the
  picture, or the back button or gesture.
- **The fonts** are Archivo, Inter and JetBrains Mono, in `fonts/`, with
  their SIL Open Font License texts.
