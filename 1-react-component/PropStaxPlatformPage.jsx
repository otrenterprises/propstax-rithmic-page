// PropStax × Rithmic platform page, for /platforms/propstax.
//
// A drop-in replacement for the current PropStax page component, written the
// way that page is: one function component, inline styles, React alone.
// Nothing else to install, no CSS file, no global script. The pictures are
// imported from ./propstax/ beside this file, as Vite imports any asset.
//
// What changed from the current page:
//   - It follows the window's width as it changes (rotation, resize). Three
//     layouts: phone below 640px, tablet below 1024px, desktop from 1024px.
//   - From 1024px to 1279px the content keeps clear of the section dots.
//   - The six connection steps show one at a time with Previous and Next,
//     the phone capture on a phone, and on a desktop beside a list of all six.
//   - The hero's background is PropStax's cursor field (the engine is below,
//     unchanged), in place of the liquid effect.
//   - The copy and pricing are PropStax's latest.
// Every section keeps its data-section label, and #rithmic-connection its id,
// so the section dots and links work as before.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import propstaxLogo from './propstax/logo-on-dark.png';
import rithmicLogo from './propstax/RithmicLogo_White_Cropped.png';
import shotAccount from './propstax/01-account-page.jpg';
import shotEvaluations from './propstax/02-evaluations.jpg';
import shotDashboard from './propstax/03-dashboard.jpg';
import shotPayoutRules from './propstax/04-funded-payout-rules.jpg';
import shotCalendar from './propstax/05-calendar.jpg';
import shotPhoneDashboard from './propstax/07-phone-dashboard.jpg';
import shotPhoneEvaluations from './propstax/08-phone-evaluations.jpg';
import step1Phone from './propstax/step-1-pick-rithmic-phone.jpg';
import step2Phone from './propstax/step-2-pick-your-firm-phone.jpg';
import step3Phone from './propstax/step-3-sign-in-phone.jpg';
import step4Phone from './propstax/step-4-pick-accounts-phone.jpg';
import step5Phone from './propstax/step-5-describe-new-accounts-phone.jpg';
import step6Phone from './propstax/step-6-sync-complete-phone.jpg';
import step1Desktop from './propstax/step-1-pick-rithmic-desktop.jpg';
import step2Desktop from './propstax/step-2-pick-your-firm-desktop.jpg';
import step3Desktop from './propstax/step-3-sign-in-desktop.jpg';
import step4Desktop from './propstax/step-4-pick-accounts-desktop.jpg';
import step5Desktop from './propstax/step-5-describe-new-accounts-desktop.jpg';
import step6Desktop from './propstax/step-6-sync-complete-desktop.jpg';

// ---- Colors and type: the current page's own -------------------------------
const MINT = '#5EE0B0';
const EMERALD = '#07402F';
const AMBER = '#FFC857';
const CORAL = '#FF8370';
const FOREST = '#031C15';
const TEXT = '#F4FFF9';
const CARD_BG = '#04241b';
const DISPLAY = "'Archivo', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const BODY = "'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO = "'JetBrains Mono', Monaco, Consolas, 'Courier New', monospace";
const rgba = (hex, a) => {
  const n = hex.replace('#', '');
  return `rgba(${parseInt(n.slice(0, 2), 16)},${parseInt(n.slice(2, 4), 16)},${parseInt(n.slice(4, 6), 16)},${a})`;
};
const mint = (a) => rgba(MINT, a);
const CARD = { background: CARD_BG, border: `1px solid ${mint(0.14)}`, borderRadius: 14 };
const EYEBROW = { display: 'inline-block', fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: MINT, fontFamily: MONO };

// ---- Links ------------------------------------------------------------------
const SIGNUP_URL = 'https://app.propstax.com/signup';
const SITE_URL = 'https://propstax.com';
const PRICING_URL = 'https://propstax.com/pricing';
const FIRMS_URL = 'https://propstax.com/prop-firms';
const HELP_URL = 'https://help.propstax.com';
const GUIDE_URL = 'https://help.propstax.com/connecting-brokers/rithmic/';
const X_URL = 'https://x.com/propstax';

// ---- Copy -------------------------------------------------------------------
const FEATURES = [
  { tag: 'Know which needs you first', title: 'Drawdown', body: 'See the drawdown on every evaluation and funded account as of your last sync. The ones closest to their limit are at the top, so you see them first.' },
  { tag: 'Target, days, consistency', title: 'Evaluation Progress', body: "See how far you are from each evaluation's profit target, how many days you've traded, and whether you're within the firm's consistency rule." },
  { tag: 'Days, Q-days, consistency, buffer', title: 'Payout Rules', body: "See every funded account's payout rules, with a check next to each one you've met, so you know what's still missing before you ask for a payout." },
  { tag: 'Costs and payouts', title: 'One Ledger', body: 'Track every evaluation fee, reset, activation and payout, so you can see how profitable you really are, without spreadsheets.' },
];

const PILLARS = [
  { icon: 'shield', title: 'Read-Only', body: "PropStax can't place, modify or cancel an order." },
  { icon: 'key', title: 'Login Never Stored', body: 'PropStax uses your Rithmic login to sync and never stores it.' },
  { icon: 'sync', title: 'Syncs When You Ask', body: "PropStax only connects when you press Sync, and signs out of Rithmic when it's done." },
  { icon: 'grid', title: 'Every Firm, One View', body: 'All your accounts, from every firm, in one dashboard and one calendar.' },
];

const SHOWCASE = [
  { img: shotEvaluations, w: 1600, h: 536, title: 'Evaluations', body: 'See how close each evaluation is to passing, with its drawdown, trading days and consistency.' },
  { img: shotDashboard, w: 1600, h: 1000, title: 'Dashboard', body: 'All your accounts on one screen, with the ones that matter most at the top.' },
  { img: shotPayoutRules, w: 1600, h: 439, title: 'Payout Rules', body: 'All your payout criteria in one easy-to-read location.' },
  { img: shotCalendar, w: 1600, h: 1000, title: 'P&L Calendar', body: 'A P&L calendar with daily, weekly and monthly views, all broken down to the stats you want to see.' },
];

const STEPS = [
  { title: 'Pick Data Feed', phone: step1Phone, desktop: step1Desktop, body: 'In PropStax, click Sync in the top bar (or Sync Accounts on a new dashboard), keep Prop firm account selected and pick Rithmic.' },
  { title: 'Pick Your Firm', phone: step2Phone, desktop: step2Desktop, body: 'Search for your prop firm and pick it.' },
  { title: 'Sign In', phone: step3Phone, desktop: step3Desktop, body: "Enter your Rithmic username and password as you would on any other platform, tick I'm not logged in to this account on any other device, and click Sign in." },
  { title: 'Pick Accounts', phone: step4Phone, desktop: step4Desktop, body: 'Tick the accounts you want to track and click Sync.' },
  { title: 'Classify New', phone: step5Phone, desktop: step5Desktop, body: "The first time, pick each new account's type, size and plan, and add the fee you paid if you like. With Same for every account ticked, the other rows follow the first. Click Continue to sync." },
  { title: 'Complete', phone: step6Phone, desktop: step6Desktop, body: "If PropStax shows your new accounts' rules, check them and click Complete. Each account then shows Synced. Click Back to dashboard." },
];
// The captures' sizes, so the frame keeps its height before a picture loads.
const STEP_PHONE_SIZE = { w: 840, h: 1866 };
const STEP_DESKTOP_SIZE = { w: 960, h: 866 };

const SUPPORTED = [
  { label: 'Accounts', value: 'Prop firm accounts (evaluations, funded accounts, or live) as well as some personal accounts' },
  { label: 'Firms', value: "Any prop firm on Rithmic. If yours isn't set up yet, we add it on request.", link: { href: FIRMS_URL, text: 'See prop firms' } },
  { label: 'Markets', value: "Any market available on your prop firm or personal broker's Rithmic connection" },
  { label: 'Read at each sync', value: 'Your balances, risk settings, fills, commissions and daily P&L, plus your trade history' },
  { label: 'Never', value: 'Places, modifies or cancels any order, or stores your Rithmic login or password' },
  { label: 'Gateways', value: 'Any gateway your firm offers' },
  { label: 'Accounts in total', value: 'No limit' },
  { label: 'Devices', value: 'Any modern browser, on desktop or phone. Nothing to install' },
];

