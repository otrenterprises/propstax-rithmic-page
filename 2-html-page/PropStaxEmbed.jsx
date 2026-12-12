// The PropStax platform page, for rithmic.com/platforms/propstax.
//
// The page is the propstax/ folder beside this file, served by your site as
// it is (from your public folder, for example). This component shows it in a
// frame inside your own header and footer. It needs React alone.
//
// The page tells this component three things, and asks it one, through
// postMessage, and only from your own site:
//   - its height, so the frame is as tall as the page and never scrolls;
//   - where each of its seven sections starts, so the section dots on the
//     right keep working: each section gets a marker here, with the same
//     data-section label, at the same height;
//   - where to scroll when the page's "How to Connect Rithmic" link is
//     pressed;
//   - and it asks which part of the frame is on screen, below the header,
//     when a phone opens a screenshot full size, so the viewer covers the
//     screen and not the top of the frame.
// Links that leave the page open in a new tab, and "All Platforms" opens
// /platforms in this tab.

import { useEffect, useRef, useState } from 'react';

// Where your site serves the page's index.html. Change it if the folder sits
// elsewhere.
const PAGE_URL = '/propstax/index.html';
const PAGE_ORIGIN = typeof window === 'undefined' ? '' : new URL(PAGE_URL, window.location.href).origin;

// The page's sections, in order, as the section dots name them.
const SECTIONS = [
  'Platform',
  'What PropStax Does',
  'Why It Works',
  'See It in Action',
  'Rithmic Connection',
  'Supported',
  'Get Started',
];

// The height of the sticky site header, kept clear when scrolling to a section.
const HEADER_OFFSET = 80;

export default function PropStaxPlatformPage() {
  const frameRef = useRef(null);
  const [height, setHeight] = useState(6400);
  const [tops, setTops] = useState({});

  useEffect(() => {
    document.title = 'PropStax × Rithmic — Compatible Platform';
  }, []);

  useEffect(() => {
    function onMessage(event) {
      const frame = frameRef.current;
      if (event.origin !== PAGE_ORIGIN || !frame || event.source !== frame.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== 'propstax-rithmic') return;

      if (data.type === 'layout') {
        if (Number.isFinite(data.height)) {
          setHeight(Math.min(Math.max(Math.ceil(data.height), 600), 40000));
        }
        if (Array.isArray(data.sections)) {
          const next = {};
          for (const section of data.sections) {
            if (section && SECTIONS.includes(section.label) && Number.isFinite(section.top)) {
              next[section.label] = Math.max(0, section.top);
            }
          }
          setTops(next);
        }
      } else if (data.type === 'scrollTo' && Number.isFinite(data.top)) {
        const frameTop = frame.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: frameTop + data.top - HEADER_OFFSET, behavior: 'smooth' });
      } else if (data.type === 'viewport') {
        const box = frame.getBoundingClientRect();
        const top = Math.max(0, HEADER_OFFSET - box.top);
        const bottom = Math.min(box.height, window.innerHeight - box.top);
        frame.contentWindow.postMessage(
          { source: 'propstax-rithmic-host', type: 'viewport', top: Math.round(top), height: Math.round(bottom - top) },
          PAGE_ORIGIN
        );
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div style={{ position: 'relative', background: '#000', minHeight: '100vh' }}>
      {SECTIONS.map((label, i) => (
        <div
          key={label}
          id={label === 'Rithmic Connection' ? 'rithmic-connection' : undefined}
          data-section={label}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            width: 1,
            height: 1,
            top: tops[label] ?? i * 900,
            scrollMarginTop: HEADER_OFFSET,
            pointerEvents: 'none',
          }}
        />
      ))}
      <iframe
        ref={frameRef}
        src={PAGE_URL}
        title="PropStax"
        allow="clipboard-write"
        style={{ display: 'block', width: '100%', height, border: 0 }}
      />
    </div>
  );
}
