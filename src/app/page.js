'use client';

import { useState, useEffect, useRef } from 'react';
import GitHubContributionGraph from '@/components/GitHubContributionGraph';
import DuolingoStats from '@/components/DuolingoStats';
import Bookshelf from '@/components/Bookshelf';
import Projects from '@/components/Projects';
import Experience from '@/components/Experience';

export default function Portfolio() {
  const [typedText, setTypedText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(768); // Default to mobile breakpoint, will update on mount
  const [mounted, setMounted] = useState(false);
  const [currentSection, setCurrentSection] = useState('');

  const canvasRef = useRef(null); // fixed, site-wide grid
  const ecgRef = useRef(null); // scrolls with the hero, so the outline stays glued to the text
  // Layers that follow the scroll. The scroll handler sets their opacity and transform directly, so
  // scrolling never re-renders the page.
  const vibeyRef = useRef(null);
  const gridFillRef = useRef(null);
  const logoRef = useRef(null);
  const nameRef = useRef(null);
  const nameMeasureRef = useRef(null);

  const fullText = "Thomas Kantecki";
  // The name's size, shared by the h1 and its hidden measuring copy. Multiples of 8px keep the pixel
  // font's pixels whole; the bigger sizes start where the ECG spikes still fit beside the name.
  const nameFontPx = windowWidth > 1500 ? 72 : windowWidth > 1380 ? 64 : windowWidth > 1024 ? 56 : windowWidth > 768 ? 48 : 32;
  // Project cards share each row evenly, and a short last row stretches to fill it. The 1px
  // keeps rounding from pushing the last card of a full row down to the next line.
  // Logo tiles on the Education and Certification cards: a white square with the project title boxes'
  // pixel border, so dark logos like Johns Hopkins and UCF's lettering show up on the dark cards.
  const logoTile = {
    width: '96px',
    height: '96px',
    flexShrink: 0,
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px',
    background: '#fff',
    border: '3px solid #3B82F6',
    boxShadow: '4px 4px 0 #000'
  };
  // The Experience, Education and Certifications headings
  const groupHeading = {
    fontSize: '24px',
    fontWeight: '400',
    marginBottom: '32px',
    color: '#3B82F6',
    borderBottom: '4px solid #1E3A8A',
    paddingBottom: '12px'
  };
  const logoTileImg = { width: '100%', height: '100%', objectFit: 'contain', display: 'block' };

  useEffect(() => {
    // Set mounted state and initial width immediately
    setMounted(true);
    setWindowWidth(window.innerWidth);

    // Handle window resize
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    // Scroll effects. They are written straight to the DOM once per frame instead of going through React
    // state, so scrolling never re-renders the page.
    const erf = (x) => {
      // Abramowitz and Stegun 7.1.26
      const t = 1 / (1 + 0.3275911 * x);
      return 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    };
    // The grid and the ECG line used to blur by up to 15px as the hero scrolled away. A blur that changes
    // every frame is the most expensive effect there is, so they now dim to the brightness a line of their
    // width keeps under that blur instead.
    const blurredLineLevel = (lineWidth, progress) =>
      progress <= 0 ? 1 : erf(lineWidth / (2 * Math.SQRT2 * 15 * progress));

    let scrollFrame = 0;
    let lastSection = '';
    const applyScroll = () => {
      scrollFrame = 0;
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const progress = Math.min(scrollY / windowHeight, 1);

      // The logo slides out by the time the Experience section arrives
      let slide = 0;
      const experienceSection = document.getElementById('experience');
      if (experienceSection && scrollY > 0) {
        const endSlide = experienceSection.offsetTop - 100;
        slide = scrollY >= endSlide ? 1 : Math.min(Math.max(scrollY / endSlide, 0), 1);
      }

      // Current section for the navigation indicator
      let section = lastSection;
      const scrollPosition = scrollY + windowHeight / 3;
      for (const sectionId of ['experience', 'projects', 'contact']) {
        const el = document.getElementById(sectionId);
        if (el && scrollPosition >= el.offsetTop && scrollPosition < el.offsetTop + el.offsetHeight) {
          section = sectionId;
          break;
        }
      }
      if (scrollY < 100) section = '';

      const fade = 1 - progress * 0.7;
      if (vibeyRef.current) vibeyRef.current.style.opacity = String(0.1 * progress * progress);
      if (gridFillRef.current) gridFillRef.current.style.opacity = String(fade);
      if (canvasRef.current) canvasRef.current.style.opacity = String(fade * blurredLineLevel(0.5, progress));
      if (ecgRef.current) ecgRef.current.style.opacity = String(fade * blurredLineLevel(6, progress));
      if (logoRef.current) {
        logoRef.current.style.transform = `translateX(-${slide * 150}%)`;
        logoRef.current.style.opacity = String(1 - slide * 0.5);
      }
      if (section !== lastSection) {
        lastSection = section;
        setCurrentSection(section);
      }
    };
    const handleScroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(applyScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    applyScroll(); // the page can load already scrolled down

    // Typewriter effect
    let typewriterInterval = null;
    const typewriterTimer = setTimeout(() => {
      let currentIndex = 0;
      typewriterInterval = setInterval(() => {
        if (currentIndex < fullText.length) {
          setTypedText(fullText.substring(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(typewriterInterval);
          // Show subtitle after name is typed
          setTimeout(() => {
            setShowSubtitle(true);
          }, 500);
          // Hide cursor immediately after typing completes
          setShowCursor(false);
          clearInterval(cursorInterval);
        }
      }, 100); // Type speed: 100ms per character
    }, 500); // Small delay before starting typing

    // Cursor blink effect
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 530);

    return () => {
      clearTimeout(typewriterTimer);
      clearInterval(typewriterInterval);
      clearInterval(cursorInterval);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const gridCanvas = canvasRef.current;
    const ecg = ecgRef.current;
    if (!gridCanvas || !ecg) return;

    // Two canvases, both at device resolution so the pixel line stays crisp on retina screens.
    // The fixed one carries the site-wide grid and is painted once. The ECG is drawn on a
    // transparent canvas inside the hero that scrolls with the text, so nothing can lag behind it.
    const gridCtx = gridCanvas.getContext('2d');
    const ctx = ecg.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = 0;
    let viewH = 0;
    const drawGrid = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      gridCanvas.width = Math.round(w * dpr);
      gridCanvas.height = Math.round(h * dpr);
      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gridCtx.strokeStyle = 'rgba(59, 130, 246, 0.14)';
      gridCtx.lineWidth = 0.5;
      for (let i = 0; i < w; i += 50) {
        gridCtx.beginPath();
        gridCtx.moveTo(i, 0);
        gridCtx.lineTo(i, h);
        gridCtx.stroke();
      }
      for (let i = 0; i < h; i += 50) {
        gridCtx.beginPath();
        gridCtx.moveTo(0, i);
        gridCtx.lineTo(w, i);
        gridCtx.stroke();
      }
    };
    const sizeCanvas = () => {
      viewW = ecg.clientWidth;
      viewH = ecg.clientHeight;
      ecg.width = Math.round(viewW * dpr);
      ecg.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    drawGrid();
    sizeCanvas();

    let xPos = 0;
    let trailStart = 0; // Start position of the visible line
    // Use constant speed of 320 pixels per second (based on 1920px screen in 6 seconds)
    // This gives consistent visual speed across all screen sizes
    const pixelsPerSecond = 320;
    let lastFrameTime = 0;
    let isRetracting = false; // Track if we're in retraction phase
    let binaryParticles = []; // Array to store falling binary digits
    
    // Binary particle class
    class BinaryParticle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.value = Math.random() > 0.5 ? '1' : '0';
        this.velocity = 2 + Math.random() * 3; // Fall speed
        this.opacity = 1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.size = 12 + Math.random() * 8;
      }
      
      update(deltaTime) {
        this.y += this.velocity * deltaTime * 60; // Scale by 60 to maintain original speed at 60fps
        this.velocity += 6 * deltaTime; // Gravity scaled by deltaTime
        this.opacity -= 0.6 * deltaTime; // Fade rate scaled by deltaTime
        this.rotation += this.rotationSpeed * deltaTime * 60;
        return this.opacity > 0 && this.y < viewH;
      }
      
      draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.font = `${this.size}px monospace`;
        ctx.fillStyle = '#3B82F6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.value, 0, 0);
        ctx.restore();
      }
    }
    
    // ECG geometry. One identical 8-bit spike per beat, defined per 8px column,
    // and a beat period that divides evenly into the pixel grid so every spike matches.
    const pixelSize = 8;
    const snap = (v) => Math.floor(v / pixelSize) * pixelSize;
    const spikeShape = [-80, -160, -240, -160, -80, 0, 40, 0, 0, 0];
    const spikeWidth = spikeShape.length * pixelSize;
    const beatPeriod = 480;
    const beatGap = 96; // space between the name and the nearest spike
    const lineWidth = 6; // the line keeps this thickness everywhere, including its runs through the name
    const wrapPadX = 24; // box wrap: clearance beside the letters
    const wrapPadY = 16; // box wrap: clearance above the letters
    const measureRange = document.createRange(); // measures the text itself, unaffected by box width rules

    // Letter outline. The name is rendered once offscreen in the same pixel font and read back on
    // its own pixel grid. The outline is the ring of background cells touching the letters, one
    // pixel-font pixel thick, so every letter is enclosed on its own; holes inside letters are left
    // alone. It is position-independent, so it is built once per font size and placed each frame.
    const glyphCanvas = document.createElement('canvas');
    const glyphCtx = glyphCanvas.getContext('2d', { willReadFrequently: true });
    const outlineCanvas = document.createElement('canvas');
    const outlineCtx = outlineCanvas.getContext('2d');
    const MID_ROW = 4; // the pixel row the ECG line runs through (rows count up from the baseline)
    // document.fonts.check() answers true before the stylesheet has even registered the face, so look for it
    const pixelFontLoaded = () => {
      let loaded = false;
      document.fonts.forEach((face) => { if (face.family.replace(/["']/g, '') === 'Press Start 2P' && face.status === 'loaded') loaded = true; });
      return loaded;
    };
    let outline = null;
    let firstFrameTime = 0;

    const buildOutline = (fontPx, advance) => {
      if (outline && outline.fontPx === fontPx && outline.advance === advance) return outline;
      const glyph = Math.max(2, Math.round(fontPx / 8));
      const n = fullText.length;
      const W = n * fontPx;
      const H = fontPx * 2;
      glyphCanvas.width = W;
      glyphCanvas.height = H;
      glyphCtx.font = `400 ${fontPx}px 'Press Start 2P', monospace`; // the font's real weight; 600 is synthesised
      glyphCtx.textBaseline = 'alphabetic';
      glyphCtx.fillStyle = '#fff';
      const metrics = glyphCtx.measureText(fullText);
      if (Math.abs(metrics.width - n * fontPx) > 1) return null; // not the pixel font yet
      const ascent = metrics.fontBoundingBoxAscent || fontPx;
      const baseline = Math.ceil(ascent) + glyph;
      glyphCtx.clearRect(0, 0, W, H);
      glyphCtx.fillText(fullText, 0, baseline);
      const px = glyphCtx.getImageData(0, 0, W, H).data;

      // Grid: 8 columns per letter, rows counted up from the baseline row, one margin cell around
      const cMin = -1, cMax = n * 8, kMin = -1, kMax = 9;
      const cols = cMax - cMin + 1;
      const rows = kMax - kMin + 1;
      const at = (k, c) => (k - kMin) * cols + (c - cMin);
      const ink = new Uint8Array(rows * cols);
      for (let k = 0; k <= 8; k++) {
        const y = baseline - k * glyph - (glyph >> 1);
        if (y < 0 || y >= H) continue;
        for (let c = 0; c < n * 8; c++) {
          if (px[(y * W + c * glyph + (glyph >> 1)) * 4 + 3] > 128) ink[at(k, c)] = 1;
        }
      }
      // Background that connects to the outside of the name (so counters inside letters stay clear)
      const outside = new Uint8Array(rows * cols);
      const stack = [];
      for (let k = kMin; k <= kMax; k++) {
        for (let c = cMin; c <= cMax; c++) {
          if ((k === kMin || k === kMax || c === cMin || c === cMax) && !ink[at(k, c)]) {
            outside[at(k, c)] = 1;
            stack.push(k, c);
          }
        }
      }
      while (stack.length) {
        const c = stack.pop();
        const k = stack.pop();
        for (const [dk, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nk = k + dk, nc = c + dc;
          if (nk < kMin || nk > kMax || nc < cMin || nc > cMax) continue;
          const j = at(nk, nc);
          if (!ink[j] && !outside[j]) { outside[j] = 1; stack.push(nk, nc); }
        }
      }
      // The ring: outside cells touching a letter (8 neighbours, so corners stay solid)
      const ring = new Uint8Array(rows * cols);
      const colTopK = new Int8Array(cols).fill(-100);
      const colBotK = new Int8Array(cols).fill(100);
      const colEmpty = new Uint8Array(cols).fill(1);
      for (let k = kMin; k <= kMax; k++) {
        for (let c = cMin; c <= cMax; c++) {
          const j = at(k, c);
          if (ink[j]) { colEmpty[c - cMin] = 0; continue; }
          if (!outside[j]) continue;
          let touches = false;
          for (let dk = -1; dk <= 1 && !touches; dk++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nk = k + dk, nc = c + dc;
              if ((dk || dc) && nk >= kMin && nk <= kMax && nc >= cMin && nc <= cMax && ink[at(nk, nc)]) { touches = true; break; }
            }
          }
          if (touches) {
            ring[j] = 1;
            colEmpty[c - cMin] = 0;
            colTopK[c - cMin] = Math.max(colTopK[c - cMin], k);
            colBotK[c - cMin] = Math.min(colBotK[c - cMin], k);
          }
        }
      }
      // The line itself runs along the middle row through every empty column (the ends and the
      // space between the words) and reaches in until it meets the nearest outline
      const mid = new Uint8Array(cols);
      const open = (c) => c >= cMin && c <= cMax && outside[at(MID_ROW, c)] && !ring[at(MID_ROW, c)] && !ink[at(MID_ROW, c)];
      for (let c = cMin; c <= cMax; c++) {
        if (!colEmpty[c - cMin]) continue;
        mid[c - cMin] = 1;
        for (let cc = c - 1; open(cc) && !colEmpty[cc - cMin]; cc--) mid[cc - cMin] = 1;
        for (let cc = c + 1; open(cc) && !colEmpty[cc - cMin]; cc++) mid[cc - cMin] = 1;
      }
      const midRuns = [];
      for (let i = 0; i < cols; i++) {
        if (!mid[i]) continue;
        let j = i;
        while (j + 1 < cols && mid[j + 1]) j++;
        midRuns.push([i + cMin, j + cMin]);
        i = j;
      }
      // On screen, letters sit one advance apart (font size plus letter-spacing) while cells within a
      // letter are one glyph pixel apart; the last cell of each letter absorbs the letter-spacing.
      const colX = (c) => (c < 0 ? c * glyph : Math.floor(c / 8) * advance + (c % 8) * glyph);
      const colW = (c) => (c >= 0 && c % 8 === 7 ? advance - 7 * glyph : glyph);
      const gridW = colX(cMax) + glyph * 2;
      // Paint the ring once, at device resolution
      outlineCanvas.width = Math.round(gridW * dpr);
      outlineCanvas.height = Math.round(rows * glyph * dpr);
      outlineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      outlineCtx.clearRect(0, 0, gridW, rows * glyph);
      outlineCtx.fillStyle = '#3B82F6';
      for (let k = kMin; k <= kMax; k++) {
        for (let c = cMin; c <= cMax; c++) {
          if (ring[at(k, c)]) outlineCtx.fillRect(colX(c) + glyph, (kMax - k) * glyph, colW(c), glyph);
        }
      }
      outline = { fontPx, advance, glyph, ascent, gridW, rows, cMin, cMax, kMax, colTopK, colBotK, midRuns, colX, colW };
      return outline;
    };

    // Plain box around the name for when the letters can't be traced (two lines on mobile)
    const buildBoxTrace = (geom, baseY) => {
      if (geom.typedLen <= 0) return null;
      const left = snap(geom.contentLeft - wrapPadX);
      const right = snap(geom.contentRight + wrapPadX) + pixelSize;
      const top = Math.round(geom.contentTop - wrapPadY);
      const bot = Math.round(geom.contentBottom + wrapPadY);
      if (left < 0 || right <= left) return null;
      return {
        left, right,
        top: [[left, baseY], [left, top], [right, top], [right, baseY]],
        bottom: [[left, baseY], [left, bot], [right, bot], [right, baseY]]
      };
    };

    // The part of a polyline between two x positions (segments are all horizontal or vertical)
    const clipPolyline = (pts, fromX, toX) => {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[i + 1];
        if (x2 < fromX || x1 > toX) continue;
        if (x1 === x2) {
          if (!out.length) out.push([x1, y1]);
          out.push([x2, y2]);
        } else {
          const a = Math.max(x1, fromX);
          const b = Math.min(x2, toX);
          if (!out.length || out[out.length - 1][0] !== a || out[out.length - 1][1] !== y1) out.push([a, y1]);
          out.push([b, y2]);
        }
      }
      return out;
    };

    const polylineYAt = (pts, x) => {
      let y = pts[0][1];
      for (const p of pts) { if (p[0] <= x) y = p[1]; else break; }
      return y;
    };

    const animate = (currentTime) => {
      // Calculate delta time in seconds
      if (!lastFrameTime) {
        lastFrameTime = currentTime;
      }
      const deltaTime = (currentTime - lastFrameTime) / 1000; // Convert to seconds
      lastFrameTime = currentTime;

      // Keep the canvas matched to the hero and start from a clear frame
      if (ecg.clientWidth !== viewW || ecg.clientHeight !== viewH) sizeCanvas();
      ctx.clearRect(0, 0, viewW, viewH);
      // Everything measured from the DOM is in viewport coords; the canvas may be scrolled
      const off = ecg.getBoundingClientRect();
      
      // Where the name sits on screen. The canvas is fixed, so viewport coords are canvas coords.
      let geom = null;
      const nameEl = nameRef.current;
      const measureEl = nameMeasureRef.current;
      if (nameEl && measureEl) {
        const box = nameEl.getBoundingClientRect();
        measureRange.selectNodeContents(measureEl);
        const fullWidth = measureRange.getBoundingClientRect().width;
        measureRange.selectNodeContents(nameEl);
        const content = measureRange.getBoundingClientRect();
        if (box.width > 0 && fullWidth > 0 && content.height > 0) {
          const centerX = (box.left + box.right) / 2 - off.left;
          const style = window.getComputedStyle(nameEl);
          const fontPx = parseFloat(style.fontSize);
          const letterSpacing = parseFloat(style.letterSpacing) || 0;
          const totalWidth = fullWidth + letterSpacing * fullText.length;
          geom = {
            contentLeft: content.left - off.left,
            contentRight: content.right - off.left,
            contentTop: content.top - off.top,
            contentBottom: content.bottom - off.top,
            typedLen: nameEl.textContent.replace(/\|/g, '').length,
            fontPx,
            advance: fontPx + letterSpacing,
            singleLine: totalWidth <= box.width,
            // Where the finished name sits, so the spikes never move
            finalLeft: snap(centerX - totalWidth / 2 - wrapPadX),
            finalRight: snap(centerX + totalWidth / 2 + wrapPadX) + pixelSize
          };
        }
      }
      const fontReady = geom !== null && pixelFontLoaded();
      const typingDone = geom !== null && geom.typedLen >= fullText.length;

      // The line runs through the letters' middle row. Outline the letters when the name is on one
      // line and the pixel font is in; otherwise box it.
      let name = null;
      if (geom && geom.singleLine && fontReady) {
        const o = buildOutline(geom.fontPx, geom.advance);
        if (o) {
        const domBaseline = Math.round(geom.contentTop + o.ascent);
        const originX = Math.round(geom.contentLeft);
        name = {
          kind: 'outline',
          o,
          originX,
          domBaseline,
          baseY: domBaseline - MID_ROW * o.glyph - (o.glyph >> 1),
          left: originX - o.glyph,
          right: originX + o.colX(o.cMax) + o.glyph
        };
        }
      }
      if (!name && geom && geom.typedLen > 0) {
        const mid = Math.round((geom.contentTop + geom.contentBottom) / 2);
        const box = buildBoxTrace(geom, mid);
        if (box) name = { kind: 'box', ...box, baseY: mid };
      }
      const baseY = name ? name.baseY : snap(viewH / 2 + 30);
      const zone = geom ? { left: geom.finalLeft, right: geom.finalRight } : null;
      const inName = (x) => name !== null && x > name.left && x < name.right;

      // Nothing sweeps until the name has typed out and the pixel font is in, so the line never
      // meets letters that are still moving. Give up waiting after a few seconds regardless.
      if (!firstFrameTime) firstFrameTime = currentTime;
      const ready = (typingDone && fontReady) || currentTime - firstFrameTime > 4000;
      const holdSweep = !isRetracting && xPos < 1 && !ready;

      // Spike offset for a column. Spikes sit at matching distances on both sides of the name.
      const spikeOffset = (x) => {
        let m = -1;
        if (zone) {
          const fromLeftZone = (zone.left - beatGap) - x;
          const intoRightZone = x - (zone.right + beatGap);
          if (fromLeftZone > 0) {
            const r = fromLeftZone % beatPeriod;
            if (r > 0 && r <= spikeWidth) m = spikeWidth - r;
          } else if (intoRightZone >= 0) {
            const r = intoRightZone % beatPeriod;
            if (r < spikeWidth) m = r;
          }
        } else if (x >= beatGap) {
          const r = (x - beatGap) % beatPeriod;
          if (r < spikeWidth) m = r;
        }
        return m < 0 ? 0 : spikeShape[Math.floor(m / pixelSize)];
      };

      const sampleY = (x) => {
        if (!inName(x)) return baseY + spikeOffset(x);
        return name.kind === 'box' ? polylineYAt(name.top, x) : baseY;
      };

      // Draw the ECG line - 8-bit pixelated style
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = lineWidth; // Chunky pixel line
      ctx.shadowBlur = 0; // No glow for 8-bit
      ctx.shadowColor = 'transparent';
      ctx.imageSmoothingEnabled = false; // Pixelated rendering

      // Height of the drawn line at any x, interpolated between its 8px samples, so both ends of the
      // visible line (the head and the retracting tail) slide smoothly instead of hopping a column
      const yOnLine = (x) => {
        const x0 = snap(x);
        if (x0 === x) return sampleY(x0);
        const y0 = sampleY(x0);
        return y0 + (sampleY(x0 + pixelSize) - y0) * ((x - x0) / pixelSize);
      };

      const strokeSampled = (fromX, toX) => {
        if (fromX >= toX) return;
        ctx.beginPath();
        ctx.moveTo(fromX, yOnLine(fromX));
        for (let x = snap(fromX) + pixelSize; x < toX; x += pixelSize) ctx.lineTo(x, sampleY(x));
        ctx.lineTo(toX, yOnLine(toX));
        ctx.stroke();
      };

      const strokePolyline = (pts) => {
        if (pts.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };

      // The letter outline plus the line through its middle row, revealed between two x positions
      const drawOutline = (nm, fromX, toX) => {
        const { o, originX, domBaseline } = nm;
        const g = o.glyph;
        const x0 = Math.max(fromX, nm.left);
        const x1 = Math.min(toX, nm.right);
        if (x1 <= x0) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, 0, x1 - x0, viewH);
        ctx.clip();
        ctx.drawImage(outlineCanvas, originX - g, domBaseline - (o.kMax + 1) * g, o.gridW, o.rows * g);
        ctx.fillStyle = '#3B82F6';
        for (const [ca, cb] of o.midRuns) {
          const xa = originX + o.colX(ca);
          const xb = originX + o.colX(cb) + o.colW(cb);
          ctx.fillRect(xa, nm.baseY - lineWidth / 2, xb - xa, lineWidth);
        }
        ctx.restore();
      };

      // Only draw the visible portion of the line
      const startX = Math.max(0, Math.floor(trailStart));
      const endX = Math.floor(xPos);

      if (!holdSweep && startX < endX - 1) { // Add small gap to prevent flicker
        if (name) {
          // Baseline up to the name, the outline, then the baseline after it
          strokeSampled(startX, Math.min(endX, name.left));
          if (name.kind === 'outline') {
            drawOutline(name, startX, endX);
          } else {
            strokePolyline(clipPolyline(name.top, startX, endX));
            strokePolyline(clipPolyline(name.bottom, startX, endX));
          }
          strokeSampled(Math.max(startX, name.right), endX);
        } else {
          strokeSampled(startX, endX);
        }
      }

      // Draw pixelated square at current position (only when drawing forward)
      if (!holdSweep && !isRetracting && startX < endX) {
        ctx.fillStyle = '#22D3EE';
        ctx.shadowBlur = 0;
        if (name && xPos > name.left && xPos < name.right) {
          if (name.kind === 'outline') {
            // Two heads riding the top and bottom of the outline; they meet on the line in the gaps
            const { o, originX, domBaseline } = name;
            const rel = endX - originX;
            const ci = Math.floor(rel / o.advance);
            const within = Math.min(7, Math.max(0, Math.floor((rel - ci * o.advance) / o.glyph)));
            const i = (rel < 0 ? -1 : ci * 8 + within) - o.cMin;
            if (i >= 0 && i < o.cols && o.colTopK[i] > -100) {
              for (const k of [o.colTopK[i], o.colBotK[i]]) {
                ctx.fillRect(endX - 6, domBaseline - k * o.glyph - (o.glyph >> 1) - 6, 12, 12);
              }
            } else {
              ctx.fillRect(endX - 6, baseY - 6, 12, 12);
            }
          } else {
            for (const pts of [name.top, name.bottom]) ctx.fillRect(endX - 6, polylineYAt(pts, endX) - 6, 12, 12);
          }
        } else {
          ctx.fillRect(endX - 6, Math.round(yOnLine(endX)) - 6, 12, 12);
        }
      }
      
      // Update position based on current phase and delta time
      // Using fixed pixels per second for consistent visual speed
      if (!isRetracting) {
        // Moving forward
        if (!holdSweep) xPos += pixelsPerSecond * deltaTime;

        // When we reach the end, start retracting
        if (xPos > viewW) {
          isRetracting = true;
        }
      } else {
        // Retracting - move the trail start forward with smooth acceleration
        const retractSpeed = pixelsPerSecond * deltaTime * 1.8; // Slightly slower for smoother effect
        trailStart += retractSpeed;

        // Create binary particles at the retracting edge
        if (Math.random() < 0.3) { // 30% chance each frame
          const particleY = sampleY(snap(trailStart));

          // Add some randomness to particle spawn position
          binaryParticles.push(new BinaryParticle(
            trailStart + (Math.random() - 0.5) * 20,
            particleY + (Math.random() - 0.5) * 10
          ));
        }

        // When fully retracted, reset for next cycle with smooth transition
        if (trailStart >= xPos - 2) { // The tail has caught the head
          xPos = 0;
          trailStart = 0;
          isRetracting = false;
        }
      }
      
      // Update and draw binary particles
      binaryParticles = binaryParticles.filter(particle => {
        const alive = particle.update(deltaTime);
        if (alive) {
          particle.draw(ctx);
        }
        return alive;
      });
      
      rafId = requestAnimationFrame(animate);
    };

    let rafId = requestAnimationFrame(animate);

    // Stop drawing while the hero is off screen, and pick up where it left off when it comes back.
    let ecgRunning = true;
    const ecgVisibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !ecgRunning) {
        ecgRunning = true;
        lastFrameTime = 0;
        rafId = requestAnimationFrame(animate);
      } else if (!entry.isIntersecting && ecgRunning) {
        ecgRunning = false;
        cancelAnimationFrame(rafId);
      }
    });
    ecgVisibility.observe(ecg);

    const handleResize = () => {
      drawGrid();
      sizeCanvas();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      ecgVisibility.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Scroll reveal. The observer adds the "visible" class to an element once and stops watching it, so a
  // reveal never re-renders the page. Elements that mount later or remount (a breakpoint change can do
  // that) are picked up by the MutationObserver and get the class back right away if already revealed.
  useEffect(() => {
    if (!mounted) return;
    const revealed = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealed.add(entry.target.dataset.animateId);
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      }
    );
    const watch = (el) => {
      if (revealed.has(el.dataset.animateId)) el.classList.add('visible');
      else observer.observe(el);
    };
    document.querySelectorAll('[data-animate-id]').forEach(watch);
    const added = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches('[data-animate-id]')) watch(node);
          node.querySelectorAll('[data-animate-id]').forEach(watch);
        }
      }
    });
    added.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      added.disconnect();
    };
  }, [mounted]);

  const navItems = [
    { name: 'Experience', href: '#experience' },
    { name: 'Projects', href: '#projects' },
    { name: 'Admin', href: '/admin' }
  ];

  return (
    <>
      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          border-radius: 0 !important;
        }

        html, body {
          background: #020617;
          color: #ffffff;
          overflow-x: hidden;
          max-width: 100vw;
          image-rendering: pixelated;
        }

        /* 8-bit Scrollbar */
        ::-webkit-scrollbar {
          width: 16px;
          background: #172554;
        }

        ::-webkit-scrollbar-track {
          background: #172554;
          border-left: 4px solid #020617;
          border-right: 4px solid #020617;
        }

        ::-webkit-scrollbar-thumb {
          background: #3B82F6;
          border: 4px solid #172554;
          box-shadow:
            inset -2px -2px 0px #1E3A8A,
            inset 2px 2px 0px #93C5FD;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #93C5FD;
        }

        ::-webkit-scrollbar-button:single-button {
          background: #3B82F6;
          height: 16px;
          display: block;
        }

        ::-webkit-scrollbar-button:single-button:vertical:decrement {
          background: #3B82F6;
          border-left: 4px solid #172554;
          border-right: 4px solid #172554;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath fill='%23ffffff' d='M4 2L1 5h6z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: center;
        }

        ::-webkit-scrollbar-button:single-button:vertical:increment {
          background: #3B82F6;
          border-left: 4px solid #172554;
          border-right: 4px solid #172554;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath fill='%23ffffff' d='M4 6L1 3h6z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: center;
        }

        /* Firefox scrollbar */
        * {
          scrollbar-width: auto;
          scrollbar-color: #3B82F6 #172554;
        }

        /* 8-bit headings */
        h1, h2, h3, h4, h5, h6 {
          font-family: 'Press Start 2P', cursive;
          letter-spacing: 1px;
          text-shadow: 3px 3px 0px #000000;
        }

        /* 8-bit paragraph/description text */
        p, span, li, a, button, label {
          font-family: 'Press Start 2P', cursive;
          font-size: 11px;
          line-height: 2;
          letter-spacing: 0.5px;
        }

        /* CRT Scanline overlay */
        .crt-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9999;
          background: repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.15),
            rgba(0, 0, 0, 0.15) 1px,
            transparent 1px,
            transparent 2px
          );
        }

        /* Download resume button: the project cards' border, shadow and hover lift */
        .resume-btn {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 16px 28px;
          background: rgba(15, 23, 42, 0.95);
          border: 4px solid #3B82F6;
          box-shadow: 6px 6px 0px #1E3A8A;
          color: #ffffff;
          font-size: 16px;
          text-decoration: none;
          transition: transform 0.1s step-end, box-shadow 0.1s step-end;
        }

        .resume-btn svg {
          color: #22D3EE;
          flex-shrink: 0;
        }

        .resume-btn:hover,
        .resume-btn:focus-visible {
          transform: translate(-3px, -3px);
          box-shadow: 9px 9px 0px #1E3A8A;
          border-color: #22D3EE;
        }

        .resume-btn:active {
          transform: translate(3px, 3px);
          box-shadow: 0px 0px 0px #1E3A8A;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        /* Mobile Menu Styles */
        .mobile-menu-btn {
          display: none;
          width: 44px;
          height: 44px;
          background: transparent;
          border: none;
          cursor: pointer;
          z-index: 1002;
        }

        .mobile-menu-btn span {
          display: block;
          width: 25px;
          height: 2px;
          background: #3B82F6;
          margin: 5px auto;
          transition: all 0.3s;
        }

        .mobile-menu-btn.open span:nth-child(1) {
          transform: rotate(45deg) translate(5px, 5px);
        }

        .mobile-menu-btn.open span:nth-child(2) {
          opacity: 0;
        }

        .mobile-menu-btn.open span:nth-child(3) {
          transform: rotate(-45deg) translate(7px, -6px);
        }

        /* Desktop - hide mobile menu by default */
        .mobile-nav {
          display: none;
        }

        /* Phones, and touch screens of any width (a sideways phone, a tablet), get the hamburger
           menu: the desktop menu only opens on hover */
        @media (max-width: 768px), (hover: none) and (pointer: coarse) {
          .mobile-menu-btn {
            display: block !important;
          }

          .desktop-nav {
            display: none !important;
          }

          .mobile-nav {
            display: flex;
            position: fixed;
            top: 0;
            right: 0;
            width: 100%;
            height: 100vh;
            background: rgba(2, 6, 23, 0.98);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 32px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            z-index: 1001;
            overflow-y: auto;
          }

          /* Centered when it fits, scrollable from the top when it doesn't (a sideways phone) */
          .mobile-nav {
            justify-content: flex-start;
          }

          .mobile-nav > :first-child {
            margin-top: auto;
          }

          .mobile-nav > :last-child {
            margin-bottom: auto;
          }

          .mobile-nav.open {
            transform: translateX(0);
          }

          .mobile-nav a {
            font-size: 24px;
            color: #ffffff;
            text-decoration: none;
            opacity: 0.8;
            transition: opacity 0.3s;
          }

          .mobile-nav a:hover {
            opacity: 1;
          }
        }

        /* Responsive typography and spacing */
        @media (max-width: 768px) {
          h1 {
            font-size: 32px !important;
          }

          h2 {
            font-size: 28px !important;
          }

          h3 {
            font-size: 20px !important;
          }

          .hero-description {
            font-size: 14px !important;
          }

          .resume-btn {
            font-size: 12px;
            padding: 14px 20px;
          }

          .section-padding {
            padding: 60px 16px !important;
          }

          .grid-responsive {
            grid-template-columns: minmax(0, 1fr) !important;
          }

          /* Ensure sections don't overflow */
          section {
            max-width: 100vw;
            overflow-x: hidden;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          /* Fix experience cards on mobile - full width, compact */
          .hover-card {
            width: 100% !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
            max-width: 100% !important;
            border-width: 2px !important;
          }

          .hover-card h4 {
            font-size: 16px !important;
          }

          .hover-card p {
            font-size: 12px !important;
            line-height: 1.5 !important;
            margin-bottom: 10px !important;
          }

          .hover-card > div {
            padding: 12px !important;
          }

          /* Reduce spacing between experience cards */
          .animate-on-scroll {
            margin-bottom: 24px !important;
          }

          /* Fix nav padding */
          nav {
            padding: 16px !important;
          }

          /* Fix any absolute positioned elements that might overflow */
          [style*="position: absolute"] {
            max-width: 100vw;
          }

          /* Ensure images don't overflow */
          img {
            max-width: 100%;
            height: auto;
          }

          /* Fix flex containers */
          [style*="display: flex"] {
            max-width: 100%;
          }

          /* Fix Education & Certification cards - stack vertically on mobile */
          .edu-cert-card > div {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
            gap: 12px !important;
          }

          /* Smaller logo tiles on mobile */
          .edu-cert-card > div > div:first-child {
            width: 72px !important;
            height: 72px !important;
            min-width: 72px !important;
            padding: 8px !important;
          }

          .edu-cert-card > div > div:first-child img {
            width: 100% !important;
            height: 100% !important;
          }

          /* Stack the content and date badge vertically */
          .edu-cert-card > div > div:last-child {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
            width: 100% !important;
            gap: 8px !important;
          }

          /* Make text smaller in edu-cert cards */
          .edu-cert-card h4 {
            font-size: 14px !important;
          }

          .edu-cert-card p {
            font-size: 12px !important;
          }

          /* The GitHub card's 32px padding left its title too little room on phones */
          .github-card {
            padding: 20px 16px !important;
          }

          /* Date badges: centered, 12px, and free to wrap on the smallest phones, where their
             one-line 19ch width pushed the Education cards past the screen edge */
          .edu-cert-card span {
            align-self: center !important;
            font-size: 12px !important;
            min-width: 0 !important;
            white-space: normal !important;
          }
        }

        /* Small phones: "contributions" at 20px is wider than the GitHub card */
        @media (max-width: 480px) {
          .github-card h3 {
            font-size: 16px !important;
          }
        }

        .pixel-divider {
          height: 11px;
          width: 100%;
          position: relative;
          overflow: hidden;
        }

        /* The dashes slide by transform, which the GPU handles, instead of repainting every frame */
        .pixel-divider::before {
          content: '';
          position: absolute;
          top: 0;
          left: -28px;
          width: calc(100% + 28px);
          height: 100%;
          background-image:
            repeating-linear-gradient(90deg, var(--divider-color) 0px, var(--divider-color) 16px, transparent 16px, transparent 28px),
            repeating-linear-gradient(90deg, var(--divider-shadow) 0px, var(--divider-shadow) 16px, transparent 16px, transparent 28px);
          background-size: 100% 8px, 100% 8px;
          background-position: 0 0, 3px 3px;
          background-repeat: no-repeat;
          will-change: transform;
          animation: pixel-divider-scroll 1.2s linear infinite;
        }

        @keyframes pixel-divider-scroll {
          to {
            transform: translateX(28px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pixel-divider::before {
            animation: none;
          }
        }

        /* Scroll-triggered animations */
        .animate-on-scroll {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.6s ease-out var(--stagger-delay, 0s),
                      transform 0.6s ease-out var(--stagger-delay, 0s);
        }

        .animate-on-scroll.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Card hover effects - 8-bit style */
        .hover-card {
          transition: transform 0.1s step-end,
                      box-shadow 0.1s step-end !important;
          will-change: transform;
          backface-visibility: hidden;
          border: 6px solid #3B82F6 !important;
          border-radius: 0 !important;
          box-shadow: 8px 8px 0px #1E3A8A;
        }

        .hover-card:hover {
          transform: translate(-4px, -4px) !important;
          box-shadow: 12px 12px 0px #1E3A8A;
          border-color: #22D3EE !important;
        }

        /* Remove all border radius for 8-bit look */
        .hover-card * {
          border-radius: 0 !important;
        }

        /* Section header slide-in */
        .section-header {
          opacity: 0;
          transform: translateX(-50px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }

        .section-header.visible {
          opacity: 1;
          transform: translateX(0);
        }
      `}</style>

      {/* CRT Scanline Overlay for 8-bit effect */}
      <div className="crt-overlay" />

      {/* Color wash that fades in on scroll. It is a still gradient: the old 400% sliding version never
          moved (its inline background reset the size) but still repainted the whole screen every frame. */}
      <div
        ref={vibeyRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(-45deg, rgb(59, 130, 246), rgb(6, 182, 212), rgb(249, 115, 22), rgb(236, 72, 153))',
          opacity: 0,
          willChange: 'opacity',
          transition: 'opacity 0.6s ease-out',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />
      
      {/* Dark backing under the grid lines. It fades with the grid but is never blurred, so it lives on
          its own layer and the lines can dim on their own. */}
      <div
        ref={gridFillRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: '#020617',
          zIndex: 1,
          pointerEvents: 'none',
          opacity: 1,
          willChange: 'opacity',
          transition: 'opacity 0.3s ease-out'
        }}
      />

      {/* Site-wide grid background */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          maxWidth: '100vw',
          zIndex: 1,
          pointerEvents: 'none',
          opacity: 1,
          transition: 'opacity 0.3s ease-out'
        }}
      />
      

      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        padding: windowWidth > 768 ? '32px 48px' : '20px 24px',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(to bottom, rgba(2, 6, 23, 0.9) 0%, transparent 100%)',
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.15s ease-in'
      }}>
        <div ref={logoRef} style={{
          fontSize: windowWidth > 768 ? '16px' : '12px',
          fontWeight: '600',
          fontFamily: "'Press Start 2P', cursive",
          color: '#3B82F6',
          textShadow: '2px 2px 0px #000',
          transform: 'translateX(0%)',
          opacity: 1,
          transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
          willChange: 'transform, opacity'
        }}>
          kantecki.com
        </div>

        {/* Desktop Side Menu */}
        <div
          className="desktop-nav"
          style={{
            display: !mounted ? 'none' : (windowWidth > 768 ? 'block' : 'none'),
            position: 'fixed',
            top: '32px',
            right: '0',
            zIndex: 999,
            width: '250px',
            height: '45px'
          }}
          onMouseEnter={(e) => {
            const panel = e.currentTarget.querySelector('.side-panel');
            const arrow = e.currentTarget.querySelector('.arrow-icon');
            const menuIcon = e.currentTarget.querySelector('.menu-icon');

            if (panel) {
              panel.style.right = '0';
            }
            if (arrow) {
              arrow.style.transform = 'rotate(180deg)';
            }
            if (menuIcon) {
              menuIcon.style.opacity = '0';
            }
          }}
          onMouseLeave={(e) => {
            const panel = e.currentTarget.querySelector('.side-panel');
            const arrow = e.currentTarget.querySelector('.arrow-icon');
            const menuIcon = e.currentTarget.querySelector('.menu-icon');

            if (panel) {
              panel.style.right = '-220px';
            }
            if (arrow) {
              arrow.style.transform = 'rotate(0deg)';
            }
            if (menuIcon) {
              menuIcon.style.opacity = '1';
            }
          }}
        >
          {/* Menu Icon */}
          <div className="menu-icon" style={{
            cursor: 'pointer',
            padding: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2, 6, 23, 0.95)',
            borderLeft: '3px solid #3B82F6',
            borderTop: '3px solid #3B82F6',
            borderBottom: '3px solid #3B82F6',
            borderTopLeftRadius: '12px',
            borderBottomLeftRadius: '12px',
            transition: 'opacity 0.3s ease, border-color 0.3s ease',
            position: 'fixed',
            right: '0',
            top: '32px',
            zIndex: 1001,
            width: '45px',
            height: '45px',
            opacity: 1
          }}>
            <svg
              className="arrow-icon"
              width="24"
              height="24"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2"
              viewBox="0 0 24 24"
              style={{
                transition: 'all 0.3s ease',
                transform: 'rotate(0deg)'
              }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </div>

          {/* Side Panel */}
          <div
            className="side-panel"
            style={{
              position: 'fixed',
              top: '32px',
              right: '-220px',
              width: '220px',
              background: 'linear-gradient(135deg, rgba(2, 6, 23, 0.98) 0%, rgba(15, 23, 42, 0.98) 100%)',
              backdropFilter: 'blur(20px)',
              borderLeft: '3px solid #3B82F6',
              borderTop: '3px solid #3B82F6',
              borderBottom: '3px solid #3B82F6',
              borderTopLeftRadius: '16px',
              borderBottomLeftRadius: '16px',
              padding: '20px 20px 20px 30px',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              zIndex: 998
            }}
          >

            {/* Navigation Links */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '16px',
              paddingBottom: '16px',
              borderBottom: '3px solid rgba(59, 130, 246, 0.25)'
            }}>
              {navItems.map(item => {
                const isActive = currentSection === item.href.slice(1);
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    style={{
                      color: '#ffffff',
                      textDecoration: 'none',
                      fontSize: '15px',
                      fontWeight: '500',
                      opacity: isActive ? 1 : 0.7,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '1';
                      if (!isActive) {
                        e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = isActive ? '1' : '0.8';
                      if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    {/* Active indicator dot */}
                    <span style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: isActive ? '#3B82F6' : 'transparent',
                      transition: 'all 0.3s'
                    }} />
                    {item.name}
                  </a>
                );
              })}
            </div>

            {/* Social Links */}
            <div style={{
              display: 'flex',
              gap: '16px',
              justifyContent: 'center'
            }}>
              <a
                href="https://github.com/CodingWithKantecki"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#ffffff', opacity: 0.8, transition: 'opacity 0.3s' }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '0.8'}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/thomas-kantecki-836b39271/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#ffffff', opacity: 0.8, transition: 'opacity 0.3s' }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '0.8'}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#ffffff', opacity: 0.8, transition: 'opacity 0.3s' }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '0.8'}
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className={`mobile-menu-btn ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          style={{
            display: !mounted ? 'none' : (windowWidth > 768 ? 'none' : 'block'),
            position: 'absolute',
            right: '24px',
            top: '50%',
            transform: 'translateY(-50%)'
          }}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Mobile Navigation */}
        <div className={`mobile-nav ${mobileMenuOpen ? 'open' : ''}`} style={{
          transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(100%)',
          padding: '80px 24px'
        }}>
          {/* Navigation Links */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            marginBottom: '48px'
          }}>
            {navItems.map(item => {
              const isActive = currentSection === item.href.slice(1);
              return (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    fontSize: '20px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    opacity: isActive ? 1 : 0.8,
                    transition: 'opacity 0.3s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: isActive ? '#3B82F6' : 'transparent',
                    transition: 'all 0.3s'
                  }} />
                  {item.name}
                </a>
              );
            })}
          </div>

          {/* Social Links */}
          <div style={{
            display: 'flex',
            gap: '24px',
            justifyContent: 'center'
          }}>
            <a href="https://github.com/CodingWithKantecki" target="_blank" rel="noopener noreferrer" style={{ color: '#ffffff' }}>
              <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/thomas-kantecki-836b39271/" target="_blank" rel="noopener noreferrer" style={{ color: '#ffffff' }}>
              <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
            </a>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" style={{ color: '#ffffff' }}>
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 10
      }}>
        {/* ECG canvas: scrolls with the hero so the letter outline stays glued to the name */}
        <canvas
          ref={ecgRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 0,
            pointerEvents: 'none',
            opacity: 1,
            transition: 'opacity 0.3s ease-out'
          }}
        />
        <div style={{
          textAlign: 'center',
          animation: 'fadeInUp 1s ease-out',
          width: '100%', // full column even with a short subtitle; the ECG's one-line check measures the h1
          maxWidth: '1200px',
          padding: '0 24px',
          position: 'relative',
          zIndex: 1
        }}>
          <h1 ref={nameRef} style={{
            fontSize: `${nameFontPx}px`,
            fontWeight: '600',
            marginBottom: '16px',
            lineHeight: '1.2',
            color: '#ffffff',
            minHeight: `${Math.ceil(nameFontPx * 1.2)}px` // Prevent layout shift
          }}>
            {typedText}
            {typedText.length < fullText.length && (
              <span style={{
                opacity: showCursor ? 1 : 0,
                transition: 'opacity 0.1s',
                color: '#3B82F6',
                fontWeight: '300'
              }}>|</span>
            )}
          </h1>
          {/* Hidden copy of the full name so the ECG line can measure where the letters will sit */}
          <span ref={nameMeasureRef} aria-hidden="true" style={{
            position: 'absolute',
            visibility: 'hidden',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            fontSize: `${nameFontPx}px`,
            fontWeight: '600'
          }}>{fullText}</span>
          
          <p className="hero-description" style={{
            fontSize: windowWidth > 1380 ? '24px' : windowWidth > 1024 ? '20px' : windowWidth > 768 ? '18px' : '14px',
            color: '#94a3b8',
            marginBottom: '0',
            opacity: showSubtitle ? 1 : 0,
            transition: 'opacity 1s ease-out 0.3s'
          }}>
            Health Informatics Student
          </p>
          

          {/* Hangs below the text, so the name and subtitle alone sit in the middle of the screen */}
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            marginTop: '36px'
          }}>
            <button
              onClick={() => {
                document.getElementById('experience').scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }}
              style={{
                fontSize: windowWidth > 1380 ? '48px' : windowWidth > 768 ? '40px' : '32px',
                // Tight line box, so the wrapper's margin alone sets the gap above the arrow
                lineHeight: 1,
                color: '#3B82F6',
                animation: 'float 2s ease-in-out infinite',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              aria-label="Scroll to next section"
            >
              ↓
            </button>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section id="experience" className="section-padding" style={{
        padding: windowWidth > 768 ? '40px 48px 120px' : '80px 24px 60px',
        maxWidth: '1200px',
        margin: '0 auto 80px',
        position: 'relative',
        zIndex: 10
      }}>
        <h2
          className={`section-header`}
          data-animate-id="exp-header"
          style={{
            fontSize: windowWidth > 768 ? '36px' : '28px',
            fontWeight: '600',
            marginBottom: windowWidth > 768 ? '60px' : '40px',
            textAlign: 'center'
          }}>
          Experience & Education
        </h2>

        <div className="grid-responsive" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: windowWidth > 768 ? '48px' : '32px',
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          {/* Work Experience */}
          <div>
            <h3 style={groupHeading}>Experience</h3>
            <Experience />
          </div>

          {/* Education */}
          <div>
            <h3 style={groupHeading}>
              Education
            </h3>
            
            <div style={{ display: 'grid', gridAutoRows: '1fr', gap: '20px' }}>
              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="edu-card-1"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.1s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* UCF Logo */}
                  <div style={logoTile}>
                    <img
                      src="/ucf.png"
                      alt="UCF Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Bachelor's Degree in Health Informatics
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        University of Central Florida (UCF) • Orlando, FL
                      </p>
                      <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                        Major GPA: 3.5 • KnightHacks • Healthcare Case Club
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#10B981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      border: '3px solid #065F46',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Jan 2024 - Present
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="edu-card-2"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.2s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Valencia Logo */}
                  <div style={logoTile}>
                    <img
                      src="/valencia.png"
                      alt="Valencia College Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Associate's Degree in General Studies
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Valencia College • Orlando, FL
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Aug 2021 - Aug 2023
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="edu-card-3"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.3s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Windermere Logo */}
                  <div style={logoTile}>
                    <img
                      src="/windermere.png"
                      alt="Windermere High School Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        High School Diploma
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Windermere High School • Windermere, FL
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Aug 2017 - May 2021
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div style={{ marginTop: '48px' }}>
            <h3 style={groupHeading}>
              Licenses & Certifications
            </h3>

            <div style={{ display: 'grid', gridAutoRows: '1fr', gap: '20px' }}>
              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-1"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.1s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* HIMSS Logo */}
                  <div style={logoTile}>
                    <img
                      src="/himss-mark.svg"
                      alt="HIMSS Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Certified Associate in Healthcare Information and Management Systems (CAHIMS)
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        HIMSS
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Jun 2026
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-2"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.2s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Stanford Logo */}
                  <div style={logoTile}>
                    <img
                      src="/stanford.png"
                      alt="Stanford University Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Introduction to Clinical Data
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Stanford University
                      </p>
                      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                        Credential ID: 30LFS303XXHV
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Sep 2025
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-3"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.3s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Stanford Logo */}
                  <div style={logoTile}>
                    <img
                      src="/stanford.png"
                      alt="Stanford University Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Introduction to Healthcare
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Stanford University
                      </p>
                      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                        Credential ID: OFC9L64RNMCM
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Jul 2025
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-4"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.4s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Stanford Logo */}
                  <div style={logoTile}>
                    <img
                      src="/stanford.png"
                      alt="Stanford University Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Fundamentals of Machine Learning for Healthcare
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Stanford University
                      </p>
                      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                        Credential ID: BVNF1MLRFEUN
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Jan 2026
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-5"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.5s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Johns Hopkins Logo */}
                  <div style={logoTile}>
                    <img
                      src="/johnshopkins.png"
                      alt="Johns Hopkins University Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        The Social and Technical Context of Health Informatics
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        The Johns Hopkins University
                      </p>
                      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                        Credential ID: SVZ3W1FTDS18
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Oct 2025
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`animate-on-scroll hover-card edu-cert-card`}
                data-animate-id="cert-card-6"
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(59, 130, 246, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '--stagger-delay': '0.6s'
                }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Stanford Logo */}
                  <div style={logoTile}>
                    <img
                      src="/stanford.png"
                      alt="Stanford University Logo"
                      style={logoTileImg}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
                        Evaluations of AI Applications in Healthcare
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                        Stanford University
                      </p>
                      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                        Credential ID: 0SRHE3F8YHFY
                      </p>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: '#94a3b8',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      border: '3px solid #1E3A8A',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      minWidth: '19ch',
                      textAlign: 'center',
                    }}>
                      Issued Mar 2026
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="pixel-divider" style={{
        '--divider-color': 'rgba(59, 130, 246, 0.6)',
        '--divider-shadow': 'rgba(59, 130, 246, 0.25)'
      }} />

      {/* Projects Section */}
      <section id="projects" style={{
        padding: windowWidth > 768 ? '140px 48px 120px' : '60px 12px 40px',
        background: 'linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.05) 10%, rgba(59, 130, 246, 0.05) 90%, transparent 100%)',
        position: 'relative',
        zIndex: 10,
        marginTop: windowWidth > 768 ? '60px' : '30px',
        marginBottom: windowWidth > 768 ? '60px' : '30px',
        width: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden'
      }}>
        <div style={{
          maxWidth: windowWidth > 768 ? '1200px' : '100%',
          margin: '0 auto',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2
            className={`section-header`}
            data-animate-id="projects-header"
            style={{
              fontSize: windowWidth > 768 ? '36px' : '24px',
              fontWeight: '600',
              marginBottom: windowWidth > 768 ? '60px' : '30px',
              textAlign: 'center'
            }}>
            Projects
          </h2>

          <Projects />
        </div>
      </section>

      {/* Section Separator */}
      <div className="pixel-divider" style={{
        '--divider-color': 'rgba(59, 130, 246, 0.6)',
        '--divider-shadow': 'rgba(59, 130, 246, 0.25)'
      }} />

      {/* GitHub Activity Section */}
      <section id="github" className="section-padding" style={{
        padding: windowWidth > 768 ? '140px 48px 120px' : '80px 24px 60px',
        background: 'linear-gradient(180deg, transparent 0%, rgba(16, 185, 129, 0.05) 10%, rgba(16, 185, 129, 0.05) 90%, transparent 100%)',
        position: 'relative',
        zIndex: 10,
        marginTop: '60px',
        marginBottom: '60px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <GitHubContributionGraph username="CodingWithKantecki" />
          <DuolingoStats windowWidth={windowWidth} />
        </div>
      </section>

      {/* Section Separator */}
      <div className="pixel-divider" style={{
        '--divider-color': 'rgba(59, 130, 246, 0.6)',
        '--divider-shadow': 'rgba(59, 130, 246, 0.25)'
      }} />

      {/* Books Section */}
      <section id="books" className="section-padding" style={{
        padding: windowWidth > 768 ? '80px 48px 100px' : '60px 24px 60px',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2
            className={`section-header`}
            data-animate-id="books-header"
            style={{
              fontSize: windowWidth > 768 ? '36px' : '28px',
              fontWeight: '600',
              marginBottom: windowWidth > 768 ? '60px' : '56px',
              textAlign: 'center'
            }}>
            Books I&nbsp;Like
          </h2>
          <Bookshelf windowWidth={windowWidth} />
        </div>
      </section>

      {/* Section Separator */}
      <div className="pixel-divider" style={{
        '--divider-color': 'rgba(59, 130, 246, 0.6)',
        '--divider-shadow': 'rgba(59, 130, 246, 0.25)'
      }} />

      {/* Contact Section */}
      <section id="contact" className="section-padding" style={{
        padding: windowWidth > 768 ? '80px 48px 80px' : '60px 24px 60px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 10,
        marginTop: '20px'
      }}>
        {/* Social Icons and Contact Button */}
        <div style={{
          display: 'flex',
          gap: windowWidth > 768 ? '24px' : '16px',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <a
            href="https://github.com/CodingWithKantecki"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub (opens in a new tab)"
            style={{
              display: 'block',
              padding: '2px',
              color: '#ffffff',
              opacity: 0.7,
              transition: 'all 0.3s',
              transform: 'scale(1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.7';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <svg width="40" height="40" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/thomas-kantecki-836b39271/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn (opens in a new tab)"
            style={{
              display: 'block',
              padding: '2px',
              color: '#ffffff',
              opacity: 0.7,
              transition: 'all 0.3s',
              transform: 'scale(1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.7';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <svg width="40" height="40" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Resume (opens in a new tab)"
            style={{
              display: 'block',
              padding: '2px',
              color: '#ffffff',
              opacity: 0.7,
              transition: 'all 0.3s',
              transform: 'scale(1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.7';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </a>

          {/* Divider */}
          <div style={{
            width: windowWidth > 768 ? '2px' : '100%',
            height: windowWidth > 768 ? '40px' : '2px',
            background: 'rgba(255, 255, 255, 0.2)',
            margin: windowWidth > 768 ? '0 8px' : '8px 0'
          }} />

          {/* Download Resume Button */}
          <a href="/resume.pdf" download className="resume-btn">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Resume/CV
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px 48px',
        textAlign: 'center',
        borderTop: '4px solid #1E3A8A',
        position: 'relative',
        zIndex: 10
      }}>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          opacity: 0.8
        }}>
          Made with{' '}
          <svg role="img" aria-label="love" width="14" height="12" viewBox="0 0 7 6" shapeRendering="crispEdges" style={{ display: 'inline-block', verticalAlign: 'baseline' }}>
            <path fill="#3B82F6" d="M1 0h2v1H1zM4 0h2v1H4zM0 1h7v2H0zM1 3h5v1H1zM2 4h3v1H2zM3 5h1v1H3z" />
          </svg>
          {' '}by Thomas
        </p>
      </footer>
    </>
  );
}