const PLANS = [
  { tier: 'basic', name: 'Basic', body: 'All your prop firms and accounts, drawdown tracking, the P&L calendar, the payout and cost ledger, and spreadsheet import' },
  { tier: 'pro', name: 'Pro', body: 'Everything in Basic plus full journaling capabilities, personal, perpetual prop and crypto account syncs, AI MCP connections, and more.' },
];
const DISCOUNT_CODE = 'RITHMIC';

// ---- The prices ---------------------------------------------------------------
// Read from propstax.com/pricing.json as the page loads, so they change when
// PropStax's do, with nothing to edit here. The file is built with PropStax's
// own pricing page: the prices alone, one entry for each billing term, each
// with the months it covers and each plan's price for it, null where a plan is
// not sold on that term. Each plan card shows its monthly price; under the
// code, Pro's monthly price struck through, then Pro quarterly's price a month
// and what it bills. Where the file cannot be read, or holds a figure that is
// not a price, the page shows no prices, as before.
const PRICING_JSON = 'https://propstax.com/pricing.json';
const isPrice = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0 && n < 100000;
const money = (n) => `$${Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2)}`;

// Each plan's monthly price and Pro's quarterly price, or null where the file
// is not one to show.
function readPricing(file) {
  if (!file || file.currency !== 'USD' || !Array.isArray(file.prices)) return null;
  const out = { basic: null, pro: null, proQuarter: null };
  for (const entry of file.prices) {
    const months = entry ? entry.months : undefined;
    if (!Number.isInteger(months) || months < 1 || months > 36) return null;
    for (const tier of ['basic', 'pro']) {
      const price = entry[tier];
      if (price === null || price === undefined) continue;
      if (!isPrice(price)) return null;
      if (months === 1) out[tier] = price;
      if (months === 3 && tier === 'pro') out.proQuarter = price;
    }
  }
  return out.basic || out.pro ? out : null;
}

// Pro quarterly's price a month, only where it is whole cents and less than
// Pro monthly's, or null.
function quarterMonthly(pricing) {
  if (!pricing || !pricing.pro || !pricing.proQuarter) return null;
  const cents = Math.round(pricing.proQuarter * 100);
  if (cents % 3 !== 0 || cents / 3 >= Math.round(pricing.pro * 100)) return null;
  return cents / 3 / 100;
}

function usePricing() {
  const [pricing, setPricing] = useState(null);
  useEffect(() => {
    if (typeof fetch !== 'function') return undefined;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    fetch(PRICING_JSON, { credentials: 'omit', signal: controller ? controller.signal : undefined })
      .then((res) => (res.ok ? res.json() : null))
      .then((file) => setPricing(readPricing(file)))
      .catch(() => {});
    return () => {
      if (controller) controller.abort();
    };
  }, []);
  return pricing;
}

function PlanPrice({ amount }) {
  return (
    <p style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '-2px 0 4px' }}>
      <span style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 800, color: TEXT, lineHeight: 1.15 }}>{money(amount)}</span>
      <span style={{ fontSize: 14, color: '#8fa79c' }}>/ month</span>
    </p>
  );
}

// ---- Icons (Lucide's paths, drawn here so nothing is imported) --------------
const ICONS = {
  ext: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  left: ['m12 19-7-7 7-7', 'M19 12H5'],
  right: ['M5 12h14', 'm12 5 7 7-7 7'],
  down: ['M12 5v14', 'm19 12-7 7-7-7'],
  prev: ['m15 18-6-6 6-6'],
  next: ['m9 18 6-6-6-6'],
  check: ['M20 6 9 17l-5-5'],
  copy: ['M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z'],
  alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  zoom: ['M15 3h6v6', 'm21 3-7 7', 'm3 21 7-7', 'M9 21H3v-6'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  book: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  shield: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  key: ['M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z', 'M16.5 7.5h.01'],
  sync: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
  grid: ['M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z', 'M4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z'],
};

function Icon({ name, size = 16, color = 'currentColor', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, ...style }}>
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// ---- The window's width, kept current --------------------------------------
function useViewportWidth() {
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 1200 : window.innerWidth));
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);
  return width;
}

