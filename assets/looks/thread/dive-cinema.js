/**
 * «رشته» v17 — Director's Cut Cinema for #inside (strictly confined to the Seed story).
 * Layered cleanly on top of thread.js without touching thread.js or any section below #inside:
 * - Exact scroll envelope (--df) ramping 0->1 entering #inside and 1->0 BEFORE #why appears (zero color bleed!).
 * - Full-viewport dual-depth canvas fireflies & dawn pollen with scroll-velocity trails AND live constellation
 *   threads weaving between nearby motes during Beat 4 (همراهی) and Card 3 (الگوها).
 * - Subtle offscreen procedural warm film-grain texture (Miyazaki/storybook paper warmth, zero network requests).
 * - Full-viewport volumetric god-rays, delicate organic scroll-reactive SVG roots with traveling amber pulse,
 *   and soft cinema perimeter vignette — ALL strictly gated by --df.
 * - Centered theatrical opening for Beat 1 ("خب… کاشته شدم. حالا چی؟") + subtle iris/aura entrance.
 * - Distinct speaker voices (Seed #efbd6c vs Earthworm #df9586) + golden filament bridge with traveling spark.
 * - Continuous scroll-driven Ken Burns micro push-in (--bp) + 2.5D pointer parallax via independent CSS props.
 * - Candlelit specular rim highlight reacting to pointer movement across .dv-card glass.
 * - Clickable 8-chapter depth rail with poetic depth strata + hairline bottom filmstrip scrub bar.
 * - Optional OFF-by-default Web Audio ambient warmth & ascending pentatonic chimes (zero audio files).
 * - Interactive hover/click/keyboard peek on Trio rows & Growth stages with soft light-ripple feedback.
 */
