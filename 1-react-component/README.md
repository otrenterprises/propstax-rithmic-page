# PropStax page: drop-in React component

`PropStaxPlatformPage.jsx` replaces the PropStax page component on
`/platforms/propstax`. It is written the way the current page is: one
function component, inline styles, and React alone. There is no CSS file, no
package to install and no global script.

## What to change

1. Put `PropStaxPlatformPage.jsx` and the `propstax/` folder side by side,
   wherever your platform pages live.
2. Use its default export where the PropStax page component is now, on the
   same route.

The pictures are imported from `./propstax/` the way Vite imports any asset,
so they build into `/assets` with hashed names, as yours do now. If you
would rather use the logos and screenshots you already have, point those
imports at your files. The 12 `step-…` pictures are new.

## What it changes from the current page

- **Every width.** It follows the window's width as it changes, including a
  phone turned on its side. There are three layouts: phone below 640px,
  tablet below 1024px, and desktop from 1024px. From 1024px to 1279px the
  content keeps clear of the section dots on the right.
- **The connection steps.** They show one at a time, with Previous and Next,
  dots, the arrow keys and a swipe on a phone. A phone shows a phone capture
  of each step. A desktop shows all six steps in a list beside the picture.
- **Screenshots, larger.** The five desktop screenshots show at half their
  size or less on every screen. The small arrows button in each one's
  corner, or on a touch screen a tap on the picture, opens it larger in a
  viewer to drag around with a finger or the mouse. A double tap or double
  click zooms out to the whole picture and back in, as a phone's own photo
  viewer does. It closes with its X, Escape or a tap or click beside the
  picture. It adds no history entry, so it never touches your router, and
  the phone's back gesture leaves the page as it does today.
- **The hero background.** PropStax's cursor field replaces the liquid
  effect. Its engine is inside the file. It pauses when the hero is off
  screen and stands still for visitors who ask for reduced motion.
- **The copy** is PropStax's latest.
- **The prices** are read from `https://propstax.com/pricing.json` as the
  page loads, so they change when PropStax's do, with nothing for you to
  edit. Each plan shows its monthly price, and under the code Pro's monthly
  price is struck through beside Pro's quarterly price by the month, in the
  code's yellow. If the file cannot be read, the page shows no prices, so it
  never shows an old one. If your site ever sends a Content-Security-Policy,
  its `connect-src` must allow `https://propstax.com`.

## What stays the same

- Every section keeps its `data-section` label, so your section dots work as
  before.
- The Rithmic Connection section keeps its id, `rithmic-connection`.
- The colors and font names are your page's own: Archivo, Inter and
  JetBrains Mono.
- The page title is unchanged.

## Notes

- **All Platforms and View All Platforms** are plain links to `/platforms`.
  If you want them to use your router's link, swap them.
- **Checked:** the component was built with Vite and React 18 in a stand-in
  for your layout, with a sticky header and section dots like yours. It was
  looked at on a phone, a tablet, a laptop and a desktop, and while a
  desktop window was narrowed to phone width.