// ---- The cursor field (PropStax's engine, unchanged) ------------------------
const createCursorField = (function (global) {
/**
 * PropStax × Rithmic — Satellite Dots Cursor Field + Liquid Ether Engine
 *
 * Blends an annular ring of satellite dots around the cursor
 * with the viscous fluid drift and emerald/mint/amber color palette of
 * Rithmic's current PropStax preview page.
 *
 * Supported modes:
 *   - 'hybrid'      : Satellite dots cursor ring + viscous liquid-ether plumes
 *   - 'satellite' : Satellite dots cursor ring only (Rithmic colors & fluid motion)
 *   - 'liquid'      : Rithmic viscous liquid-ether plumes only (original preview style)
 *   - 'off'         : Static dark forest background
 */
  'use strict';

  // Exact Rithmic × PropStax preview color lobes
  var COLOR_LOBES = [
    [94, 224, 176],  // #5EE0B0 — PropStax Electric Mint
    [26, 166, 118],  // #1AA676 — Rithmic Luminous Jade
    [255, 200, 87],  // #FFC857 — Rithmic Preview Warm Golden Amber
    [168, 245, 216], // #A8F5D8 — Soft Ice-Mint Highlight
    [94, 224, 176]   // Wrap smoothly back to Electric Mint
  ];

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function samplePalette(t) {
    var wrapped = ((t % 1) + 1) % 1;
    var scaled = wrapped * (COLOR_LOBES.length - 1);
    var idx = Math.floor(scaled);
    var frac = scaled - idx;
    // Smoothstep interpolation between color lobes
    var s = frac * frac * (3 - 2 * frac);
    var c0 = COLOR_LOBES[idx];
    var c1 = COLOR_LOBES[Math.min(idx + 1, COLOR_LOBES.length - 1)];
    return [
      Math.round(lerp(c0[0], c1[0], s)),
      Math.round(lerp(c0[1], c1[1], s)),
      Math.round(lerp(c0[2], c1[2], s))
    ];
  }

  // Deterministic hash so jittered grid doesn't pop on resize
  function hash2D(ix, iy) {
    var n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function createSatelliteDotsField(sectionEl, canvasEl, options) {
    if (!sectionEl || !canvasEl) return null;

    var ctx = canvasEl.getContext('2d', { alpha: true });
    if (!ctx) return null;

    var opts = Object.assign(
      {
        mode: 'hybrid',
        respectReducedMotion: true,
        anchorBiasX: 0.38,
        anchorBiasY: 0.52
      },
      options || {}
    );

    var reducedMotionQuery =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)');
    var width = 0;
    var height = 0;
    var dpr = 1;
    var particles = [];
    var rafId = null;
    var isVisible = true;
    var destroyed = false;
    var startTime = performance.now();
    var lastFrameTime = startTime;

    // Pointer & viscous fluid spring state
    var pointer = {
      active: false,
      x: 0,
      y: 0,
      lastMoveAt: 0
    };

    // Primary ring center (heavily damped)
    var ring = { x: 0, y: 0, vx: 0, vy: 0 };
    // Secondary deeper liquid plume center (extra viscous trail like Rithmic LiquidEther)
    var plume = { x: 0, y: 0, vx: 0, vy: 0 };

    function buildGrid() {
      particles = [];
      if (width <= 0 || height <= 0) return;

      var isCompact = width < 640;
      var spacing = isCompact ? 25 : 30;
      var jitterAmp = spacing * 0.34;
      var cols = Math.ceil(width / spacing) + 2;
      var rows = Math.ceil(height / spacing) + 2;
      var offsetX = -spacing * 0.5;
      var offsetY = -spacing * 0.5;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var h1 = hash2D(c, r);
          var h2 = hash2D(c + 59, r + 97);
          var h3 = hash2D(c + 173, r + 211);
          particles.push({
            x: offsetX + c * spacing + (h1 - 0.5) * 2 * jitterAmp,
            y: offsetY + r * spacing + (h2 - 0.5) * 2 * jitterAmp,
            phase: h3 * Math.PI * 2,
            sizeScale: 0.84 + h1 * 0.34
          });
        }
      }
    }

    function resize() {
      var rect = sectionEl.getBoundingClientRect();
      var nextW = Math.max(1, Math.round(rect.width));
      var nextH = Math.max(1, Math.round(rect.height));
      dpr = Math.min(global.devicePixelRatio || 1, 2);

      if (nextW === width && nextH === height) return;
      var firstInit = width === 0 && height === 0;
      width = nextW;
      height = nextH;

      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (firstInit) {
        ring.x = width * opts.anchorBiasX;
        ring.y = height * opts.anchorBiasY;
        plume.x = width * (opts.anchorBiasX - 0.04);
        plume.y = height * (opts.anchorBiasY + 0.08);
        pointer.x = ring.x;
        pointer.y = ring.y;
      } else {
        ring.x = clamp(ring.x, 0, width);
        ring.y = clamp(ring.y, 0, height);
        plume.x = clamp(plume.x, 0, width);
        plume.y = clamp(plume.y, 0, height);
      }

      buildGrid();
      renderFrame(performance.now(), true);
    }

    function drawLiquidPlumes(t, cx, cy, px, py) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      var minDim = Math.min(width, height);
      var rAmber = Math.max(200, minDim * 0.46);
      var rMint = Math.max(240, minDim * 0.56);
      var rEmerald = Math.max(280, minDim * 0.68);

      // Plume 1: Warm golden amber fluid lobe (matches Rithmic preview warm glow)
      var ax = px + Math.sin(t * 0.55) * (width * 0.06);
      var ay = py + Math.cos(t * 0.43) * (height * 0.08);
      var gAmber = ctx.createRadialGradient(ax, ay, 0, ax, ay, rAmber);
      var amberAlpha = opts.mode === 'liquid' ? 0.30 : 0.22;
      gAmber.addColorStop(0, 'rgba(255, 192, 74, ' + amberAlpha + ')');
      gAmber.addColorStop(0.45, 'rgba(204, 132, 30, ' + (amberAlpha * 0.52) + ')');
      gAmber.addColorStop(1, 'rgba(3, 28, 21, 0)');
      ctx.fillStyle = gAmber;
      ctx.fillRect(0, 0, width, height);

      // Plume 2: Electric PropStax mint fluid lobe following cursor lead
      var mx = cx + Math.cos(t * 0.48 + 1.4) * (width * 0.08);
      var my = cy + Math.sin(t * 0.39 + 0.9) * (height * 0.07);
      var gMint = ctx.createRadialGradient(mx, my, 0, mx, my, rMint);
      var mintAlpha = opts.mode === 'liquid' ? 0.26 : 0.18;
      gMint.addColorStop(0, 'rgba(94, 224, 176, ' + mintAlpha + ')');
      gMint.addColorStop(0.5, 'rgba(16, 128, 90, ' + (mintAlpha * 0.55) + ')');
      gMint.addColorStop(1, 'rgba(3, 28, 21, 0)');
      ctx.fillStyle = gMint;
      ctx.fillRect(0, 0, width, height);

      // Plume 3: Deep emerald counter-current
      var ex = width * 0.68 + Math.sin(t * 0.31 + 2.5) * (width * 0.12);
      var ey = height * 0.42 + Math.cos(t * 0.27 + 1.9) * (height * 0.12);
      var gEmerald = ctx.createRadialGradient(ex, ey, 0, ex, ey, rEmerald);
      gEmerald.addColorStop(0, 'rgba(15, 118, 84, 0.32)');
      gEmerald.addColorStop(0.58, 'rgba(7, 64, 47, 0.18)');
      gEmerald.addColorStop(1, 'rgba(3, 28, 21, 0)');
      ctx.fillStyle = gEmerald;
      ctx.fillRect(0, 0, width, height);

      ctx.restore();
    }

    function drawCapsule(x, y, length, thickness, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      var halfL = length * 0.5;
      var r = thickness * 0.5;
      var bodyHalf = Math.max(0, halfL - r);

      ctx.beginPath();
      ctx.arc(-bodyHalf, 0, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(bodyHalf, 0, r, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawSatelliteDots(t, cx, cy, vx, vy) {
      var minDim = Math.min(width, height);
      var isMobile = width < 640;

      // Responsive annular ring dimensions
      var peakRadius = clamp(minDim * (isMobile ? 0.36 : 0.41), 115, 295);
      var bandHalfWidth = peakRadius * 0.54;
      var innerClear = peakRadius * 0.46;
      var outerLimit = peakRadius + bandHalfWidth * 1.35;

      // Subtle fluid curl from cursor velocity
      var speed = Math.hypot(vx, vy);
      var velAngle = Math.atan2(vy, vx);
      var swirlStrength = clamp(speed * 0.014, 0, 0.34);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var dx = p.x - cx;
        var dy = p.y - cy;

        // Fast bounding-box check before hypot/atan2
        if (Math.abs(dx) > outerLimit + 45 || Math.abs(dy) > outerLimit + 45) {
          ctx.fillStyle = 'rgba(94, 224, 176, 0.11)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.05, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        var dist = Math.hypot(dx, dy);
        var angle = Math.atan2(dy, dx);

        // Organic fluid wave distortion along the ring perimeter
        var wave =
          Math.sin(angle * 3 + t * 0.95) * (peakRadius * 0.065) +
          Math.cos(angle * 5 - t * 0.68 + p.phase * 0.25) * (peakRadius * 0.038);

        var effectiveDist = dist - wave;

        // Annular envelope: hollow calm center -> vibrant capsule band -> ambient dots
        var ringDelta = (effectiveDist - peakRadius) / bandHalfWidth;
        var envelope = Math.exp(-ringDelta * ringDelta * 2.15);

        if (effectiveDist < innerClear) {
          var innerFade = clamp(effectiveDist / innerClear, 0, 1);
          envelope *= innerFade * innerFade;
        }

        // Subtle breathing shimmer per particle
        var breath = 0.9 + 0.1 * Math.sin(t * 1.8 + p.phase);
        var k = clamp(envelope * breath, 0, 1);

        if (k < 0.06) {
          ctx.fillStyle = 'rgba(94, 224, 176, 0.11)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.05, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        // Rotating multi-lobe color field in Rithmic's mint / jade / warm amber palette
        var colorPhase =
          angle / (Math.PI * 2) +
          t * 0.045 +
          Math.sin(effectiveDist * 0.012 - t * 0.4) * 0.08;
        var rgb = samplePalette(colorPhase);

        var length = lerp(1.8, isMobile ? 7.8 : 9.8, k) * p.sizeScale;
        var thickness = lerp(1.4, isMobile ? 2.6 : 3.2, k);
        var alpha = lerp(0.14, 0.92, Math.pow(k, 0.78));

        // Radial orientation from ring center + gentle viscous wake deflection
        var wakeDeflect = Math.sin(angle - velAngle) * swirlStrength * k;
        var capsuleAngle = angle + wakeDeflect;

        // Subtle radial displacement push (lift)
        var lift = k * (isMobile ? 4.5 : 7.5);
        var drawX = p.x + Math.cos(angle) * lift;
        var drawY = p.y + Math.sin(angle) * lift;

        ctx.fillStyle =
          'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha.toFixed(3) + ')';
        drawCapsule(drawX, drawY, length, thickness, capsuleAngle);
      }
    }

    function renderFrame(now, forceStatic) {
      if (destroyed || width <= 0 || height <= 0) return;

      var dt = clamp((now - lastFrameTime) / 1000, 0.001, 0.05);
      lastFrameTime = now;
      var t = (now - startTime) / 1000;

      ctx.clearRect(0, 0, width, height);

      if (opts.mode === 'off') return;

      var isReduced =
        opts.respectReducedMotion &&
        reducedMotionQuery &&
        reducedMotionQuery.matches;

      // Autonomous Lissajous liquid wander (stays alive when stationary or on touch devices)
      var idleElapsed = (now - pointer.lastMoveAt) / 1000;
      var pointerFresh = pointer.active && idleElapsed < 4.5;
      var wanderScale = pointerFresh ? 0.34 : 1.0;

      var wanderX =
        Math.sin(t * 0.46) * (width * 0.11 * wanderScale) +
        Math.cos(t * 0.29 + 1.1) * (width * 0.05 * wanderScale);
      var wanderY =
        Math.cos(t * 0.38 + 0.6) * (height * 0.12 * wanderScale) +
        Math.sin(t * 0.61) * (height * 0.04 * wanderScale);

      var baseX = pointerFresh ? pointer.x : width * opts.anchorBiasX;
      var baseY = pointerFresh ? pointer.y : height * opts.anchorBiasY;
      var targetX = clamp(baseX + (isReduced ? 0 : wanderX), width * 0.06, width * 0.94);
      var targetY = clamp(baseY + (isReduced ? 0 : wanderY), height * 0.08, height * 0.92);

      if (forceStatic || isReduced) {
        ring.x = targetX;
        ring.y = targetY;
        ring.vx = 0;
        ring.vy = 0;
        plume.x = targetX;
        plume.y = targetY;
      } else {
        // Heavily damped viscous fluid spring (~0.6s-1.5s smooth lag across large sweeps)
        var ringSpring = 5.4;
        var ringDamp = Math.exp(-3.6 * dt);
        ring.vx = (ring.vx + (targetX - ring.x) * ringSpring * dt) * ringDamp;
        ring.vy = (ring.vy + (targetY - ring.y) * ringSpring * dt) * ringDamp;
        ring.x += ring.vx * dt * 15;
        ring.y += ring.vy * dt * 15;

        var plumeSpring = 2.8;
        var plumeDamp = Math.exp(-2.6 * dt);
        plume.vx = (plume.vx + (targetX - plume.x) * plumeSpring * dt) * plumeDamp;
        plume.vy = (plume.vy + (targetY - plume.y) * plumeSpring * dt) * plumeDamp;
        plume.x += plume.vx * dt * 12;
        plume.y += plume.vy * dt * 12;
      }

      if (opts.mode === 'hybrid' || opts.mode === 'liquid') {
        drawLiquidPlumes(t, ring.x, ring.y, plume.x, plume.y);
      }

      if (opts.mode === 'hybrid' || opts.mode === 'satellite') {
        drawSatelliteDots(t, ring.x, ring.y, ring.vx, ring.vy);
      }
    }

    function loop(now) {
      if (destroyed) return;
      var isReduced =
        opts.respectReducedMotion &&
        reducedMotionQuery &&
        reducedMotionQuery.matches;

      if (!isVisible || opts.mode === 'off' || isReduced) {
        rafId = null;
        if (isReduced || opts.mode === 'off') {
          renderFrame(now, true);
        }
        return;
      }

      renderFrame(now, false);
      rafId = global.requestAnimationFrame(loop);
    }

    function ensureRunning() {
      sectionEl.setAttribute('data-cursor-mode', opts.mode);
      if (rafId == null && !destroyed) {
        lastFrameTime = performance.now();
        rafId = global.requestAnimationFrame(loop);
      }
    }

    function onPointerMove(e) {
      var rect = sectionEl.getBoundingClientRect();
      if (
        e.clientY < rect.top - 140 ||
        e.clientY > rect.bottom + 140 ||
        rect.width <= 0
      ) {
        return;
      }
      pointer.x = clamp(e.clientX - rect.left, 0, rect.width);
      pointer.y = clamp(e.clientY - rect.top, 0, rect.height);
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
      ensureRunning();
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    global.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

    var resizeObserver = null;
    if (global.ResizeObserver) {
      resizeObserver = new global.ResizeObserver(resize);
      resizeObserver.observe(sectionEl);
    } else {
      global.addEventListener('resize', resize);
    }

    var intersectionObserver = null;
    if (global.IntersectionObserver) {
      intersectionObserver = new global.IntersectionObserver(
        function (entries) {
          if (!entries[0]) return;
          isVisible = entries[0].isIntersecting;
          if (isVisible) ensureRunning();
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(sectionEl);
    }

    resize();
    ensureRunning();

    return {
      setMode: function (nextMode) {
        opts.mode = nextMode;
        sectionEl.setAttribute('data-cursor-mode', nextMode);
        renderFrame(performance.now(), false);
        ensureRunning();
      },
      getMode: function () {
        return opts.mode;
      },
      resize: resize,
      destroy: function () {
        destroyed = true;
        if (rafId != null) global.cancelAnimationFrame(rafId);
        global.removeEventListener('pointermove', onPointerMove);
        sectionEl.removeEventListener('pointerleave', onPointerLeave);
        if (resizeObserver) resizeObserver.disconnect();
        else global.removeEventListener('resize', resize);
        if (intersectionObserver) intersectionObserver.disconnect();
      }
    };
  }

  return createSatelliteDotsField;
})(typeof window !== 'undefined' ? window : {});

function useCursorField(sectionRef, canvasRef) {
  useEffect(() => {
    if (!sectionRef.current || !canvasRef.current) return undefined;
    const field = createCursorField(sectionRef.current, canvasRef.current, { mode: 'hybrid', anchorBiasX: 0.36, anchorBiasY: 0.52 });
    return () => {
      if (field) field.destroy();
    };
  }, [sectionRef, canvasRef]);
}

// ---- A desktop screenshot, enlarged ----------------------------------------
// The desktop screenshots show at half their size or less on every screen.
// The arrows button in each one's corner, or on a touch screen a tap on the
// picture, opens it in a viewer at three quarters of its own size, to drag
// around with a finger or the mouse. A double tap or a double click zooms out
// to the whole picture and back in. It closes with its X, Escape or a tap or
// click beside the picture. It adds no history entry, so it never touches the
// router.
const coarsePointer = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

function Shot({ src, w, h, alt, style, isPhone, onEnlarge, lazy }) {
  const open = () => onEnlarge({ src, alt, w, h });
  return (
    <div style={{ position: 'relative' }}>
      <img
        src={src}
        width={w}
        height={h}
        alt={alt}
        loading={lazy ? 'lazy' : undefined}
        decoding={lazy ? 'async' : undefined}
        onClick={() => {
          if (isPhone || coarsePointer()) open();
        }}
        style={style}
      />
      <button
        type="button"
        onClick={open}
        aria-label={`Enlarge: ${alt}`}
        style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, padding: 0, borderRadius: '50%', border: `1px solid ${mint(0.45)}`, background: 'rgba(3,28,21,0.88)', cursor: 'pointer' }}
      >
        <Icon name="zoom" size={15} color={MINT} />
      </button>
    </div>
  );
}

function ShotViewer({ shot, onClosed }) {
  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const imgRef = useRef(null);
  const openedAt = useRef(0);
  const lastTap = useRef(null);
  const anchor = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const [dragging, setDragging] = useState(false);
  // Whether the picture can zoom out (it is larger than the screen) and
  // whether a mouse can drag it (it overflows the viewer).
  const [room, setRoom] = useState({ canZoom: true, canDrag: false });
  const coarse = coarsePointer();
  // Zoomed in (fitWidth null), the picture is three quarters of its own size;
  // zoomed out, it is the width that fits the whole picture on the screen.
  const [fitWidth, setFitWidth] = useState(null);
  const [hint, setHint] = useState(true);
  const zoomWidth = shot ? Math.round(shot.w * 0.75) : 0;
  const zoomed = fitWidth === null;

  const measureFit = () => {
    const box = scrollRef.current.getBoundingClientRect();
    return Math.max(1, Math.floor(Math.min(box.width - 24, ((box.height - 24) * shot.w) / shot.h)));
  };
  const overflows = () => {
    const el = scrollRef.current;
    return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
  };
  const readRoom = () => {
    if (!shot || !scrollRef.current) return;
    const next = { canZoom: measureFit() < Math.round(shot.w * 0.75), canDrag: !coarsePointer() && overflows() };
    setRoom((current) => (current.canZoom === next.canZoom && current.canDrag === next.canDrag ? current : next));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !shot || dialog.open || !dialog.showModal) return undefined;
    const root = document.documentElement;
    const overflowBefore = root.style.overflow;
    root.style.overflow = 'hidden';
    setFitWidth(null);
    setHint(true);
    lastTap.current = null;
    dialog.showModal();
    scrollRef.current.scrollTo(0, 0);
    openedAt.current = performance.now();
    readRoom();
    return () => {
      root.style.overflow = overflowBefore;
    };
  }, [shot]);

  // Zoomed out, the picture keeps fitting the viewer when the phone turns.
  // The viewer's own size is read once the browser has laid it out again.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!shot || !scroller || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      setFitWidth((current) => (current === null ? null : measureFit()));
      readRoom();
    });
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [shot]);

  // After a double tap, keep the spot tapped under the finger.
  useLayoutEffect(() => {
    readRoom();
    const spot = anchor.current;
    if (!spot || !imgRef.current) return;
    anchor.current = null;
    const after = imgRef.current.getBoundingClientRect();
    scrollRef.current.scrollLeft += after.left + spot.rx * after.width - spot.x;
    scrollRef.current.scrollTop += after.top + spot.ry * after.height - spot.y;
    openedAt.current = performance.now();
    setHint(true);
  }, [fitWidth]);

  // Two taps or clicks on the picture within 350 ms, close together, are a
  // double tap. A drag fires no click, so dragging never counts as a tap.
  const onPictureClick = (event) => {
    const now = performance.now();
    const last = lastTap.current;
    if (last && now - last.t < 350 && Math.abs(event.clientX - last.x) < 30 && Math.abs(event.clientY - last.y) < 30) {
      lastTap.current = null;
      const fit = measureFit();
      if (fit >= zoomWidth) return;
      const box = imgRef.current.getBoundingClientRect();
      anchor.current = { rx: (event.clientX - box.left) / box.width, ry: (event.clientY - box.top) / box.height, x: event.clientX, y: event.clientY };
      setFitWidth(zoomed ? fit : null);
    } else {
      lastTap.current = { t: now, x: event.clientX, y: event.clientY };
    }
  };

  const close = () => {
    if (dialogRef.current && dialogRef.current.open) dialogRef.current.close();
  };

  // A mouse drags the picture around as a finger does. A drag is never a
  // click, so it neither closes the viewer nor counts toward a double click.
  const onPointerDown = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !overflows()) return;
    const el = scrollRef.current;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop };
    dragged.current = false;
  };
  const onPointerMove = (event) => {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!dragged.current && Math.abs(dx) + Math.abs(dy) < 5) return;
    if (!dragged.current) {
      dragged.current = true;
      scrollRef.current.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    scrollRef.current.scrollLeft = start.left - dx;
    scrollRef.current.scrollTop = start.top - dy;
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };
  const act = coarse ? 'Double-tap' : 'Double-click';

  return (
    <dialog
      ref={dialogRef}
      onClose={onClosed}
      aria-label={shot ? shot.alt : 'Screenshot'}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 0, border: 0, background: '#010c09', color: TEXT, overflow: 'hidden' }}
    >
      <div
        ref={scrollRef}
        onClick={(event) => {
          if (event.target === scrollRef.current) close();
        }}
        onClickCapture={(event) => {
          if (!dragged.current) return;
          dragged.current = false;
          lastTap.current = null;
          event.stopPropagation();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onScroll={() => {
          if (performance.now() - openedAt.current > 250) setHint(false);
        }}
        style={{ display: 'flex', width: '100%', height: '100%', overflow: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', touchAction: 'manipulation', cursor: dragging ? 'grabbing' : room.canDrag ? 'grab' : undefined }}
      >
        {shot && (
          <img
            ref={imgRef}
            src={shot.src}
            alt={shot.alt}
            onClick={onPictureClick}
            draggable={false}
            onDragStart={(event) => event.preventDefault()}
            style={{ display: 'block', flex: 'none', margin: 'auto', width: zoomed ? zoomWidth : fitWidth, maxWidth: 'none', height: 'auto', borderRadius: 6, userSelect: 'none' }}
          />
        )}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, padding: 0, borderRadius: '50%', border: `1px solid ${mint(0.45)}`, background: 'rgba(3,28,21,0.92)', color: TEXT, cursor: 'pointer' }}
      >
        <Icon name="close" size={20} />
      </button>
      {/* The hint names a tap on a touch screen and a click with a mouse. On a
          screen where the whole picture fits at its zoomed in size, there is
          nothing to drag or zoom, so there is no hint. */}
      {hint && room.canZoom && (
        <p aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: 16, transform: 'translateX(-50%)', margin: 0, padding: '8px 14px', borderRadius: 999, border: `1px solid ${mint(0.25)}`, background: 'rgba(3,28,21,0.92)', fontFamily: BODY, fontSize: 13, color: '#b5c9c0', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
          {zoomed ? `Drag to look around. ${act} to zoom out.` : `${act} to zoom in.`}
        </p>
      )}
    </dialog>
  );
}