(() => {
  "use strict";

  const root = document.getElementById("inside");
  if (!root) return;
  const pin = root.querySelector(".dv-pin");
  const spot = root.querySelector(".dv-spot");
  const taleWrap = root.querySelector(".dv-tale");
  const tales = [...root.querySelectorAll(".tl")];
  const steps = [...root.querySelectorAll(".dv-step")];
  const scenes = [...root.querySelectorAll(".dv-spot .sc")];
  const cards = [...root.querySelectorAll(".dv-card")];
  const trioItems = [...root.querySelectorAll(".trio .item")];
  const plantItems = [...root.querySelectorAll(".plants li")];
  if (!pin || !spot || (!tales.length && !steps.length)) return;

  const reducedMQ = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Match thread.js v17 timeline constants (te = 0.94, Ye = 8 — only the 8 new story scenes!)
  const TE = 0.94;
  const YE = 8;

  const CHAPTERS = [
    { label: "آغاز", depth: "سلام!", frac: TE * (0.5 / YE), b0: 0, b1: TE * (1 / YE), kind: "tale", i: 0 },
    { label: "کنجکاوی", depth: "جست‌وجو", frac: TE * (1.5 / YE), b0: TE * (1 / YE), b1: TE * (2 / YE), kind: "tale", i: 1 },
    { label: "آشنایی", depth: "هم‌مسیرها", frac: TE * (2.5 / YE), b0: TE * (2 / YE), b1: TE * (3 / YE), kind: "tale", i: 2 },
    { label: "روزهای قشنگ", depth: "آرامش", frac: TE * (3.5 / YE), b0: TE * (3 / YE), b1: TE * (4 / YE), kind: "tale", i: 3 },
    { label: "چالش‌ها", depth: "باران", frac: TE * (4.5 / YE), b0: TE * (4 / YE), b1: TE * (5 / YE), kind: "tale", i: 4 },
    { label: "رشد", depth: "جوانه", frac: TE * (5.5 / YE), b0: TE * (5 / YE), b1: TE * (6 / YE), kind: "tale", i: 5 },
    { label: "خود واقعی", depth: "رو به نور", frac: TE * (6.5 / YE), b0: TE * (6 / YE), b1: TE * (7 / YE), kind: "tale", i: 6 },
    { label: "همراهی", depth: "با هم", frac: TE * (7.5 / YE), b0: TE * (7 / YE), b1: TE, kind: "tale", i: 7 },
  ];

  // Pentatonic ascending chimes (Hz) for the optional OFF-by-default soundscape
  const CHIME_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (v) => v * v * (3 - 2 * v);

  // ── 1. Split story quotes into accessible word spans + assign speaker voice ──
  tales.forEach((fig, idx) => {
    fig.dataset.speaker = "seed";
    const line = fig.querySelector(".tl-line");
    if (!line || line.dataset.split) return;
    const text = (line.textContent || "").trim();
    if (!text) return;
    line.dataset.split = "1";
    line.setAttribute("aria-label", text);
    line.textContent = "";
    const words = text.split(/\s+/);
    words.forEach((word, wi) => {
      const span = document.createElement("span");
      span.className = "tl-w";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--wi", String(wi));
      span.textContent = word;
      line.appendChild(span);
      if (wi < words.length - 1) line.appendChild(document.createTextNode(" "));
    });

    // Curved golden filament + traveling spark bridging speaker line (right) to painting (left)
    if (idx > 0) {
      const say = fig.querySelector(".tl-say");
      if (say && !say.querySelector(".tl-bridge")) {
        const bridge = document.createElement("span");
        bridge.className = "tl-bridge";
        bridge.setAttribute("aria-hidden", "true");
        bridge.innerHTML = `<svg viewBox="0 0 120 26" preserveAspectRatio="none" focusable="false">
          <path class="tb-line" pathLength="1" d="M118 13 C82 13, 58 3, 2 11"/>
          <path class="tb-spark" pathLength="1" d="M118 13 C82 13, 58 3, 2 11"/>
        </svg>`;
        say.appendChild(bridge);
      }
    }
  });

  // ── 2. Build living atmospheric layers (ALL gated by --df so zero bleed outside #inside) ──
  const atmosphere = document.createElement("div");
  atmosphere.className = "dv-atmosphere";
  atmosphere.setAttribute("aria-hidden", "true");

  const soilEdge = document.createElement("div");
  soilEdge.className = "dv-soil-edge";
  soilEdge.setAttribute("aria-hidden", "true");

  const rays = document.createElement("div");
  rays.className = "dv-rays";
  rays.setAttribute("aria-hidden", "true");
  rays.innerHTML = `<i class="r1"></i><i class="r2"></i><i class="r3"></i>`;

  const rootsSvg = document.createElement("div");
  rootsSvg.className = "dv-roots";
  rootsSvg.setAttribute("aria-hidden", "true");
  rootsSvg.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice" focusable="false">
    <g class="rt-base" fill="none" stroke-linecap="round">
      <path pathLength="1" d="M-20 10 C120 26, 210 105, 250 225 C280 315, 232 395, 205 468"/>
      <path pathLength="1" d="M90 0 C175 68, 225 148, 330 198 C392 228, 435 280, 456 340"/>
      <path pathLength="1" d="M190 120 C162 195, 112 248, 70 342 C48 392, 52 470, 74 548"/>
      <path pathLength="1" d="M250 225 C304 265, 326 322, 310 398"/>
      <path pathLength="1" d="M1460 12 C1310 38, 1218 118, 1178 242 C1148 332, 1194 422, 1236 510"/>
      <path pathLength="1" d="M1355 0 C1265 72, 1205 152, 1104 212 C1048 246, 1002 296, 982 355"/>
      <path pathLength="1" d="M1238 140 C1278 214, 1326 268, 1368 366 C1392 420, 1384 504, 1358 588"/>
      <path pathLength="1" d="M1178 242 C1126 286, 1102 346, 1122 424"/>
      <path pathLength="1" d="M36 900 C92 804, 180 742, 268 712"/>
      <path pathLength="1" d="M1408 900 C1344 798, 1252 736, 1166 704"/>
    </g>
    <g class="rt-vein" fill="none" stroke-linecap="round">
      <path pathLength="1" d="M90 0 C175 68, 225 148, 330 198 C392 228, 435 280, 456 340"/>
      <path pathLength="1" d="M1355 0 C1265 72, 1205 152, 1104 212 C1048 246, 1002 296, 982 355"/>
      <path pathLength="1" d="M-20 10 C120 26, 210 105, 250 225 C280 315, 232 395, 205 468"/>
      <path pathLength="1" d="M1460 12 C1310 38, 1218 118, 1178 242 C1148 332, 1194 422, 1236 510"/>
    </g>
    <g class="rt-pulse" fill="none" stroke-linecap="round">
      <path pathLength="1" d="M90 0 C175 68, 225 148, 330 198 C392 228, 435 280, 456 340"/>
      <path pathLength="1" d="M1355 0 C1265 72, 1205 152, 1104 212 C1048 246, 1002 296, 982 355"/>
    </g>
  </svg>`;

  // Full-viewport subtle storybook paper/film grain tile (generated once offscreen!)
  const grain = document.createElement("div");
  grain.className = "dv-grain";
  grain.setAttribute("aria-hidden", "true");
  try {
    const gc = document.createElement("canvas");
    gc.width = gc.height = 128;
    const gctx = gc.getContext("2d");
    if (gctx) {
      const img = gctx.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 140 + Math.floor(Math.random() * 90);
        img.data[i] = v;
        img.data[i + 1] = Math.round(v * 0.86);
        img.data[i + 2] = Math.round(v * 0.68);
        img.data[i + 3] = Math.floor(Math.random() * 26);
      }
      gctx.putImageData(img, 0, 0);
      grain.style.backgroundImage = `url(${gc.toDataURL("image/png")})`;
    }
  } catch {
    // Silent fallback if canvas is restricted
  }

  const vignette = document.createElement("div");
  vignette.className = "dv-vignette";
  vignette.setAttribute("aria-hidden", "true");

  const canvas = document.createElement("canvas");
  canvas.className = "dv-ambient";
  canvas.setAttribute("aria-hidden", "true");

  const glow = document.createElement("div");
  glow.className = "dv-cursor-light";
  glow.setAttribute("aria-hidden", "true");

  // Subtle ripple ring when painting changes or user peeks a stage/item
  const ripple = document.createElement("div");
  ripple.className = "dv-ripple";
  ripple.setAttribute("aria-hidden", "true");
  spot.appendChild(ripple);

  // Subtle concentric opening ring behind Beat 1 only
  const firstFig = tales[0];
  if (firstFig && !firstFig.querySelector(".tl-open-ring")) {
    const openRing = document.createElement("div");
    openRing.className = "tl-open-ring";
    openRing.setAttribute("aria-hidden", "true");
    firstFig.prepend(openRing);
  }

  const orbit = document.createElement("div");
  orbit.className = "dv-orbit";
  orbit.setAttribute("aria-hidden", "true");
  orbit.innerHTML = `<svg viewBox="0 0 600 600" focusable="false"><circle class="dv-o1" cx="300" cy="300" r="268"/><circle class="dv-o2" cx="300" cy="300" r="236" stroke-dasharray="3 18"/><circle class="dv-o3" cx="300" cy="300" r="292" stroke-dasharray="42 260"/></svg>`;
  spot.appendChild(orbit);

  pin.prepend(glow);
  pin.prepend(canvas);
  pin.prepend(vignette);
  pin.prepend(grain);
  pin.prepend(rootsSvg);
  pin.prepend(rays);
  pin.prepend(soilEdge);
  pin.prepend(atmosphere);

  // Build clickable chapter depth rail (with poetic depth label)
  const rail = document.createElement("nav");
  rail.className = "dv-depth";
  rail.setAttribute("aria-label", "بخش‌های داستان زیر خاک");
  const railFill = document.createElement("span");
  railFill.className = "dv-depth-fill";
  railFill.setAttribute("aria-hidden", "true");
  rail.appendChild(railFill);

  const railTag = document.createElement("span");
  railTag.className = "dv-depth-tag";
  railTag.setAttribute("aria-hidden", "true");
  rail.appendChild(railTag);

  const dots = CHAPTERS.map((ch) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dv-depth-dot";
    btn.setAttribute("aria-label", `رفتن به بخش ${ch.label}`);
    btn.title = ch.label;
    btn.innerHTML = `<i aria-hidden="true"></i><span aria-hidden="true">${ch.label}</span>`;
    btn.addEventListener("click", () => {
      if (reducedMQ.matches) {
        const target = ch.kind === "tale" ? tales[ch.i] : steps[ch.i];
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const top = root.getBoundingClientRect().top + scrollY;
      const span = Math.max(1, root.offsetHeight - innerHeight);
      scrollTo({ top: top + span * ch.frac, behavior: "smooth" });
    });
    rail.appendChild(btn);
    return btn;
  });
  pin.appendChild(rail);

  // Subtle bottom hairline filmstrip scrub bar with 8 chapter notches
  const strip = document.createElement("div");
  strip.className = "dv-filmstrip";
  strip.setAttribute("aria-hidden", "true");
  const stripFill = document.createElement("i");
  stripFill.className = "dv-filmstrip-fill";
  strip.appendChild(stripFill);
  CHAPTERS.forEach((ch) => {
    const tick = document.createElement("span");
    tick.style.insetInlineStart = `${(ch.frac * 100).toFixed(1)}%`;
    strip.appendChild(tick);
  });
  pin.appendChild(strip);

  // Wire skip-story link («گذشتن از داستان بذر») to jump cleanly past #inside into #membership
  const skipLink = document.getElementById("dv-skip");
  if (skipLink) {
    skipLink.addEventListener("click", (e) => {
      const next = document.getElementById("membership");
      if (!next) return;
      e.preventDefault();
      clearPeek();
      const targetY = next.getBoundingClientRect().top + scrollY;
      scrollTo({ top: targetY, behavior: reducedMQ.matches ? "auto" : "smooth" });
      const heading = next.querySelector("h2") || next;
      const hadTab = heading.hasAttribute("tabindex");
      if (!hadTab) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
      if (!hadTab) {
        heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
      }
    });
  }

  // Optional OFF-by-default ambient soundscape toggle (pure Web Audio API)
  const audioBtn = document.createElement("button");
  audioBtn.type = "button";
  audioBtn.className = "dv-audio";
  audioBtn.setAttribute("aria-pressed", "false");
  audioBtn.setAttribute("aria-label", "پخش صدای آرام داستان");
  audioBtn.title = "صدای آرام داستان";
  audioBtn.innerHTML = `<svg class="ico-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg><svg class="ico-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg><span aria-hidden="true">صدا</span>`;
  pin.appendChild(audioBtn);

  // Subtle scroll cue under Beat 1
  const firstMeta = tales[0]?.querySelector(".tl-meta");
  if (firstMeta && !firstMeta.querySelector(".tl-cue")) {
    const cue = document.createElement("span");
    cue.className = "tl-cue";
    cue.setAttribute("aria-hidden", "true");
    cue.innerHTML = `<span>اسکرول کنید</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10M4.5 9.5 8 13l3.5-3.5"/></svg>`;
    firstMeta.appendChild(cue);
  }

  // ── 3. Optional Web Audio Engine (strictly OFF until user clicks) ──
  let audioOn = false;
  let audioCtx = null;
  let masterGain = null;

  function initAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(audioCtx.destination);

    // Gentle warm subterranean drone (two quiet detuned sines through soft low-pass)
    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 280;
    const droneGain = audioCtx.createGain();
    droneGain.gain.value = 0.045;
    lp.connect(droneGain);
    droneGain.connect(masterGain);

    [65.41, 98.0].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.connect(lp);
      osc.start();
    });
    return true;
  }

  function playChime(index) {
    if (!audioOn || !audioCtx || !masterGain || audioCtx.state !== "running") return;
    const freq = CHIME_NOTES[Math.max(0, Math.min(CHIME_NOTES.length - 1, index))];
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.085, now + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 1.75);
  }

  function updateAudioEnvelope(df) {
    if (!audioCtx || !masterGain) return;
    const target = audioOn && df > 0.02 ? Math.max(0.0001, df * 0.9) : 0.0001;
    masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.14);
  }

  audioBtn.addEventListener("click", () => {
    if (reducedMQ.matches) return;
    if (!audioCtx && !initAudio()) return;
    audioOn = !audioOn;
    audioBtn.setAttribute("aria-pressed", String(audioOn));
    audioBtn.classList.toggle("is-on", audioOn);
    if (audioOn) {
      audioCtx.resume?.();
      updateAudioEnvelope(diveFade);
      playChime(activeChapter >= 0 ? activeChapter : 0);
    } else {
      updateAudioEnvelope(0);
    }
  });

  // ── 4. Light ripple trigger for tactile transitions ──
  function triggerRipple() {
    if (reducedMQ.matches) return;
    ripple.classList.remove("ping");
    void ripple.offsetWidth;
    ripple.classList.add("ping");
  }

  // ── 5. Mood, chapter, speaker & growth-stage sync ──
  let activeChapter = -1;
  let mood = "soil";
  let growStage = -1;
  let peekSc = -1;
  let peekTimer = 0;

  function setMood(nextMood) {
    if (mood === nextMood) return;
    mood = nextMood;
    root.dataset.mood = nextMood;
  }

  function setGrowStage(nextStage) {
    if (growStage === nextStage) return;
    growStage = nextStage;
    if (nextStage >= 0) root.dataset.grow = String(nextStage);
    else delete root.dataset.grow;
  }

  function syncGrowStage() {
    if (peekSc >= 5 && peekSc <= 8) {
      setGrowStage(peekSc - 5);
      return;
    }
    if (activeChapter !== 11) {
      setGrowStage(-1);
      return;
    }
    const nowIdx = plantItems.findIndex((el) => el.classList.contains("now"));
    if (nowIdx >= 0) {
      setGrowStage(nowIdx);
      return;
    }
    const scIdx = scenes.findIndex((el, i) => i >= 5 && el.classList.contains("on"));
    setGrowStage(scIdx >= 5 ? scIdx - 5 : 0);
  }

  function syncChapter() {
    const taleIdx = tales.findIndex((el) => el.classList.contains("on"));
    const stepIdx = steps.findIndex((el) => el.classList.contains("on"));
    const idx = taleIdx >= 0 ? taleIdx : stepIdx >= 0 ? 8 + stepIdx : -1;
    if (idx !== activeChapter) {
      const prev = activeChapter;
      activeChapter = idx;
      const ch = CHAPTERS[idx];
      dots.forEach((b, i) => {
        b.classList.toggle("is-now", i === idx);
        b.classList.toggle("is-past", idx >= 0 && i < idx);
        b.setAttribute("aria-current", i === idx ? "step" : "false");
      });

      if (idx >= 0) {
        railTag.textContent = ch.depth;
        railFill.style.setProperty("--dp", (idx / (CHAPTERS.length - 1)).toFixed(3));
        rail.classList.add("on");
        document.documentElement.classList.add("in-dive-rail");
        if (prev >= 0) playChime(idx);
      } else {
        rail.classList.remove("on");
        document.documentElement.classList.remove("in-dive-rail");
      }

      if (idx === 0) {
        root.dataset.beat = "open";
        root.dataset.speaker = "seed";
      } else if (idx > 0 && idx < 8) {
        root.dataset.beat = "dialogue";
        root.dataset.speaker = "seed";
      } else if (idx >= 8) {
        root.dataset.beat = "deck";
        delete root.dataset.speaker;
      } else {
        delete root.dataset.beat;
        delete root.dataset.speaker;
      }

      if (idx === 4) setMood("rain");
      else if (idx === 2 || idx === 3 || idx === 7) setMood("glow");
      else if (idx === 5 || idx === 6 || idx === 11) setMood("dawn");
      else if (idx === 10) setMood("patterns");
      else setMood("soil");

      clearPeek();
    }
    syncGrowStage();
  }

  // ── 6. Interactive hover/click/keyboard peek on Trio rows & Growth stage cards ──
  function applyPeek(scIndex, sourceList, itemIndex) {
    if (reducedMQ.matches || scIndex < 0 || scIndex >= scenes.length) return;
    if (peekSc !== scIndex) {
      triggerRipple();
      playChime(Math.min(7, scIndex));
    }
    peekSc = scIndex;
    spot.dataset.peek = "1";
    scenes.forEach((el, i) => el.classList.toggle("peek", i === scIndex));
    sourceList.forEach((el, i) => el.classList.toggle("peek-item", i === itemIndex));
    syncGrowStage();
  }

  function clearPeek() {
    if (peekSc < 0) return;
    peekSc = -1;
    delete spot.dataset.peek;
    scenes.forEach((el) => el.classList.remove("peek"));
    trioItems.forEach((el) => el.classList.remove("peek-item"));
    plantItems.forEach((el) => el.classList.remove("peek-item"));
    clearTimeout(peekTimer);
    syncGrowStage();
  }

  trioItems.forEach((item, i) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    const show = () => applyPeek(1 + i, trioItems, i);
    item.addEventListener("click", () => {
      show();
      clearTimeout(peekTimer);
      peekTimer = setTimeout(clearPeek, 4000);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show();
      }
    });
    if (finePointer) {
      item.addEventListener("pointerenter", show);
      item.addEventListener("pointerleave", clearPeek);
    }
    item.addEventListener("blur", clearPeek);
  });

  plantItems.forEach((item, i) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    const show = () => applyPeek(5 + i, plantItems, i);
    item.addEventListener("click", () => {
      show();
      clearTimeout(peekTimer);
      peekTimer = setTimeout(clearPeek, 4000);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show();
      }
    });
    if (finePointer) {
      item.addEventListener("pointerenter", show);
      item.addEventListener("pointerleave", clearPeek);
    }
    item.addEventListener("blur", clearPeek);
  });

  // Candlelit specular border/rim glow inside each .dv-card following desktop pointer
  if (finePointer) {
    cards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
          card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
          card.dataset.lit = "1";
        },
        { passive: true },
      );
      card.addEventListener("pointerleave", () => {
        delete card.dataset.lit;
      }, { passive: true });
    });
  }

  const mo = new MutationObserver(syncChapter);
  for (const el of [...tales, ...steps, ...scenes, ...plantItems]) {
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
  }
  syncChapter();

  // ── 7. Pointer lantern spotlight + 2.5D parallax ──
  let gx = 0.5;
  let gy = 0.5;
  let tgx = 0.5;
  let tgy = 0.5;
  let pxc = 0;
  let pyc = 0;
  if (finePointer) {
    root.addEventListener(
      "pointermove",
      (e) => {
        tgx = e.clientX / Math.max(1, innerWidth);
        tgy = e.clientY / Math.max(1, innerHeight);
        glow.classList.add("on");
      },
      { passive: true },
    );
    root.addEventListener(
      "pointerleave",
      () => {
        glow.classList.remove("on");
        tgx = 0.5;
        tgy = 0.5;
      },
      { passive: true },
    );
  }

  // ── 8. Scroll envelope (--df) — GUARANTEES zero color bleed below #inside! ──
  let diveFade = 0;
  let lastDf = -1;
  let lastRp = -1;
  let lastSp = -1;
  let lastBp = -1;

  function updateScrollCinema() {
    const rect = root.getBoundingClientRect();
    const vh = Math.max(1, innerHeight);
    const span = Math.max(1, root.offsetHeight - vh);
    const a = clamp01(-rect.top / span);

    // Smooth entry starting softly as #inside approaches viewport top
    const enter = smoothstep(clamp01((vh * 0.42 - rect.top) / (vh * 0.36)));
    // Smooth exit completing cleanly after Beat 8 (zero color bleed into #membership!)
    const exit = 1 - smoothstep(clamp01((a - 0.945) / 0.055));
    diveFade = Math.round(enter * exit * 1000) / 1000;
    if (rect.bottom <= 0 || rect.top >= vh) diveFade = 0;

    if (diveFade !== lastDf) {
      lastDf = diveFade;
      root.style.setProperty("--df", String(diveFade));
      pin.style.setProperty("--df", String(diveFade));
      const dfOn = diveFade > 0.01;
      root.classList.toggle("df-on", dfOn);
      updateAudioEnvelope(diveFade);
    }

    // Filmstrip progress
    const sp = Math.round(a * 1000) / 1000;
    if (sp !== lastSp) {
      lastSp = sp;
      stripFill.style.setProperty("--sp", String(sp));
    }

    // Organic roots draw-in
    const rp = Math.round(Math.min(1, Math.max(0.16, a * 1.6)) * 1000) / 1000;
    if (rp !== lastRp) {
      lastRp = rp;
      pin.style.setProperty("--rp", String(rp));
    }

    // Continuous Ken Burns micro push-in within current beat (--bp: 0 -> 1)
    const ch = CHAPTERS[activeChapter];
    if (ch) {
      const bp = Math.round(clamp01((a - ch.b0) / Math.max(0.001, ch.b1 - ch.b0)) * 1000) / 1000;
      if (bp !== lastBp) {
        lastBp = bp;
        pin.style.setProperty("--bp", String(bp));
      }
    }
  }

  // ── 9. Dual-depth fireflies, scroll-velocity streaks & live pattern constellation canvas ──
  const ctx = canvas.getContext("2d");
  const MOTE_COUNT = innerWidth < 700 ? 32 : 58;
  const motes = Array.from({ length: MOTE_COUNT }, (_, idx) => ({
    x: Math.random(),
    y: Math.random(),
    depth: idx % 3 === 0 ? 1 : 0.55, // near vs far parallax layer
    r: idx % 3 === 0 ? 1.5 + Math.random() * 2.2 : 0.9 + Math.random() * 1.5,
    vy: 0.007 + Math.random() * 0.02,
    vx: (Math.random() - 0.5) * 0.009,
    phase: Math.random() * Math.PI * 2,
    speed: 0.4 + Math.random() * 0.9,
    seed: idx % 4 === 0,
  }));

  let w = 0;
  let h = 0;
  let dpr = 1;
  let visible = false;
  let raf = 0;
  let lastT = 0;
  let lastY = scrollY;
  let scrollVel = 0;

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateScrollCinema();
  }
  resize();
  addEventListener("resize", resize, { passive: true });

  addEventListener(
    "scroll",
    () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      scrollVel = Math.max(-44, Math.min(44, dy));
      if (Math.abs(dy) > 6 && peekSc >= 0) clearPeek();
      if (!reducedMQ.matches) updateScrollCinema();
    },
    { passive: true },
  );

  function draw(now) {
    raf = 0;
    if (!visible || reducedMQ.matches || !ctx) return;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;

    if (finePointer) {
      const k = Math.min(1, dt * 4.8);
      gx += (tgx - gx) * k;
      gy += (tgy - gy) * k;
      glow.style.transform = `translate3d(${(gx * w).toFixed(1)}px, ${(gy * h).toFixed(1)}px, 0)`;

      const npx = (gx - 0.5) * 2;
      const npy = (gy - 0.5) * 2;
      if (Math.abs(npx - pxc) > 0.002 || Math.abs(npy - pyc) > 0.002) {
        pxc = npx;
        pyc = npy;
        pin.style.setProperty("--px", npx.toFixed(3));
        pin.style.setProperty("--py", npy.toFixed(3));
      }
    }

    const velBoost = scrollVel * 0.0024;
    const streak = Math.min(18, Math.abs(scrollVel) * 0.42);
    scrollVel *= Math.pow(0.06, dt);

    ctx.clearRect(0, 0, w, h);
    if (diveFade > 0.01) {
      const dawn = mood === "dawn";
      const blossom = dawn && growStage >= 3;
      const stem = dawn && growStage === 2;
      const patterns = mood === "patterns";
      const companion = activeChapter === 2 || activeChapter === 7;
      const warm = mood === "glow";
      const worm = root.dataset.speaker === "worm";
      const time = now * 0.001;

      // Update positions first so constellation lines know exact coordinates
      const pts = [];
      for (const m of motes) {
        const sway = Math.sin(time * m.speed + m.phase) * 0.012;
        m.y -= (m.vy * m.depth * (blossom ? 1.7 : stem ? 1.5 : warm ? 1.15 : 0.78) + velBoost * m.depth) * dt;
        m.x += (m.vx + sway) * dt;
        if (m.y < -0.04) { m.y = 1.04; m.x = Math.random(); }
        if (m.y > 1.04) { m.y = -0.04; m.x = Math.random(); }
        if (m.x < -0.03) m.x = 1.03;
        if (m.x > 1.03) m.x = -0.03;

        const px = m.x * w + pxc * -14 * m.depth;
        const py = m.y * h + pyc * -10 * m.depth;
        pts.push({ m, px, py });
      }

      // Gossamer golden constellation threads weaving in real time on "الگوها" & "همراهی"
      if (patterns || companion) {
        const maxDist = innerWidth < 700 ? 92 : 128;
        ctx.lineWidth = 0.85;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i];
          if (!a.m.seed && a.m.depth < 0.8) continue;
          for (let j = i + 1; j < pts.length; j++) {
            const b = pts[j];
            if (!b.m.seed && b.m.depth < 0.8) continue;
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const d = Math.hypot(dx, dy);
            if (d < maxDist) {
              const la = (1 - d / maxDist) * (patterns ? 0.24 : 0.14);
              ctx.strokeStyle = `rgba(244, 206, 134, ${la.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.stroke();
            }
          }
        }
      }

      // Render glowing dual-depth particles (with soft velocity streak when scrolling!)
      for (const { m, px, py } of pts) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * (m.speed * 1.4) + m.phase * 2));
        const alpha = twinkle * (blossom ? 0.72 : patterns ? 0.68 : warm ? 0.58 : 0.44) * m.depth;
        const radius = m.r * (blossom ? 1.25 : 1);

        if (streak > 1.8 && m.depth > 0.8) {
          ctx.strokeStyle = `rgba(255, 222, 160, ${(alpha * 0.48).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, radius * 0.65);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + (scrollVel >= 0 ? streak : -streak));
          ctx.stroke();
        }

        const g = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.9);
        if ((blossom || stem) && m.seed) {
          g.addColorStop(0, `rgba(198, 232, 184, ${alpha})`);
          g.addColorStop(0.45, `rgba(244, 210, 140, ${alpha * 0.42})`);
          g.addColorStop(1, "rgba(244, 210, 140, 0)");
        } else if (worm && m.seed) {
          g.addColorStop(0, `rgba(248, 200, 178, ${alpha})`);
          g.addColorStop(0.45, `rgba(223, 149, 134, ${alpha * 0.42})`);
          g.addColorStop(1, "rgba(223, 149, 134, 0)");
        } else {
          g.addColorStop(0, `rgba(255, 228, 172, ${alpha})`);
          g.addColorStop(0.4, `rgba(239, 189, 108, ${alpha * 0.42})`);
          g.addColorStop(1, "rgba(239, 189, 108, 0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, radius * 3.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (visible && !raf && !reducedMQ.matches) {
      lastT = 0;
      updateScrollCinema();
      raf = requestAnimationFrame(draw);
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) start();
      else {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        updateScrollCinema();
      }
    },
    { rootMargin: "140px 0px" },
  );
  io.observe(root);

  reducedMQ.addEventListener?.("change", () => {
    if (reducedMQ.matches) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      ctx?.clearRect(0, 0, w, h);
      clearPeek();
      audioOn = false;
      audioBtn.setAttribute("aria-pressed", "false");
      audioBtn.classList.remove("is-on");
      updateAudioEnvelope(0);
      document.documentElement.classList.remove("in-dive-rail");
    } else start();
  });

  if (taleWrap) taleWrap.dataset.cinema = "17";
})();
