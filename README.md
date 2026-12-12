# PropStax page on rithmic.com: ways to update it

This is an updated PropStax page for `/platforms/propstax`, in two forms.
Both are the same page, with the same copy, pictures and behavior. Pick
whichever suits you. In both, the plans' prices are read from PropStax as the
page loads, so they stay current with nothing needed for future edits.

1. **`1-react-component/`.** A replacement for the current page component,
   in its style: one function component, inline styles and React alone,
   with its pictures beside it.
2. **`2-html-page/`.** The page as a plain HTML file with its pictures, fonts
   and script, for your site to serve. Show it inside your header and footer
   with the small `PropStaxEmbed.jsx` included, or link to it as a page of
   its own.
3. **Your AI of choice.** Give either folder to your AI assistant and have it
   fit the page to your standards, if the code doesn't already meet them. A
   prompt to start from is below.
4. **None of these.** If neither option works for you, you can make the two
   changes by hand on the current page: change the "It Only Reads" heading in
   the "Why it works" section to "Built to Track Trades, Not Track You", and
   either have the pricing section read the live prices as the included files
   do, or remove the figures from it altogether.

Each folder has a README with the details.

## Prompt for an AI assistant

Paste this, with the folder you picked attached or open in your editor:

```
This folder holds an updated vendor page for PropStax on our site, at
/platforms/propstax. Fit it into our codebase the way our other platform
pages are built. Keep the copy, the pictures, the section ids and the
data-section labels exactly as they are. Keep the price read from
https://propstax.com/pricing.json as the page loads; if the file cannot be
read, show no prices. Keep the hero's cursor effect, which pauses when the
hero is off screen and stays still for visitors who ask for reduced motion.
Tell me before changing anything else.
```

## Questions

Reply to the email this link came in.

The PropStax team