// ---- The section glow the current page puts behind every other section -----
function Glow() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      <div style={{ position: 'absolute', top: '-15%', left: '5%', width: 620, height: 520, background: `radial-gradient(ellipse, ${mint(0.08)} 0%, ${mint(0.02)} 40%, transparent 70%)`, filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '0%', width: 560, height: 440, background: `radial-gradient(ellipse, ${rgba(EMERALD, 0.45)} 0%, transparent 60%)`, filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', top: '30%', right: '32%', width: 320, height: 280, background: `radial-gradient(ellipse, ${rgba(AMBER, 0.05)} 0%, transparent 60%)`, filter: 'blur(30px)' }} />
    </div>
  );
}

// ---- The connection steps, one at a time -----------------------------------
function ConnectionSteps({ isPhone, isDesktop }) {
  const [current, setCurrent] = useState(0);
  const [announce, setAnnounce] = useState('');
  const rootRef = useRef(null);
  const swipeRef = useRef(null);
  const count = STEPS.length;
  const step = STEPS[current];

  const go = (i) => {
    const next = Math.max(0, Math.min(count - 1, i));
    setCurrent(next);
    setAnnounce(`Step ${next + 1} of ${count}: ${STEPS[next].title}. ${STEPS[next].body}`);
  };

  // Every step's picture loads once the steps come near the screen, so a step
  // change never waits on the network.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        STEPS.forEach((s) => {
          const image = new Image();
          image.src = isPhone ? s.phone : s.desktop;
        });
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [isPhone]);

  const onKeyDown = (event) => {
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: count - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    go(target);
  };
  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse') return;
    swipeRef.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  };

  const size = isPhone ? STEP_PHONE_SIZE : STEP_DESKTOP_SIZE;
  const arrow = (disabled) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 44,
    minHeight: 44,
    padding: isPhone ? '0 12px' : '0 16px',
    borderRadius: 8,
    border: `1px solid ${mint(0.3)}`,
    background: 'transparent',
    color: TEXT,
    fontFamily: BODY,
    fontSize: 14,
    fontWeight: 700,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.35 : 1,
  });

  const picture = (
    <img
      key={current}
      src={isPhone ? step.phone : step.desktop}
      width={size.w}
      height={size.h}
      alt={`Step ${current + 1}: ${step.title}`}
      decoding="async"
      style={
        isPhone
          ? { display: 'block', width: 'min(78%, 280px)', height: 'auto', margin: '0 auto', borderRadius: 18, border: `1px solid ${mint(0.16)}` }
          : { display: 'block', width: '100%', height: 'auto', borderRadius: 8 }
      }
    />
  );

  // Every step's words sit in one stack, the others hidden, so the box is as
  // tall as the longest step's words on every step and the buttons under it
  // never move.
  const caption = (
    <div style={{ display: 'grid', padding: '14px 4px 0' }}>
      {STEPS.map((s, i) => (
        <div key={s.title} aria-hidden={i === current ? undefined : 'true'} style={{ gridArea: '1 / 1', visibility: i === current ? 'visible' : 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: MINT }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ fontFamily: DISPLAY, fontSize: 17, fontWeight: 800, color: TEXT }}>{s.title}</span>
          </div>
          <p style={{ fontSize: 14, color: '#b5c9c0', lineHeight: 1.55, margin: 0 }}>{s.body}</p>
        </div>
      ))}
    </div>
  );

  const controls = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: isDesktop ? 'flex-start' : 'space-between', gap: isDesktop ? 12 : 8, marginTop: 14 }}>
      <button type="button" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous step" style={arrow(current === 0)}>
        <Icon name="prev" size={18} />
        {!isPhone && 'Previous'}
      </button>
      {!isDesktop && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === current ? 'step' : undefined}
              style={{ width: 28, height: 28, padding: 0, border: 0, background: 'transparent', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: i === current ? 10 : 8,
                  height: i === current ? 10 : 8,
                  borderRadius: '50%',
                  background: i === current ? MINT : 'rgba(244,255,249,0.3)',
                  boxShadow: i === current ? `0 0 10px ${mint(0.6)}` : 'none',
                  transition: 'all 0.18s ease',
                }}
              />
            </button>
          ))}
        </div>
      )}
      <button type="button" onClick={() => go(current + 1)} disabled={current === count - 1} aria-label="Next step" style={arrow(current === count - 1)}>
        {!isPhone && 'Next'}
        <Icon name="next" size={18} />
      </button>
    </div>
  );

  return (
    <div ref={rootRef} role="region" aria-roledescription="carousel" aria-label="Connect Rithmic in six steps" onKeyDown={onKeyDown}>
      <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'minmax(0, 1.65fr) minmax(0, 1fr)' : 'minmax(0, 1fr)', gap: 28, alignItems: 'start' }}>
        <div
          style={{ ...CARD, padding: isPhone ? '16px 12px 12px' : 12, touchAction: 'pan-y' }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipeRef.current = null;
          }}
        >
          {!isDesktop && (
            <p aria-hidden="true" style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8fa79c', textAlign: 'center', margin: '0 0 8px' }}>
              Step {current + 1} of {count}
            </p>
          )}
          <div role="group" aria-roledescription="slide" aria-label={`Step ${current + 1} of ${count}: ${step.title}`}>
            {picture}
            {!isDesktop && caption}
          </div>
          {controls}
        </div>
        {isDesktop && (
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {STEPS.map((s, i) => {
              const active = i === current;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={active ? 'step' : undefined}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '14px 16px',
                      borderRadius: 12,
                      border: `1px solid ${active ? mint(0.55) : mint(0.14)}`,
                      background: active ? '#05301f' : CARD_BG,
                      boxShadow: active ? `0 0 24px ${mint(0.08)}` : 'none',
                      color: TEXT,
                      fontFamily: BODY,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                      <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: MINT }}>{String(i + 1).padStart(2, '0')}</span>
                      <span style={{ fontFamily: DISPLAY, fontSize: 17, fontWeight: 800 }}>{s.title}</span>
                    </span>
                    {active && <span style={{ display: 'block', fontSize: 14, color: '#b5c9c0', lineHeight: 1.55, marginTop: 8 }}>{s.body}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <p aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }}>
        {announce}
      </p>
    </div>
  );
}

