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
(function (global) {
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

  global.PropStaxCursorField = {
    mount: createSatelliteDotsField
  };
})(typeof window !== 'undefined' ? window : this);