// ---- The page ---------------------------------------------------------------
export default function PropStaxPlatformPage() {
  const width = useViewportWidth();
  const isPhone = width < 640;
  const isDesktop = width >= 1024;
  const wide = width >= 768;
  // The section dots sit on the right from 1024px; keep the content clear of
  // them until the page is wide enough to clear them by itself.
  const clearDots = width >= 1024 && width < 1280;
  const padX = isPhone ? 20 : isDesktop ? 40 : 32;

  const heroRef = useRef(null);
  const heroCanvasRef = useRef(null);
  useCursorField(heroRef, heroCanvasRef);

  const pricing = usePricing();

  const [enlarged, setEnlarged] = useState(null);
  const [copied, setCopied] = useState(null);
  useEffect(() => {
    document.title = 'PropStax × Rithmic — Compatible Platform';
  }, []);
  useEffect(() => {
    if (copied === null) return undefined;
    const timer = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  const copyCode = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(DISCOUNT_CODE).then(() => setCopied(true), () => setCopied(false));
    } else {
      setCopied(false);
    }
  };

  const sectionPad = isDesktop ? '90px 0' : wide ? '74px 0' : '56px 0';
  const line = `1px solid ${mint(0.1)}`;
  const container = { position: 'relative', zIndex: 1, maxWidth: 1140, margin: '0 auto', padding: `0 ${clearDots ? 76 : padX}px 0 ${padX}px` };
  const header = { textAlign: 'center', marginBottom: isDesktop ? 44 : 36 };
  const h2 = { fontFamily: DISPLAY, fontSize: isDesktop ? 'clamp(26px, 3.2vw, 38px)' : wide ? 32 : 26, fontWeight: 800, color: TEXT, margin: '12px 0 10px', lineHeight: 1.2 };
  const lead = { fontSize: wide ? 17 : 15, color: '#b5c9c0', lineHeight: 1.6, maxWidth: 680, margin: '0 auto' };
  const shot = { display: 'block', width: '100%', height: 'auto', borderRadius: 12, border: `1px solid ${mint(0.16)}`, boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${mint(0.08)}` };
  const btnBase = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, padding: '12px 20px', borderRadius: 8, fontSize: 15, fontWeight: 700, textDecoration: 'none', boxSizing: 'border-box' };
  const btnPrimary = { ...btnBase, background: MINT, color: FOREST, boxShadow: `0 0 24px ${mint(0.3)}` };
  const btnGhost = { ...btnBase, background: 'transparent', color: TEXT, border: `1px solid ${mint(0.3)}` };
  const btnRow = (center) => ({ display: 'flex', flexDirection: width < 520 ? 'column' : 'row', flexWrap: 'wrap', gap: 12, justifyContent: center ? 'center' : 'flex-start' });

  return (
    <div style={{ background: '#000', minHeight: '100vh', color: TEXT, fontFamily: BODY, overflowX: 'clip' }}>
      {/* 0. Platform */}
      <section ref={heroRef} data-section="Platform" style={{ position: 'relative', overflow: 'hidden', padding: isDesktop ? '48px 0 80px' : '36px 0 56px', background: FOREST, borderBottom: line }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <canvas ref={heroCanvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', background: 'linear-gradient(rgba(3,28,21,0.74) 0%, rgba(3,28,21,0.52) 42%, rgba(0,0,0,0.88) 100%)' }} />
        <div style={container}>
          <a href="/platforms" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, fontSize: 13, fontWeight: 600, color: '#a3b8af', textDecoration: 'none', marginBottom: 12 }}>
            <Icon name="left" size={13} />
            All Platforms
          </a>
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'minmax(0, 1fr) minmax(0, 1.1fr)' : 'minmax(0, 1fr)', gap: isDesktop ? 56 : 36, alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 9px', background: mint(0.1), border: `1px solid ${mint(0.35)}`, borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: MINT, fontFamily: MONO, marginBottom: isDesktop ? 30 : 22 }}>
                3rd Party Platform
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: isPhone ? 12 : 22, flexWrap: 'nowrap', marginBottom: isDesktop ? 40 : 28 }}>
                <img src={propstaxLogo} alt="PropStax" width={1399} height={276} style={{ display: 'block', height: isPhone ? 'clamp(24px, 7.5vw, 30px)' : isDesktop ? 42 : 36, width: 'auto' }} />
                <span aria-hidden="true" style={{ fontSize: isPhone ? 20 : isDesktop ? 34 : 28, color: '#4f6b60', fontWeight: 200, lineHeight: 1 }}>
                  ×
                </span>
                <img src={rithmicLogo} alt="Rithmic" width={1511} height={374} style={{ display: 'block', height: isPhone ? 'clamp(24px, 7.5vw, 30px)' : isDesktop ? 42 : 36, width: 'auto' }} />
              </div>
              <h1 style={{ fontFamily: DISPLAY, fontSize: isDesktop ? 'clamp(34px, 3.8vw, 48px)' : isPhone ? 32 : 40, fontWeight: 800, color: TEXT, lineHeight: 1.1, margin: isDesktop ? '0 0 24px' : '0 0 20px', letterSpacing: '-0.01em' }}>
                Every Prop Account, Tracked in One Place
              </h1>
              <p style={{ fontSize: wide ? 18 : 16, color: '#c4d6ce', lineHeight: 1.65, margin: isDesktop ? '0 0 40px' : '0 0 32px', maxWidth: 540 }}>
                PropStax syncs your Rithmic evaluation and funded accounts and shows you the drawdown on each one. Payout rules, fees and payouts are right there next to your trading P&amp;L, so you always know where every account stands.
              </p>
              <div style={btnRow(false)}>
                <a href={SIGNUP_URL} target="_blank" rel="noopener" style={btnPrimary}>
                  Sign up for PropStax
                  <Icon name="ext" size={14} />
                </a>
                <a href="#rithmic-connection" style={btnGhost}>
                  How to Connect Rithmic
                  <Icon name="down" size={15} />
                </a>
              </div>
            </div>
            <Shot src={shotAccount} w={1600} h={1000} alt="PropStax account page for a sample evaluation account, showing distance until blown, balance and evaluation progress" style={shot} isPhone={isPhone} onEnlarge={setEnlarged} />
          </div>
        </div>
      </section>

      {/* 1. What PropStax does */}
      <section data-section="What PropStax Does" style={{ position: 'relative', overflow: 'hidden', padding: sectionPad, borderBottom: line }}>
        <Glow />
        <div style={container}>
          <div style={header}>
            <span style={EYEBROW}>What PropStax does</span>
            <h2 style={h2}>Every Account at a Glance</h2>
            <p style={lead}>PropStax reads your prop accounts when you sync and shows you where each one stands, across every firm you trade with.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: 18 }}>
            {FEATURES.map((f) => (
              <div key={f.title} style={{ ...CARD, padding: wide ? 28 : 22 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: MINT, marginBottom: 12 }}>{f.tag}</div>
                <h3 style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: TEXT, margin: '0 0 10px' }}>{f.title}</h3>
                <p style={{ fontSize: 15.5, color: '#b5c9c0', lineHeight: 1.6, margin: 0 }}>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Why it works */}
      <section data-section="Why It Works" style={{ position: 'relative', overflow: 'hidden', padding: sectionPad, borderBottom: line, background: FOREST }}>
        <div style={container}>
          <div style={header}>
            <span style={EYEBROW}>Why it works</span>
            <h2 style={h2}>Built to Track Trades, Not Track You</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'repeat(4, minmax(0, 1fr))' : isPhone ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
            {PILLARS.map((p) => (
              <div key={p.title} style={{ ...CARD, padding: 24 }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: mint(0.12), display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon name={p.icon} size={20} color={MINT} />
                </div>
                <h3 style={{ fontFamily: DISPLAY, fontSize: 18, fontWeight: 800, color: TEXT, margin: '0 0 8px' }}>{p.title}</h3>
                <p style={{ fontSize: 14.5, color: '#c4d6ce', lineHeight: 1.6, margin: 0 }}>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. See it in action */}
      <section data-section="See It in Action" style={{ position: 'relative', overflow: 'hidden', padding: sectionPad, borderBottom: line }}>
        <Glow />
        <div style={container}>
          <div style={header}>
            <span style={EYEBROW}>See it in action</span>
            <h2 style={h2}>The Rules, Made Plain</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: isDesktop ? 72 : 48 }}>
            {[...SHOWCASE, null].map((item, i) => {
              // Rows 02, 04 and 05 put the words first on a desktop; every
              // picture is the same width either way.
              const reverse = i % 2 === 1 || item === null;
              const media =
                item === null ? (
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(2, minmax(0, ${isDesktop ? 240 : 200}px))`, justifyContent: 'center', gap: 14 }}>
                    <img src={shotPhoneDashboard} width={508} height={1100} loading="lazy" decoding="async" alt="PropStax dashboard on a phone" style={{ ...shot, borderRadius: 22 }} />
                    <img src={shotPhoneEvaluations} width={508} height={1100} loading="lazy" decoding="async" alt="PropStax evaluations on a phone" style={{ ...shot, borderRadius: 22 }} />
                  </div>
                ) : (
                  <Shot src={item.img} w={item.w} h={item.h} lazy alt={`PropStax ${item.title} with sample accounts`} style={shot} isPhone={isPhone} onEnlarge={setEnlarged} />
                );
              const title = item === null ? 'Desktop and Phone' : item.title;
              const body = item === null ? 'Any modern browser, on desktop or phone. Nothing to install.' : item.body;
              return (
                <div
                  key={title}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: !isDesktop ? 'minmax(0, 1fr)' : reverse ? 'minmax(0, 1fr) minmax(0, 1.55fr)' : 'minmax(0, 1.55fr) minmax(0, 1fr)',
                    gap: isDesktop ? 48 : 20,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ order: isDesktop && !reverse ? 1 : 2 }}>{media}</div>
                  <div style={{ order: isDesktop && !reverse ? 2 : 1 }}>
                    <span style={EYEBROW}>{String(i + 1).padStart(2, '0')}</span>
                    <h3 style={{ fontFamily: DISPLAY, fontSize: isDesktop ? 28 : 22, fontWeight: 800, color: TEXT, margin: '10px 0 12px', lineHeight: 1.25 }}>{title}</h3>
                    <p style={{ fontSize: 16, color: '#b5c9c0', lineHeight: 1.6, margin: 0 }}>{body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Rithmic connection */}
      <section id="rithmic-connection" data-section="Rithmic Connection" style={{ position: 'relative', overflow: 'hidden', padding: sectionPad, borderBottom: line, background: FOREST, scrollMarginTop: 80 }}>
        <div style={container}>
          <div style={header}>
            <span style={EYEBROW}>Rithmic connection</span>
            <h2 style={h2}>Built on R | API+</h2>
            <p style={lead}>PropStax connects straight to Rithmic, read-only, so there&apos;s no desktop app to keep running.</p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 18, padding: '6px 14px', borderRadius: 999, background: mint(0.1), border: `1px solid ${mint(0.3)}`, fontSize: 13.5, color: TEXT, textAlign: 'left' }}>
              <Icon name="check" size={14} color={MINT} />
              <span>
                <strong>No account limit.</strong> Track every account at every firm.
              </span>
            </div>
          </div>
          <ConnectionSteps isPhone={isPhone} isDesktop={isDesktop} />
          <div role="note" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginTop: 26, padding: '16px 20px', borderRadius: 12, background: rgba(AMBER, 0.08), border: `1px solid ${rgba(AMBER, 0.35)}`, fontSize: 14.5, color: '#f3e6c4', lineHeight: 1.6 }}>
            <Icon name="alert" size={18} color={AMBER} style={{ marginTop: 2 }} />
            <span>Sync when you&apos;re not logged in to the same Rithmic login somewhere else. Like any second Rithmic connection, a sync can log out the other session, which can affect open positions or orders.</span>
          </div>
          <div style={{ ...btnRow(true), marginTop: 28 }}>
            <a href={GUIDE_URL} target="_blank" rel="noopener" style={btnGhost}>
              <Icon name="book" size={15} />
              Full Rithmic Guide
              <Icon name="ext" size={13} />
            </a>
            <a href={HELP_URL} target="_blank" rel="noopener" style={btnGhost}>
              Help Center
              <Icon name="ext" size={13} />
            </a>
          </div>
        </div>
      </section>

      {/* 5. Supported */}
      <section data-section="Supported" style={{ position: 'relative', overflow: 'hidden', padding: sectionPad, borderBottom: line }}>
        <Glow />
        <div style={container}>
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'minmax(0, 1.25fr) minmax(0, 1fr)' : 'minmax(0, 1fr)', gap: isDesktop ? 40 : 48, maxWidth: 1100, margin: '0 auto', alignItems: 'start' }}>
            <div>
              <span style={EYEBROW}>Supported</span>
              <h2 style={{ ...h2, fontSize: isDesktop ? 30 : 24, margin: '12px 0 20px' }}>What Works with Rithmic</h2>
              <dl style={{ ...CARD, margin: 0, overflow: 'hidden' }}>
                {SUPPORTED.map((row, i) => (
                  <div key={row.label} style={{ display: 'grid', gridTemplateColumns: isPhone ? 'minmax(0, 1fr)' : '150px minmax(0, 1fr)', gap: isPhone ? 4 : 18, padding: '14px 20px', borderTop: i === 0 ? 'none' : line }}>
                    <dt style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: row.label === 'Never' ? CORAL : MINT, paddingTop: 2 }}>{row.label}</dt>
                    <dd style={{ margin: 0, fontSize: 14.5, color: '#d3e2db', lineHeight: 1.55 }}>
                      {row.value}
                      {row.link && (
                        <>
                          {' '}
                          <a href={row.link.href} target="_blank" rel="noopener" style={{ color: MINT, fontWeight: 600 }}>
                            {row.link.text}
                          </a>
                        </>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <span style={EYEBROW}>Pricing</span>
              <h2 style={{ ...h2, fontSize: isDesktop ? 30 : 24, margin: '12px 0 8px' }}>Use Code RITHMIC</h2>
              <p style={{ fontSize: 14.5, color: '#b5c9c0', margin: '0 0 20px', lineHeight: 1.55 }}>Every new account starts with a free trial of Pro.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px 18px', padding: '18px 20px', borderRadius: 14, border: `1px dashed ${rgba(AMBER, 0.48)}`, background: `linear-gradient(115deg, rgba(88,64,16,0.34) 0%, rgba(4,36,27,0.94) 58%, ${CARD_BG} 100%)` }}>
                  <button
                    type="button"
                    onClick={copyCode}
                    aria-label={`Copy the code ${DISCOUNT_CODE}`}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, padding: '10px 16px', borderRadius: 8, background: 'rgba(16,24,18,0.72)', border: `1px solid ${rgba(AMBER, 0.48)}`, fontFamily: MONO, fontSize: 16, fontWeight: 800, letterSpacing: '0.14em', color: AMBER, cursor: 'pointer' }}
                  >
                    {copied === true ? 'COPIED' : DISCOUNT_CODE}
                    <Icon name="copy" size={15} />
                  </button>
                  <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                    <div style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8fa79c', marginBottom: 4 }}>Discount code</div>
                    <p style={{ fontSize: 16, fontWeight: 700, color: TEXT, lineHeight: 1.4, margin: 0 }}>Get the best publicly available discount on <span style={{ color: AMBER }}>Pro</span>.</p>
                  </div>
                  {quarterMonthly(pricing) && (
                    <div style={{ flex: '0 0 100%', textAlign: 'left' }}>
                      <p style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: 0 }}>
                        <s style={{ fontSize: 15, color: '#8fa79c' }}>
                          <span style={{ position: 'absolute', width: 1, height: 1, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}>Was </span>
                          {money(pricing.pro)}
                        </s>
                        <span style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 800, color: AMBER, lineHeight: 1.15 }}>{money(quarterMonthly(pricing))}</span>
                        <span style={{ fontSize: 13.5, color: '#8fa79c' }}>/ month</span>
                      </p>
                      <p style={{ fontSize: 12.5, color: '#8fa79c', margin: '2px 0 0' }}>Billed {money(pricing.proQuarter)} every 3 months</p>
                    </div>
                  )}
                  <span aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}>
                    {copied === true ? `Code ${DISCOUNT_CODE} copied.` : copied === false ? `Copy the code ${DISCOUNT_CODE} by hand.` : ''}
                  </span>
                </div>
                {PLANS.map((plan) => (
                  <div key={plan.name} style={{ ...CARD, padding: 24, ...(plan.name === 'Pro' ? { borderColor: mint(0.45), boxShadow: `0 0 30px ${mint(0.1)}` } : {}) }}>
                    <h3 style={{ fontFamily: DISPLAY, fontSize: 20, fontWeight: 800, color: TEXT, margin: '0 0 10px' }}>{plan.name}</h3>
                    {pricing && pricing[plan.tier] && <PlanPrice amount={pricing[plan.tier]} />}
                    <p style={{ fontSize: 14.5, color: '#c4d6ce', lineHeight: 1.55, margin: pricing && pricing[plan.tier] ? '10px 0 0' : 0 }}>{plan.body}</p>
                  </div>
                ))}
              </div>
              <a href={PRICING_URL} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, marginTop: 8, fontSize: 14, fontWeight: 600, color: MINT, textDecoration: 'none' }}>
                Current Plans
                <Icon name="ext" size={13} />
              </a>
              <p style={{ fontSize: 13, color: '#8fa79c', margin: '4px 0 0' }}>Pricing set by PropStax and subject to change.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Get started */}
      <section data-section="Get Started" style={{ position: 'relative', padding: sectionPad, textAlign: 'center', background: FOREST }}>
        <div style={{ ...container, maxWidth: 760 }}>
          <span style={EYEBROW}>Get started</span>
          <h2 style={{ fontFamily: DISPLAY, fontSize: isDesktop ? 'clamp(28px, 4vw, 42px)' : 26, fontWeight: 800, color: TEXT, margin: '12px 0 22px', lineHeight: 1.15 }}>Ready to See Every Account in One Place?</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 30 }}>
            {['Prop accounts', 'Drawdown and payout rules', 'Web, desktop and phone'].map((tag) => (
              <span key={tag} style={{ padding: '5px 12px', borderRadius: 999, border: `1px solid ${mint(0.3)}`, fontSize: 13, color: '#c4d6ce' }}>
                {tag}
              </span>
            ))}
          </div>
          <div style={btnRow(true)}>
            <a href={SIGNUP_URL} target="_blank" rel="noopener" style={{ ...btnPrimary, boxShadow: 'none' }}>
              Sign up for PropStax
              <Icon name="ext" size={14} />
            </a>
            <a href={SITE_URL} target="_blank" rel="noopener" style={btnGhost}>
              Visit propstax.com
              <Icon name="ext" size={14} />
            </a>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
            <a href={X_URL} target="_blank" rel="noopener" aria-label="PropStax on X" title="X" style={{ width: 44, height: 44, borderRadius: 999, border: `1px solid ${mint(0.25)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a3b8af' }}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
              </svg>
            </a>
          </div>
          <div style={{ marginTop: 20 }}>
            <a href="/platforms" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, fontSize: 14, fontWeight: 600, color: '#8fa79c', textDecoration: 'none' }}>
              View All Platforms
              <Icon name="right" size={14} />
            </a>
          </div>
        </div>
      </section>

      <ShotViewer shot={enlarged} onClosed={() => setEnlarged(null)} />
    </div>
  );
}
