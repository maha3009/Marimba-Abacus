/* ==========================================================================
   Marimba Abacus — 2D Musical Wood & Brass Puzzle Game
   Pure HTML5 + CSS3 + Vanilla JavaScript (zero external dependencies)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "marimba_abacus_progress_v1";

  // C Major Pentatonic frequencies for vertical marimba bars (left = low, right = high)
  const PENTATONIC = {
    3: [
      { note: "C4", freq: 261.63 },
      { note: "E4", freq: 329.63 },
      { note: "G4", freq: 392.00 },
    ],
    4: [
      { note: "C4", freq: 261.63 },
      { note: "D4", freq: 293.66 },
      { note: "E4", freq: 329.63 },
      { note: "G4", freq: 392.00 },
    ],
    5: [
      { note: "C4", freq: 261.63 },
      { note: "D4", freq: 293.66 },
      { note: "E4", freq: 329.63 },
      { note: "G4", freq: 392.00 },
      { note: "A4", freq: 440.00 },
    ],
  };

  /* ------------------------------------------------------------------------
     Handcrafted Levels (12 progressively richer puzzles)
     rowTargets and colTargets are derived from `values` and `solution`
     so every handcrafted level is mathematically guaranteed solvable.
     ------------------------------------------------------------------------ */
  const RAW_LEVELS = [
    {
      title: "The First Rhythm",
      tip: "Simple 2×4 warm-up! Slide beads up so every row & column hits its target.",
      values: [
        [1, 2, 1, 2],
        [2, 1, 2, 1],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 1],
        [0, 1, 1, 0],
      ],
    },
    {
      title: "The Beat Challenge",
      tip: "Beat the 90s timer! Keep at least 6 spare beads resting (max 6 active).",
      timeLimit: 90,
      maxActiveBeads: 6,
      values: [
        [2, 1, 3, 2],
        [1, 3, 2, 1],
        [3, 2, 1, 3],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [1, 0, 0, 1],
      ],
    },
    {
      title: "Moving Rhythms",
      tip: "Watch the 2 moving acoustic dampeners! Tune all 4×5 targets before 1:45 runs out.",
      timeLimit: 105,
      dampeners: [
        { axis: "row", index: 1, start: 0, dir: 1, intervalMs: 2200 },
        { axis: "row", index: 3, start: 4, dir: -1, intervalMs: 2500 },
      ],
      values: [
        [2, 1, 3, 2, 1],
        [1, 3, 2, 1, 3],
        [3, 2, 1, 3, 2],
        [2, 1, 3, 1, 2],
      ],
      initial: [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0, 1],
        [0, 1, 1, 0, 1],
        [1, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
      ],
    },
    {
      title: "The Unstable Floor",
      tip: "Cracked tiles crumble 2s after stepping on them! Work around the moving dampeners.",
      crumbleDelayMs: 2000,
      unstableTiles: [
        [0, 1], [0, 3],
        [1, 0], [1, 2], [1, 4],
        [2, 1], [2, 3],
        [3, 0], [3, 2], [3, 4],
      ],
      dampeners: [
        { axis: "col", index: 1, start: 0, dir: 1, intervalMs: 2400 },
        { axis: "row", index: 2, start: 4, dir: -1, intervalMs: 2100 },
      ],
      values: [
        [1, 3, 2, 1, 2],
        [2, 1, 3, 2, 1],
        [3, 2, 1, 3, 2],
        [1, 2, 2, 1, 3],
      ],
      initial: [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [1, 1, 0, 1, 0],
        [0, 1, 1, 0, 1],
        [1, 0, 1, 1, 0],
        [0, 1, 0, 1, 1],
      ],
    },
    {
      title: "First Resonance",
      tip: "Slide beads up to the brass beam so each row & column hits its target.",
      values: [
        [1, 2, 1],
        [2, 1, 2],
        [1, 2, 2],
      ],
      initial: [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      solution: [
        [1, 1, 0],
        [0, 1, 1],
        [1, 0, 1],
      ],
    },
    {
      title: "Warm Rosewood",
      tip: "Every active bead adds to both its row medallion and column resonator.",
      values: [
        [2, 1, 3],
        [1, 3, 2],
        [3, 2, 1],
      ],
      initial: [
        [0, 1, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      solution: [
        [1, 0, 1],
        [1, 1, 0],
        [0, 1, 1],
      ],
    },
    {
      title: "Pentatonic Step",
      tip: "Try clicking a column resonator at the bottom to hear its tuned bar!",
      values: [
        [1, 2, 3, 1],
        [2, 3, 1, 2],
        [3, 1, 2, 2],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 1, 0, 1],
        [0, 1, 1, 0],
        [1, 0, 1, 1],
      ],
    },
    {
      title: "Four-Bar Cadence",
      tip: "Start with rows or columns that have only one way to reach their sum.",
      values: [
        [2, 1, 3, 2],
        [1, 4, 1, 2],
        [3, 2, 2, 1],
        [2, 1, 2, 3],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [1, 1, 0, 1],
        [0, 0, 1, 1],
      ],
    },
    {
      title: "Brass Heaven Bead",
      tip: "Gold 5-beads carry extra weight and chime with a richer brass overtone.",
      values: [
        [5, 2, 1, 2],
        [1, 3, 2, 2],
        [2, 1, 5, 1],
        [2, 2, 1, 3],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0],
        [1, 1, 0, 1],
        [0, 1, 1, 0],
        [0, 1, 1, 1],
      ],
    },
    {
      title: "Anchored Notes",
      tip: "Pinned beads are locked in place — build the rest of the harmony around them.",
      values: [
        [2, 3, 1, 4],
        [3, 1, 2, 2],
        [1, 4, 3, 1],
        [2, 2, 1, 3],
      ],
      initial: [
        [0, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [0, 1, 0, 1],
        [1, 0, 1, 1],
        [1, 1, 1, 0],
        [1, 0, 0, 1],
      ],
      pinned: [
        [0, 1],
        [2, 2],
      ],
    },
    {
      title: "Sympathetic Strings",
      tip: "Gold-linked pairs move together — slide one bead and its twin follows!",
      values: [
        [2, 1, 3, 2],
        [1, 3, 2, 1],
        [3, 2, 1, 3],
        [2, 1, 2, 2],
      ],
      initial: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0],
        [0, 1, 1, 1],
        [1, 1, 0, 0],
        [1, 0, 0, 1],
      ],
      twins: [
        [[0, 0], [3, 3]],
      ],
    },
    {
      title: "Golden Bridge",
      tip: "Watch both ends of a linked string before making your move.",
      values: [
        [5, 1, 2, 3],
        [2, 3, 5, 1],
        [1, 2, 1, 4],
        [3, 2, 3, 1],
      ],
      initial: [
        [0, 0, 0, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 0, 1],
        [0, 1, 1, 0],
        [1, 1, 0, 1],
        [1, 0, 1, 0],
      ],
      pinned: [
        [0, 3],
      ],
      twins: [
        [[1, 2], [2, 3]],
        [[1, 1], [3, 0]],
      ],
    },
    {
      title: "Five-Bar Ensemble",
      tip: "Five tuned bars enter the stage — C4 through A4 pentatonic harmony!",
      values: [
        [2, 1, 3, 2, 1],
        [1, 3, 2, 1, 3],
        [3, 2, 1, 3, 2],
        [2, 1, 2, 2, 1],
      ],
      initial: [
        [0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0, 1],
        [0, 1, 1, 0, 1],
        [1, 1, 0, 1, 0],
        [0, 0, 1, 1, 1],
      ],
      pinned: [
        [1, 1],
      ],
    },
    {
      title: "Resonator Choir",
      tip: "A full 5×5 abacus! Check the largest sums first to anchor your plan.",
      values: [
        [5, 2, 1, 3, 1],
        [1, 4, 2, 2, 3],
        [2, 1, 5, 1, 2],
        [3, 2, 1, 4, 1],
        [1, 3, 2, 1, 3],
      ],
      initial: [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 0, 1],
        [0, 1, 0, 1, 1],
        [1, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [1, 1, 0, 1, 1],
      ],
      pinned: [
        [2, 2],
        [3, 3],
      ],
    },
    {
      title: "Twin Octaves",
      tip: "Two harmonic strings cross the frame — solve the unlinked beads to guide you.",
      values: [
        [2, 5, 1, 3, 2],
        [3, 1, 4, 1, 2],
        [1, 2, 2, 5, 1],
        [4, 1, 3, 2, 2],
        [2, 3, 1, 1, 4],
      ],
      initial: [
        [0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [0, 1, 0, 1, 0],
        [1, 0, 1, 0, 1],
        [1, 0, 0, 1, 1],
        [0, 1, 1, 0, 1],
        [1, 1, 0, 0, 1],
      ],
      pinned: [
        [0, 1],
      ],
      twins: [
        [[1, 0], [4, 4]],
        [[2, 3], [3, 2]],
      ],
    },
    {
      title: "Grand Marimba",
      tip: "Master puzzle: brass 5s, pinned anchors, and sympathetic strings in concert.",
      values: [
        [3, 2, 5, 1, 4],
        [1, 5, 2, 3, 1],
        [4, 1, 3, 5, 2],
        [2, 3, 1, 2, 5],
        [5, 2, 4, 1, 3],
      ],
      initial: [
        [0, 0, 1, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 1],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      solution: [
        [1, 0, 1, 1, 0],
        [0, 1, 0, 1, 1],
        [0, 1, 1, 1, 1],
        [1, 0, 1, 0, 1],
        [1, 1, 0, 1, 0],
      ],
      pinned: [
        [0, 2],
        [2, 4],
      ],
      twins: [
        [[1, 1], [3, 4]],
        [[0, 0], [4, 1]],
        [[2, 2], [4, 3]],
      ],
    },
  ];

  // Hydrate computed row/col targets & par moves for every handcrafted level
  function hydrateLevel(raw, index) {
    const rows = raw.values.length;
    const cols = raw.values[0].length;
    const rowTargets = new Array(rows).fill(0);
    const colTargets = new Array(cols).fill(0);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (raw.solution[r][c]) {
          rowTargets[r] += raw.values[r][c];
          colTargets[c] += raw.values[r][c];
        }
      }
    }

    const twinMap = new Map();
    const twins = raw.twins || [];
    for (const [a, b] of twins) {
      twinMap.set(`${a[0]},${a[1]}`, b);
      twinMap.set(`${b[0]},${b[1]}`, a);
    }

    const pinnedSet = new Set((raw.pinned || []).map(([r, c]) => `${r},${c}`));

    // Exact minimum moves to reach `solution` from `initial` (counting each twin toggle once)
    let par = 0;
    const seenTwin = new Set();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (raw.initial[r][c] !== raw.solution[r][c]) {
          const key = `${r},${c}`;
          const partner = twinMap.get(key);
          if (partner) {
            const pKey = `${partner[0]},${partner[1]}`;
            const pairId = key < pKey ? `${key}|${pKey}` : `${pKey}|${key}`;
            if (!seenTwin.has(pairId)) {
              seenTwin.add(pairId);
              par++;
            }
          } else {
            par++;
          }
        }
      }
    }

    return {
      index,
      title: raw.title,
      tip: raw.tip,
      rows,
      cols,
      values: raw.values,
      initial: raw.initial,
      solution: raw.solution,
      rowTargets,
      colTargets,
      pinned: raw.pinned || [],
      pinnedSet,
      twins,
      twinMap,
      par: Math.max(1, par),
      timeLimit: raw.timeLimit || 0,
      maxActiveBeads: typeof raw.maxActiveBeads === "number" ? raw.maxActiveBeads : null,
      dampeners: raw.dampeners || [],
      crumbleDelayMs: raw.crumbleDelayMs || 0,
      unstableTiles: raw.unstableTiles || [],
      unstableSet: new Set((raw.unstableTiles || []).map(([r, c]) => `${r},${c}`)),
      isEndless: Boolean(raw.isEndless),
    };
  }

  const LEVELS = RAW_LEVELS.map((lvl, idx) => hydrateLevel(lvl, idx));

  /* ------------------------------------------------------------------------
     Procedural Endless Level Generator (Guaranteed Solvable)
     ------------------------------------------------------------------------ */
  function generateEndlessLevel(difficulty = "medium") {
    const cfg = {
      easy: { rows: 3, cols: 3, pool: [1, 1, 2, 2, 3], pins: 0, twins: 0, label: "Endless 3×3" },
      medium: { rows: 4, cols: 4, pool: [1, 1, 2, 2, 3, 3, 4, 5], pins: 1, twins: 1, label: "Endless 4×4" },
      hard: { rows: 5, cols: 5, pool: [1, 2, 2, 3, 3, 4, 4, 5], pins: 2, twins: 2, label: "Endless 5×5" },
    }[difficulty] || { rows: 4, cols: 4, pool: [1, 2, 3], pins: 1, twins: 1, label: "Endless 4×4" };

    const { rows, cols, pool } = cfg;
    const values = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => pool[Math.floor(Math.random() * pool.length)])
    );

    const solution = Array.from({ length: rows }, () => new Array(cols).fill(0));
    // Ensure every row and column has at least 1 active bead and isn't completely full
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        solution[r][c] = Math.random() < 0.54 ? 1 : 0;
      }
    }
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (let r = 0; r < rows; r++) {
        const sum = solution[r].reduce((a, b) => a + b, 0);
        if (sum === 0) {
          solution[r][Math.floor(Math.random() * cols)] = 1;
          changed = true;
        } else if (sum === cols) {
          solution[r][Math.floor(Math.random() * cols)] = 0;
          changed = true;
        }
      }
      for (let c = 0; c < cols; c++) {
        let sum = 0;
        for (let r = 0; r < rows; r++) sum += solution[r][c];
        if (sum === 0) {
          solution[Math.floor(Math.random() * rows)][c] = 1;
          changed = true;
        } else if (sum === rows) {
          solution[Math.floor(Math.random() * rows)][c] = 0;
          changed = true;
        }
      }
      if (!changed) break;
    }

    const initial = Array.from({ length: rows }, () => new Array(cols).fill(0));
    const allCoords = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) allCoords.push([r, c]);
    }
    shuffle(allCoords);

    const used = new Set();
    const pinned = [];
    for (let i = 0; i < allCoords.length && pinned.length < cfg.pins; i++) {
      const [r, c] = allCoords[i];
      if (solution[r][c] === 1) {
        pinned.push([r, c]);
        initial[r][c] = 1;
        used.add(`${r},${c}`);
      }
    }

    const twins = [];
    const candidates = allCoords.filter(([r, c]) => !used.has(`${r},${c}`));
    for (let t = 0; t < cfg.twins; t++) {
      // Find two distinct cells with the SAME solution value so initial=[0,0] stays solvable
      let found = null;
      for (let i = 0; i < candidates.length && !found; i++) {
        const a = candidates[i];
        const ka = `${a[0]},${a[1]}`;
        if (used.has(ka)) continue;
        for (let j = i + 1; j < candidates.length; j++) {
          const b = candidates[j];
          const kb = `${b[0]},${b[1]}`;
          if (used.has(kb)) continue;
          if (solution[a[0]][a[1]] === solution[b[0]][b[1]] && a[0] !== b[0]) {
            found = [a, b];
            used.add(ka);
            used.add(kb);
            break;
          }
        }
      }
      if (found) twins.push(found);
    }

    return hydrateLevel(
      {
        title: cfg.label,
        tip: "Freshly tuned procedural puzzle — every row and column has a solution!",
        values,
        initial,
        solution,
        pinned,
        twins,
        isEndless: true,
      },
      -1
    );
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ------------------------------------------------------------------------
     Synthesized Web Audio API Marimba Engine
     ------------------------------------------------------------------------ */
  class MarimbaAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.master = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playBar(freq, options = {}) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const {
        velocity = 0.42,
        duration = 0.65,
        isBrass = false,
        isRest = false,
        octaveShift = 0,
      } = options;

      const now = ctx.currentTime;
      const f = freq * Math.pow(2, octaveShift);

      // Fundamental sine (warm rosewood body)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(f, now);

      const peak = isRest ? velocity * 0.42 : velocity;
      const decay = isRest ? duration * 0.42 : duration;

      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.linearRampToValueAtTime(peak, now + 0.006);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc1.connect(gain1);
      gain1.connect(this.master);

      // Characteristic marimba overtone (~4x fundamental, slightly bright for brass 5-beads)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = isBrass ? "triangle" : "sine";
      osc2.frequency.setValueAtTime(f * (isBrass ? 3.0 : 4.0), now);

      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.linearRampToValueAtTime(peak * (isBrass ? 0.34 : 0.2), now + 0.004);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.38);

      osc2.connect(gain2);
      gain2.connect(this.master);

      // Subtle mallet wood click transient
      const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.028), ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.18));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = Math.min(2600, f * 3.2);
      filter.Q.value = 2.4;
      const nGain = ctx.createGain();
      nGain.gain.value = isRest ? 0.08 : 0.18;

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.master);

      osc1.start(now);
      osc2.start(now);
      noise.start(now);
      osc1.stop(now + decay + 0.05);
      osc2.stop(now + decay + 0.05);
    }

    playWoodClack() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playMatchChime(index = 0) {
      if (this.muted) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const base = notes[index % notes.length];
      setTimeout(() => {
        this.playBar(base, { velocity: 0.22, duration: 0.52, isBrass: true });
      }, 65);
    }

    playWinFanfare() {
      if (this.muted) return;
      const seq = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      seq.forEach((freq, i) => {
        setTimeout(() => {
          this.playBar(freq, { velocity: 0.34, duration: 1.05, isBrass: i >= 4 });
        }, i * 95);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Full-Screen HTML5 2D Stage Canvas (Context, Drawing & Animation Loop)
     Renders live acoustic soundwaves, drifting spotlight motes, pentatonic
     resonance arcs, and expanding shockwaves synced to player actions.
     ------------------------------------------------------------------------ */
  class StageCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.time = 0;
      this.lastTimestamp = 0;
      this.rafId = null;
      this.reducedMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Dynamic acoustic energy driven by marimba strikes & matches
      this.waveEnergy = 0;
      this.barLevels = [0, 0, 0, 0, 0];
      this.shockwaves = [];
      this.motes = [];

      this.resize();
      this.initMotes(42);
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initMotes(count) {
      this.motes = Array.from({ length: count }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 14,
        radius: 1.2 + Math.random() * 2.4,
        alpha: 0.16 + Math.random() * 0.38,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.1 + Math.random() * 1.8,
        hue: Math.random() > 0.35 ? "250, 218, 132" : "245, 160, 88",
      }));
    }

    pulseBar(colIndex, intensity = 0.8, isBrass = false) {
      const idx = Math.max(0, Math.min(this.barLevels.length - 1, colIndex));
      this.barLevels[idx] = Math.min(1.2, Math.max(this.barLevels[idx], intensity));
      this.waveEnergy = Math.min(1.4, this.waveEnergy + intensity * 0.42);
      if (isBrass) {
        this.spawnShockwave(this.width * 0.5, this.height * 0.52, "255, 226, 128", 380);
      }
    }

    pulseMatch(isVictory = false) {
      this.waveEnergy = Math.min(1.8, this.waveEnergy + (isVictory ? 1.2 : 0.65));
      const color = isVictory ? "255, 228, 132" : "78, 227, 166";
      const maxR = isVictory ? Math.max(this.width, this.height) * 0.58 : 420;
      this.spawnShockwave(this.width * 0.5, this.height * 0.52, color, maxR);
      if (isVictory) {
        this.barLevels = [1.15, 1.15, 1.15, 1.15, 1.15];
        setTimeout(() => this.spawnShockwave(this.width * 0.5, this.height * 0.52, "78, 227, 166", maxR * 0.88), 180);
      }
    }

    spawnShockwave(x, y, color, maxRadius) {
      this.shockwaves.push({
        x,
        y,
        r: 40,
        maxR: maxRadius,
        alpha: 0.45,
        color,
      });
    }

    start() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      const loop = (timestamp) => {
        const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
        this.lastTimestamp = timestamp;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    update(dt) {
      const motionScale = this.reducedMotion ? 0.2 : 1;
      this.time += dt * motionScale;

      // Smoothly decay acoustic wave energy & per-bar resonance meters
      this.waveEnergy = Math.max(0, this.waveEnergy - dt * 1.15);
      for (let i = 0; i < this.barLevels.length; i++) {
        this.barLevels[i] = Math.max(0, this.barLevels[i] - dt * 1.45);
      }

      // Drift stage dust motes upward through the spotlight beams
      for (const m of this.motes) {
        m.x += m.vx * dt * motionScale;
        m.y += m.vy * dt * motionScale;
        m.twinklePhase += m.twinkleSpeed * dt;

        if (m.y < -12) {
          m.y = this.height + 12;
          m.x = Math.random() * this.width;
        }
        if (m.x < -12) m.x = this.width + 12;
        if (m.x > this.width + 12) m.x = -12;
      }

      // Expand and fade acoustic shockwave rings
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 3.8);
        sw.alpha -= dt * 0.62;
        if (sw.alpha <= 0.01) {
          this.shockwaves.splice(i, 1);
        }
      }
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      this.drawAcousticWaves(ctx, w, h);
      this.drawResonanceMeters(ctx, w, h);
      this.drawShockwaves(ctx);
      this.drawSpotlightMotes(ctx);
    }

    drawAcousticWaves(ctx, w, h) {
      const baseY = h * 0.54;
      const ribbons = [
        { amp: 14, freq: 0.0055, speed: 1.15, phase: 0, width: 2.0, color: "250, 218, 132", alpha: 0.16 },
        { amp: 20, freq: 0.0042, speed: -0.82, phase: 1.7, width: 1.6, color: "235, 146, 72", alpha: 0.13 },
        { amp: 10, freq: 0.0078, speed: 1.65, phase: 3.1, width: 1.2, color: "78, 227, 166", alpha: 0.08 },
      ];

      ctx.save();
      for (const rb of ribbons) {
        const dynamicAmp = rb.amp * (1 + this.waveEnergy * 1.9);
        ctx.beginPath();
        const step = 12;
        for (let x = 0; x <= w + step; x += step) {
          // Envelope tapers smoothly at screen edges for a clean amphitheater silhouette
          const nx = x / w;
          const env = Math.sin(Math.PI * Math.max(0, Math.min(1, nx)));
          const y =
            baseY +
            Math.sin(x * rb.freq + this.time * rb.speed + rb.phase) * dynamicAmp * env +
            Math.cos(x * rb.freq * 2.1 - this.time * rb.speed * 0.7) * (dynamicAmp * 0.28) * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${rb.color}, ${(rb.alpha + this.waveEnergy * 0.12).toFixed(3)})`;
        ctx.lineWidth = rb.width;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawResonanceMeters(ctx, w, h) {
      // Subtle pentatonic harmonic bars glowing softly along the lower stage apron
      const count = this.barLevels.length;
      const groupW = Math.min(540, w * 0.62);
      const barW = groupW / count - 18;
      const startX = (w - groupW) / 2 + 9;
      const baseY = h - 18;
      const palette = [
        "184, 68, 42",
        "212, 102, 42",
        "230, 146, 52",
        "242, 184, 72",
        "250, 224, 138",
      ];

      ctx.save();
      for (let i = 0; i < count; i++) {
        const level = this.barLevels[i];
        const idle = 0.08 + 0.04 * Math.sin(this.time * 1.4 + i * 0.8);
        const barH = 12 + (level + idle) * 58;
        const x = startX + i * (barW + 18);
        const y = baseY - barH;

        const grad = ctx.createLinearGradient(0, y, 0, baseY);
        grad.addColorStop(0, `rgba(${palette[i]}, ${(0.18 + level * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${palette[i]}, 0.02)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, Math.max(8, barW), barH, [6, 6, 0, 0]);
        ctx.fill();
      }
      ctx.restore();
    }

    drawShockwaves(ctx) {
      ctx.save();
      for (const sw of this.shockwaves) {
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sw.color}, ${Math.max(0, sw.alpha).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawSpotlightMotes(ctx) {
      ctx.save();
      for (const m of this.motes) {
        const twinkle = 0.65 + 0.35 * Math.sin(m.twinklePhase);
        const a = m.alpha * twinkle * (1 + this.waveEnergy * 0.3);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.hue}, ${Math.min(0.85, a).toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     HTML5 2D Abacus Board Canvas
     Draws the continuous handcrafted wooden abacus structure:
     - Vertical brass column rods spanning top-to-bottom with end caps & pitch tags
     - Horizontal wooden/brass row crossbars spanning left-to-right with Roman labels
     - Carved brass intersection sockets & live strike/match glow pulses
     ------------------------------------------------------------------------ */
  class AbacusBoardCanvas {
    constructor(canvas, viewport) {
      this.canvas = canvas;
      this.viewport = viewport;
      this.ctx = canvas.getContext("2d");
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = 1;
      this.height = 1;

      this.rows = 0;
      this.cols = 0;
      this.colCenters = [];
      this.rowCenters = [];
      this.colNotes = [];
      this.topY = 0;
      this.bottomY = 0;
      this.leftX = 0;
      this.rightX = 0;

      this.rowGlow = [];
      this.colGlow = [];
      this.rowMatched = [];
      this.colMatched = [];
      this.rafId = null;
      this.lastTime = 0;
    }

    syncLayout(geometry) {
      const rect = this.viewport.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.rows = geometry.rows;
      this.cols = geometry.cols;
      this.colCenters = geometry.colCenters;
      this.rowCenters = geometry.rowCenters;
      this.colNotes = geometry.colNotes;
      this.topY = geometry.topY;
      this.bottomY = geometry.bottomY;
      this.leftX = geometry.leftX;
      this.rightX = geometry.rightX;

      if (this.rowGlow.length !== this.rows) {
        this.rowGlow = new Array(this.rows).fill(0);
        this.rowMatched = new Array(this.rows).fill(false);
      }
      if (this.colGlow.length !== this.cols) {
        this.colGlow = new Array(this.cols).fill(0);
        this.colMatched = new Array(this.cols).fill(false);
      }

      this.draw();
    }

    setMatches(rowMatched, colMatched) {
      this.rowMatched = [...rowMatched];
      this.colMatched = [...colMatched];
      this.draw();
    }

    pulse(row, col, intensity = 1) {
      if (row >= 0 && row < this.rowGlow.length) {
        this.rowGlow[row] = Math.max(this.rowGlow[row], intensity);
      }
      if (col >= 0 && col < this.colGlow.length) {
        this.colGlow[col] = Math.max(this.colGlow[col], intensity);
      }
      this.ensureLoop();
    }

    ensureLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        let active = false;
        for (let r = 0; r < this.rowGlow.length; r++) {
          if (this.rowGlow[r] > 0) {
            this.rowGlow[r] = Math.max(0, this.rowGlow[r] - dt * 1.9);
            if (this.rowGlow[r] > 0.01) active = true;
          }
        }
        for (let c = 0; c < this.colGlow.length; c++) {
          if (this.colGlow[c] > 0) {
            this.colGlow[c] = Math.max(0, this.colGlow[c] - dt * 1.9);
            if (this.colGlow[c] > 0.01) active = true;
          }
        }
        this.draw();
        if (active) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      if (!this.rows || !this.cols) return;

      // Subtle decorative wooden soundhole rings centered behind the grid
      const cx = (this.leftX + this.rightX) / 2;
      const cy = (this.topY + this.bottomY) / 2;
      ctx.save();
      ctx.strokeStyle = "rgba(250, 218, 138, 0.06)";
      ctx.lineWidth = 1.5;
      for (const radius of [70, 128, 186]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const roman = ["I", "II", "III", "IV", "V", "VI"];

      // 1. Continuous Horizontal Wooden Row Dividers / Brass Crossbars
      for (let r = 0; r < this.rows; r++) {
        const y = this.rowCenters[r];
        const glow = this.rowGlow[r] || 0;
        const matched = Boolean(this.rowMatched[r]);

        ctx.save();
        // Soft shadow underneath crossbar
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(this.leftX, y + 3, this.rightX - this.leftX, 6);

        // Luminous resonance halo on strike or when row hits its target sum
        if (glow > 0.02 || matched) {
          ctx.strokeStyle = matched
            ? `rgba(78, 227, 166, ${(0.32 + glow * 0.42).toFixed(3)})`
            : `rgba(250, 216, 118, ${(glow * 0.48).toFixed(3)})`;
          ctx.lineWidth = 12;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(this.leftX + 4, y);
          ctx.lineTo(this.rightX - 4, y);
          ctx.stroke();
        }

        // Main continuous walnut-and-brass row rail
        const rowGrad = ctx.createLinearGradient(0, y - 4, 0, y + 4);
        if (matched) {
          rowGrad.addColorStop(0, "#b4fce0");
          rowGrad.addColorStop(0.5, "#3bb885");
          rowGrad.addColorStop(1, "#164232");
        } else {
          rowGrad.addColorStop(0, "#a86c3b");
          rowGrad.addColorStop(0.42, "#592b1a");
          rowGrad.addColorStop(1, "#2a120b");
        }
        ctx.fillStyle = rowGrad;
        ctx.beginPath();
        ctx.roundRect(this.leftX, y - 4, this.rightX - this.leftX, 8, 4);
        ctx.fill();

        // Thin burnished brass center inlay along the crossbar
        ctx.fillStyle = matched
          ? "rgba(216, 255, 238, 0.72)"
          : `rgba(250, 222, 140, ${(0.36 + glow * 0.5).toFixed(3)})`;
        ctx.fillRect(this.leftX + 6, y - 1, this.rightX - this.leftX - 12, 2);

        // Left end-socket brass cap
        ctx.beginPath();
        ctx.arc(this.leftX + 2, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = matched ? "#7cf5c4" : "#d8a242";
        ctx.fill();

        // Subtle engraved Roman numeral row label along the left margin rail
        ctx.font = "700 11px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = matched
          ? "rgba(155, 252, 210, 0.9)"
          : "rgba(250, 218, 138, 0.58)";
        ctx.fillText(roman[r] || String(r + 1), Math.max(12, this.leftX - 13), y);
        ctx.restore();
      }

      // 2. Continuous Vertical Brass Abacus Column Rods & Pitch Crests
      for (let c = 0; c < this.cols; c++) {
        const x = this.colCenters[c];
        const glow = this.colGlow[c] || 0;
        const matched = Boolean(this.colMatched[c]);

        ctx.save();
        // Glow along column rod when struck or matched
        if (glow > 0.02 || matched) {
          ctx.strokeStyle = matched
            ? `rgba(78, 227, 166, ${(0.3 + glow * 0.42).toFixed(3)})`
            : `rgba(250, 216, 118, ${(glow * 0.46).toFixed(3)})`;
          ctx.lineWidth = 11;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, this.topY);
          ctx.lineTo(x, this.bottomY);
          ctx.stroke();
        }

        // Main continuous vertical brass column rod
        const rodGrad = ctx.createLinearGradient(x - 3, 0, x + 3, 0);
        if (matched) {
          rodGrad.addColorStop(0, "#1d5942");
          rodGrad.addColorStop(0.45, "#a6fce0");
          rodGrad.addColorStop(1, "#184735");
        } else {
          rodGrad.addColorStop(0, "#5c3b12");
          rodGrad.addColorStop(0.45, "#fae298");
          rodGrad.addColorStop(0.72, "#c89132");
          rodGrad.addColorStop(1, "#4d310e");
        }
        ctx.fillStyle = rodGrad;
        ctx.fillRect(x - 3, this.topY, 6, this.bottomY - this.topY);

        // Top & bottom brass anchor finials
        for (const capY of [this.topY, this.bottomY]) {
          ctx.beginPath();
          ctx.arc(x, capY, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = matched ? "#85f7c8" : "#e8b654";
          ctx.fill();
          ctx.strokeStyle = "rgba(40, 20, 8, 0.7)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Column note crest printed along the top wooden rail
        const note = this.colNotes[c] || "";
        ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = matched
          ? "rgba(155, 252, 210, 0.92)"
          : "rgba(250, 222, 146, 0.68)";
        ctx.fillText(note, x, Math.max(11, this.topY - 12));
        ctx.restore();
      }

      // 3. Carved brass corner mounting rings at every (row, col) intersection
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const x = this.colCenters[c];
          const y = this.rowCenters[r];
          const lit = this.rowMatched[r] && this.colMatched[c];
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = lit ? "#8cf7ca" : "#d8a242";
          ctx.fill();
          ctx.strokeStyle = "rgba(32, 14, 8, 0.75)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Canvas FX Layer (Ripples, Floating Music Notes & Celebratory Sparkles)
     ------------------------------------------------------------------------ */
  class FXCanvas {
    constructor(canvas, viewport) {
      this.canvas = canvas;
      this.viewport = viewport;
      this.ctx = canvas.getContext("2d");
      this.particles = [];
      this.ripples = [];
      this.rafId = null;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.resize();
    }

    resize() {
      const rect = this.viewport.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    spawnStrike(x, y, active = true, isBrass = false) {
      this.ripples.push({
        x,
        y,
        r: 10,
        maxR: active ? 62 : 36,
        alpha: active ? 0.72 : 0.32,
        color: isBrass ? "255, 224, 118" : active ? "244, 210, 122" : "200, 170, 130",
      });

      if (active) {
        const glyphs = ["♪", "♫", "•"];
        for (let i = 0; i < 3; i++) {
          const glyph = i === 0 ? glyphs[Math.floor(Math.random() * 2)] : "•";
          this.particles.push({
            x: x + (Math.random() - 0.5) * 20,
            y: y - 4,
            vx: (Math.random() - 0.5) * 44,
            vy: -42 - Math.random() * 38,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.45,
            glyph,
            size: glyph === "•" ? 4 + Math.random() * 3 : 16 + Math.random() * 5,
            color: isBrass ? "#ffe896" : "#f7d47c",
          });
        }
      }

      this.ensureLoop();
    }

    spawnCrumble(x, y) {
      const colors = ["#c47c48", "#8f4d28", "#61311a", "#e8a86a", "#3d1e12"];
      for (let i = 0; i < 16; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 34,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 70,
          vy: -25 + Math.random() * 40,
          gravity: 260,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          glyph: "spark",
          size: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
        });
      }
      this.ensureLoop();
    }

    spawnCelebration() {
      const colors = ["#ffe484", "#46c38d", "#f5a45c", "#fff5db", "#e87e5e"];
      for (let i = 0; i < 52; i++) {
        const fromX = this.width * (0.15 + Math.random() * 0.7);
        const fromY = this.height * (0.3 + Math.random() * 0.4);
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 90 + Math.random() * 190;
        const isNote = i % 5 === 0;
        this.particles.push({
          x: fromX,
          y: fromY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          gravity: 220,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.9,
          glyph: isNote ? (Math.random() > 0.5 ? "♪" : "♫") : "spark",
          size: isNote ? 18 + Math.random() * 6 : 5 + Math.random() * 5,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6,
        });
      }
      this.ensureLoop();
    }

    ensureLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.render(dt);
        if (this.particles.length > 0 || this.ripples.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    render(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Draw ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 8.5);
        rp.alpha -= dt * 1.4;
        if (rp.alpha <= 0.01) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Draw particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        const alpha = 1 - Math.pow(progress, 1.8);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.gravity) p.vy += p.gravity * dt;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;

        if (p.glyph === "•") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.glyph === "spark") {
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot || 0) + (p.vrot || 0) * p.life);
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.font = `700 ${p.size}px Georgia, serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.glyph, p.x, p.y);
        }
        ctx.restore();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Main Game Controller
     ------------------------------------------------------------------------ */
  class MarimbaAbacusGame {
    constructor() {
      this.audio = new MarimbaAudio();
      this.progress = this.loadProgress();
      this.audio.muted = Boolean(this.progress.muted);

      this.currentLevelIndex = 0;
      this.level = LEVELS[0];
      this.state = [];
      this.history = [];
      this.moves = 0;
      this.solved = false;
      this.prevRowMatched = [];
      this.prevColMatched = [];
      this.focusCoord = [0, 0];
      this.hintCoord = null;
      this.strumTimers = [];
      this.timerId = null;
      this.timeRemaining = 0;
      this.timedOut = false;

      // Moving dampeners & unstable crumbling tiles state
      this.dampenerState = [];
      this.dampenerTimers = [];
      this.dampenerEls = [];
      this.crumblingTimers = new Map();
      this.crumbledSet = new Set();

      // Drag tracking
      this.dragInfo = null;

      this.cacheDOM();
      this.stageCanvas = new StageCanvas(this.stageCanvasEl);
      this.stageCanvas.start();
      this.boardCanvas = new AbacusBoardCanvas(this.abacusBoardCanvasEl, this.boardViewport);
      this.fx = new FXCanvas(this.fxCanvas, this.boardViewport);
      this.bindEvents();
      this.updateSoundButton();

      // Resume at first unsolved level if player has progress (loaded softly behind main menu)
      const firstUnsolved = LEVELS.findIndex((_, i) => !this.progress.stars[i]);
      this.loadLevel(firstUnsolved >= 0 ? firstUnsolved : 0);
      this.refreshMenuProgress();
    }

    cacheDOM() {
      this.appShell = document.getElementById("app-shell");
      this.mainMenu = document.getElementById("main-menu");
      this.menuPlayLabel = document.getElementById("menu-play-label");
      this.menuPlaySub = document.getElementById("menu-play-sub");
      this.menuProgress = document.getElementById("menu-progress");
      this.btnMenuSound = document.getElementById("btn-menu-sound");
      this.menuSoundLabel = document.getElementById("menu-sound-label");
      this.btnMenuPlay = document.getElementById("btn-menu-play");
      this.btnMenuLevels = document.getElementById("btn-menu-levels");
      this.btnMenuInstructions = document.getElementById("btn-menu-instructions");
      this.btnMenuExit = document.getElementById("btn-menu-exit");
      this.btnHome = document.getElementById("btn-home");

      this.instructionsModal = document.getElementById("instructions-modal");
      this.btnCloseInstructions = document.getElementById("btn-close-instructions");
      this.btnInstructionsBack = document.getElementById("btn-instructions-back");
      this.btnInstructionsPlay = document.getElementById("btn-instructions-play");

      this.exitModal = document.getElementById("exit-modal");
      this.exitTitle = document.getElementById("exit-title");
      this.exitSubtitle = document.getElementById("exit-subtitle");
      this.btnExitCancel = document.getElementById("btn-exit-cancel");
      this.btnExitConfirm = document.getElementById("btn-exit-confirm");

      this.frame = document.getElementById("abacus-frame");
      this.boardViewport = document.getElementById("board-viewport");
      this.barsLayer = document.getElementById("marimba-bars-layer");
      this.linksLayer = document.getElementById("links-layer");
      this.gridEl = document.getElementById("abacus-grid");
      this.dampenersLayer = document.getElementById("dampeners-layer");
      this.abacusBoardCanvasEl = document.getElementById("abacus-board-canvas");
      this.stageCanvasEl = document.getElementById("stage-canvas");
      this.fxCanvas = document.getElementById("fx-canvas");
      this.malletRunner = document.getElementById("mallet-runner");

      this.levelDisplay = document.getElementById("level-display");
      this.movesDisplay = document.getElementById("moves-display");
      this.tunedDisplay = document.getElementById("tuned-display");
      this.sparePill = document.getElementById("spare-pill");
      this.spareDisplay = document.getElementById("spare-display");
      this.timerPill = document.getElementById("timer-pill");
      this.timerDisplay = document.getElementById("timer-display");
      this.levelTitle = document.getElementById("level-title");
      this.levelTip = document.getElementById("level-tip");
      this.endlessBadge = document.getElementById("endless-badge");

      this.legendFive = document.getElementById("legend-five");
      this.legendPinned = document.getElementById("legend-pinned");
      this.legendTwin = document.getElementById("legend-twin");
      this.legendDampener = document.getElementById("legend-dampener");
      this.legendUnstable = document.getElementById("legend-unstable");

      this.btnPlayChord = document.getElementById("btn-play-chord");
      this.btnHint = document.getElementById("btn-hint");
      this.btnUndo = document.getElementById("btn-undo");
      this.btnReset = document.getElementById("btn-reset");
      this.btnLevels = document.getElementById("btn-levels");
      this.btnSound = document.getElementById("btn-sound");
      this.btnPrev = document.getElementById("btn-prev-level");
      this.btnNext = document.getElementById("btn-next-level");
      this.btnEndless = document.getElementById("btn-endless");

      this.winModal = document.getElementById("win-modal");
      this.winStars = document.getElementById("win-stars");
      this.winTitle = document.getElementById("win-title");
      this.winSubtitle = document.getElementById("win-subtitle");
      this.winUnlockBanner = document.getElementById("win-unlock-banner");
      this.winMoves = document.getElementById("win-moves");
      this.winPar = document.getElementById("win-par");
      this.winBest = document.getElementById("win-best");
      this.btnWinReplay = document.getElementById("btn-win-replay");
      this.btnWinStrum = document.getElementById("btn-win-strum");
      this.btnWinNext = document.getElementById("btn-win-next");

      this.timeoutModal = document.getElementById("timeout-modal");
      this.btnTimeoutMenu = document.getElementById("btn-timeout-menu");
      this.btnTimeoutRetry = document.getElementById("btn-timeout-retry");

      this.levelsModal = document.getElementById("levels-modal");
      this.levelsGrid = document.getElementById("levels-grid");
      this.btnCloseLevels = document.getElementById("btn-close-levels");

      this.toastEl = document.getElementById("toast");
    }

    bindEvents() {
      this.btnPlayChord.addEventListener("click", () => this.strumActive());
      this.btnHint.addEventListener("click", () => this.showHint());
      this.btnUndo.addEventListener("click", () => this.undo());
      this.btnReset.addEventListener("click", () => this.resetLevel());
      this.btnSound.addEventListener("click", () => this.toggleSound());
      this.btnLevels.addEventListener("click", () => this.openLevelsModal());
      this.btnCloseLevels.addEventListener("click", () => this.levelsModal.classList.add("hidden"));
      this.btnHome.addEventListener("click", () => this.openMainMenu());

      // Main menu button interactions
      this.btnMenuPlay.addEventListener("click", () => this.startFromMenu());
      this.btnMenuLevels.addEventListener("click", () => this.openLevelsModal());
      this.btnMenuInstructions.addEventListener("click", () => {
        this.playMenuHoverTone(2);
        this.instructionsModal.classList.remove("hidden");
      });
      this.btnMenuExit.addEventListener("click", () => {
        this.exitTitle.textContent = "Leave the Stage?";
        this.exitSubtitle.textContent = "Your progress and best stars are safely saved in this browser.";
        this.btnExitConfirm.classList.remove("hidden");
        this.btnExitCancel.textContent = "Stay & Play";
        this.exitModal.classList.remove("hidden");
      });

      // Subtle musical hover tones on menu options & playable mini-marimba crest
      const menuBtns = [
        this.btnMenuPlay,
        this.btnMenuLevels,
        this.btnMenuInstructions,
        this.btnMenuExit,
      ];
      menuBtns.forEach((btn, idx) => {
        btn.addEventListener("pointerenter", () => this.playMenuHoverTone(idx));
      });
      this.mainMenu.querySelectorAll(".crest-bar").forEach((bar) => {
        const idx = Number(bar.dataset.note || 0);
        const strike = () => {
          const notes = PENTATONIC[5];
          const note = notes[idx % notes.length];
          this.audio.playBar(note.freq, { velocity: 0.36, duration: 0.65, isBrass: idx === 4 });
          if (this.stageCanvas) this.stageCanvas.pulseBar(idx, 0.9, idx === 4);
          bar.classList.remove("struck");
          void bar.offsetWidth;
          bar.classList.add("struck");
        };
        bar.addEventListener("click", strike);
        bar.addEventListener("pointerenter", (e) => {
          if (e.buttons === 1) strike();
        });
      });

      // Instructions modal
      this.btnCloseInstructions.addEventListener("click", () =>
        this.instructionsModal.classList.add("hidden")
      );
      this.btnInstructionsBack.addEventListener("click", () =>
        this.instructionsModal.classList.add("hidden")
      );
      this.btnInstructionsPlay.addEventListener("click", () => {
        this.instructionsModal.classList.add("hidden");
        this.startFromMenu();
      });
      this.btnMenuSound.addEventListener("click", () => this.toggleSound());
      this.instructionsModal.addEventListener("click", (e) => {
        if (e.target === this.instructionsModal) this.instructionsModal.classList.add("hidden");
      });

      // Exit modal
      this.btnExitCancel.addEventListener("click", () => this.exitModal.classList.add("hidden"));
      this.btnExitConfirm.addEventListener("click", () => {
        this.exitTitle.textContent = "Thank You for Playing!";
        this.exitSubtitle.textContent =
          "Your harmony is saved. You may safely close this browser tab whenever you wish.";
        this.btnExitConfirm.classList.add("hidden");
        this.btnExitCancel.textContent = "Return to Menu";
        this.audio.playBar(392.0, { velocity: 0.28, duration: 0.9 });
        setTimeout(() => this.audio.playBar(261.63, { velocity: 0.3, duration: 1.2 }), 160);
        try {
          window.close();
        } catch (_) {}
      });
      this.exitModal.addEventListener("click", (e) => {
        if (e.target === this.exitModal) this.exitModal.classList.add("hidden");
      });

      this.btnPrev.addEventListener("click", () => {
        if (this.currentLevelIndex > 0) this.loadLevel(this.currentLevelIndex - 1);
      });
      this.btnNext.addEventListener("click", () => {
        if (this.currentLevelIndex < LEVELS.length - 1) {
          if (this.isLevelUnlocked(this.currentLevelIndex + 1)) {
            this.loadLevel(this.currentLevelIndex + 1);
          } else {
            this.showToast(`Complete Level ${this.currentLevelIndex + 1} to unlock next level`);
          }
        } else {
          this.loadEndless("hard");
        }
      });
      this.btnTimeoutMenu.addEventListener("click", () => {
        this.timeoutModal.classList.add("hidden");
        this.openMainMenu();
      });
      this.btnTimeoutRetry.addEventListener("click", () => {
        this.timeoutModal.classList.add("hidden");
        this.resetLevel();
      });
      this.btnEndless.addEventListener("click", () => {
        const diffs = ["easy", "medium", "hard"];
        const pick = this.level.cols <= 3 ? "easy" : this.level.cols === 4 ? "medium" : "hard";
        this.loadEndless(diffs.includes(pick) ? pick : "medium");
      });

      this.btnWinReplay.addEventListener("click", () => {
        this.winModal.classList.add("hidden");
        this.resetLevel();
      });
      this.btnWinStrum.addEventListener("click", () => this.strumActive());
      this.btnWinNext.addEventListener("click", () => {
        this.winModal.classList.add("hidden");
        if (this.level.isEndless) {
          const diff = this.level.cols <= 3 ? "easy" : this.level.cols === 4 ? "medium" : "hard";
          this.loadEndless(diff);
        } else if (this.currentLevelIndex < LEVELS.length - 1) {
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.loadEndless("hard");
        }
      });

      this.levelsModal.addEventListener("click", (e) => {
        if (e.target === this.levelsModal) this.levelsModal.classList.add("hidden");
        const chip = e.target.closest(".chip-btn[data-difficulty]");
        if (chip) {
          this.levelsModal.classList.add("hidden");
          this.closeMainMenu();
          this.loadEndless(chip.dataset.difficulty);
        }
      });

      this.winModal.addEventListener("click", (e) => {
        if (e.target === this.winModal) this.winModal.classList.add("hidden");
      });

      window.addEventListener("resize", () => {
        this.applyResponsiveCellSize();
        this.layoutOverlays();
      });
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    }

    loadProgress() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const stars = parsed.stars || {};
          let maxUnlocked = typeof parsed.maxUnlocked === "number" ? parsed.maxUnlocked : 0;
          Object.keys(stars).forEach((k) => {
            const idx = Number(k);
            if (stars[k] > 0 && idx + 1 > maxUnlocked) maxUnlocked = idx + 1;
          });
          return {
            stars,
            bestMoves: parsed.bestMoves || {},
            maxUnlocked: Math.min(LEVELS.length - 1, maxUnlocked),
            muted: Boolean(parsed.muted),
          };
        }
      } catch (_) {}
      return { stars: {}, bestMoves: {}, maxUnlocked: 0, muted: false };
    }

    isLevelUnlocked(index) {
      return index === 0 || index <= (this.progress.maxUnlocked || 0);
    }

    saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_) {}
    }

    loadLevel(index) {
      this.clearStrumTimers();
      this.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.level = LEVELS[this.currentLevelIndex];
      this.startCurrentLevel();
    }

    loadEndless(difficulty = "medium") {
      this.clearStrumTimers();
      this.level = generateEndlessLevel(difficulty);
      this.startCurrentLevel();
    }

    startCurrentLevel() {
      this.stopTimer();
      this.stopDampeners();
      this.clearAllCrumbleTimers();
      this.crumbledSet = new Set();

      this.state = this.level.initial.map((row) => [...row]);
      this.history = [];
      this.moves = 0;
      this.solved = false;
      this.timedOut = false;
      this.hintCoord = null;
      this.focusCoord = [0, 0];
      this.prevRowMatched = new Array(this.level.rows).fill(false);
      this.prevColMatched = new Array(this.level.cols).fill(false);
      this.timeRemaining = this.level.timeLimit || 0;

      this.winModal.classList.add("hidden");
      if (this.timeoutModal) this.timeoutModal.classList.add("hidden");
      this.frame.classList.remove("celebrating");

      this.applyResponsiveCellSize();
      this.renderBoard();
      this.initDampeners();
      this.updateHUD();
      this.updateLegendVisibility();
      this.updateTimerDisplay();

      // Start countdown & moving dampeners when actively viewing the board
      if (this.mainMenu && this.mainMenu.classList.contains("is-hidden")) {
        if (this.level.timeLimit > 0) this.startTimer();
        if (this.level.dampeners && this.level.dampeners.length > 0) this.startDampeners();
      }

      // Measure & draw marimba bars, twin links, and FX canvas after DOM paint
      requestAnimationFrame(() => {
        this.layoutOverlays();
        this.updateTotals(false);
      });
    }

    initDampeners() {
      if (!this.dampenersLayer) return;
      this.stopDampeners();
      this.dampenersLayer.innerHTML = "";
      this.dampenerEls = [];
      this.dampenerState = (this.level.dampeners || []).map((cfg) => {
        const el = document.createElement("div");
        el.className = "acoustic-dampener";
        el.innerHTML = `<span class="damp-icon" aria-hidden="true">${cfg.axis === "row" ? "↔" : "↕"}</span><span>Mute</span>`;
        this.dampenersLayer.appendChild(el);
        this.dampenerEls.push(el);
        return {
          ...cfg,
          pos: cfg.start,
          dir: cfg.dir || 1,
          el,
        };
      });
      this.refreshDampenerClasses();
    }

    startDampeners() {
      this.stopDampeners();
      this.dampenerState.forEach((d) => {
        const maxPos = d.axis === "row" ? this.level.cols - 1 : this.level.rows - 1;
        const id = setInterval(() => {
          if (this.solved || this.timedOut || this.isModalOrMenuOpen()) return;
          let next = d.pos + d.dir;
          if (next > maxPos || next < 0) {
            d.dir *= -1;
            next = d.pos + d.dir;
          }
          d.pos = Math.max(0, Math.min(maxPos, next));
          this.positionDampeners();
          this.refreshDampenerClasses();
        }, d.intervalMs || 2300);
        this.dampenerTimers.push(id);
      });
    }

    stopDampeners() {
      this.dampenerTimers.forEach((id) => clearInterval(id));
      this.dampenerTimers = [];
    }

    positionDampeners() {
      if (!this.beadEls || !this.beadEls.length) return;
      const vpRect = this.boardViewport.getBoundingClientRect();
      this.dampenerState.forEach((d) => {
        const r = d.axis === "row" ? d.index : d.pos;
        const c = d.axis === "row" ? d.pos : d.index;
        if (!this.beadEls[r] || !this.beadEls[r][c]) return;
        const rect = this.beadEls[r][c].getBoundingClientRect();
        d.el.style.left = `${rect.left - vpRect.left + 4}px`;
        d.el.style.top = `${rect.top - vpRect.top + 8}px`;
        d.el.style.width = `${rect.width - 8}px`;
        d.el.style.height = `${rect.height - 16}px`;
      });
    }

    refreshDampenerClasses() {
      if (!this.beadEls) return;
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          if (this.beadEls[r] && this.beadEls[r][c]) {
            this.beadEls[r][c].classList.toggle("dampened", this.isCellDampened(r, c));
          }
        }
      }
    }

    isCellDampened(r, c) {
      return this.dampenerState.some((d) =>
        d.axis === "row" ? d.index === r && d.pos === c : d.index === c && d.pos === r
      );
    }

    triggerTileCrumble(r, c) {
      const key = `${r},${c}`;
      if (!this.level.unstableSet || !this.level.unstableSet.has(key)) return;
      if (this.crumbledSet.has(key) || this.crumblingTimers.has(key)) return;

      const delay = this.level.crumbleDelayMs || 2000;
      const cell = this.beadEls[r][c];
      cell.style.setProperty("--crumble-duration", `${delay / 1000}s`);
      cell.classList.add("is-crumbling");
      const badge = cell.querySelector(".unstable-badge");
      if (badge) badge.textContent = "!";

      const timer = setTimeout(() => {
        this.crumblingTimers.delete(key);
        if (this.solved || this.timedOut) return;
        this.crumbledSet.add(key);
        cell.classList.remove("is-crumbling");
        cell.classList.add("is-crumbled");
        if (badge) badge.textContent = "×";
        this.audio.playWoodClack();

        const vpRect = this.boardViewport.getBoundingClientRect();
        const bRect = cell.getBoundingClientRect();
        this.fx.spawnCrumble(
          bRect.left - vpRect.left + bRect.width / 2,
          bRect.top - vpRect.top + bRect.height / 2
        );
      }, delay);
      this.crumblingTimers.set(key, timer);
    }

    clearAllCrumbleTimers() {
      this.crumblingTimers.forEach((timer) => clearTimeout(timer));
      this.crumblingTimers.clear();
      if (this.beadEls) {
        this.beadEls.forEach((row) =>
          row.forEach((el) => {
            if (!el) return;
            el.classList.remove("is-crumbling", "is-crumbled");
            const badge = el.querySelector(".unstable-badge");
            if (badge) badge.textContent = "2s";
          })
        );
      }
    }

    startTimer() {
      if (!this.level.timeLimit || this.solved || this.timedOut) return;
      if (this.timerId !== null) return;
      this.timerId = setInterval(() => {
        if (this.solved || this.timedOut || this.isModalOrMenuOpen()) return;
        this.timeRemaining = Math.max(0, this.timeRemaining - 1);
        this.updateTimerDisplay();
        if (this.timeRemaining <= 10 && this.timeRemaining > 0) {
          this.audio.playWoodClack();
        }
        if (this.timeRemaining === 0) {
          this.handleTimeout();
        }
      }, 1000);
    }

    stopTimer() {
      if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    isModalOrMenuOpen() {
      return (
        (this.mainMenu && !this.mainMenu.classList.contains("is-hidden")) ||
        !this.levelsModal.classList.contains("hidden") ||
        !this.instructionsModal.classList.contains("hidden") ||
        !this.exitModal.classList.contains("hidden") ||
        !this.winModal.classList.contains("hidden") ||
        (this.timeoutModal && !this.timeoutModal.classList.contains("hidden"))
      );
    }

    updateTimerDisplay() {
      if (!this.timerPill || !this.timerDisplay) return;
      const hasTimer = this.level.timeLimit > 0;
      this.timerPill.classList.toggle("hidden", !hasTimer);
      if (!hasTimer) return;
      const mins = Math.floor(this.timeRemaining / 60);
      const secs = this.timeRemaining % 60;
      this.timerDisplay.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      this.timerPill.classList.toggle("warn", this.timeRemaining <= 30 && this.timeRemaining > 15);
      this.timerPill.classList.toggle("danger", this.timeRemaining <= 15);
    }

    handleTimeout() {
      this.stopTimer();
      this.stopDampeners();
      this.clearAllCrumbleTimers();
      this.timedOut = true;
      this.audio.playWoodClack();
      setTimeout(() => this.audio.playBar(220, { velocity: 0.3, duration: 0.65 }), 90);
      if (this.timeoutModal) this.timeoutModal.classList.remove("hidden");
    }

    applyResponsiveCellSize() {
      const vw = Math.min(window.innerWidth, 1020);
      const cols = this.level.cols;
      const maxBoardW = vw - (vw < 640 ? 52 : 130);
      const gap = cols >= 5 && vw < 520 ? 7 : vw < 640 ? 9 : 12;
      const targetRatio = 0.88;
      const rawCellW = Math.floor((maxBoardW - gap * cols) / (cols + targetRatio));
      const cellW = Math.max(46, Math.min(90, rawCellW));
      const cellH = Math.max(66, Math.min(92, Math.round(cellW * 1.05)));
      const targetW = Math.max(44, Math.min(84, Math.round(cellW * targetRatio)));

      document.documentElement.style.setProperty("--cell-w", `${cellW}px`);
      document.documentElement.style.setProperty("--cell-h", `${cellH}px`);
      document.documentElement.style.setProperty("--target-w", `${targetW}px`);
      document.documentElement.style.setProperty("--target-h", `${cellH}px`);
      document.documentElement.style.setProperty("--grid-gap", `${gap}px`);
    }

    updateLegendVisibility() {
      const hasFive = this.level.values.some((row) => row.some((v) => v === 5));
      this.legendFive.classList.toggle("hidden", !hasFive);
      this.legendPinned.classList.toggle("hidden", this.level.pinned.length === 0);
      this.legendTwin.classList.toggle("hidden", this.level.twins.length === 0);
      if (this.legendDampener) {
        this.legendDampener.classList.toggle("hidden", !(this.level.dampeners && this.level.dampeners.length > 0));
      }
      if (this.legendUnstable) {
        this.legendUnstable.classList.toggle("hidden", !(this.level.unstableTiles && this.level.unstableTiles.length > 0));
      }
    }

    renderBoard() {
      const { rows, cols, values, pinnedSet, twinMap, rowTargets, colTargets } = this.level;
      const scale = PENTATONIC[cols] || PENTATONIC[4];

      this.gridEl.innerHTML = "";
      this.gridEl.style.gridTemplateColumns = `repeat(${cols}, var(--cell-w)) var(--target-w)`;

      this.beadEls = Array.from({ length: rows }, () => new Array(cols));
      this.rowTargetEls = new Array(rows);
      this.colTargetEls = new Array(cols);

      // Rows of beads + right-side row target medallions
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const val = values[r][c];
          const isPinned = pinnedSet.has(`${r},${c}`);
          const hasTwin = twinMap.has(`${r},${c}`);
          const isUnstable = this.level.unstableSet && this.level.unstableSet.has(`${r},${c}`);

          const cell = document.createElement("button");
          cell.type = "button";
          cell.className = `bead-cell val-${val}`;
          if (this.state[r][c]) cell.classList.add("is-active");
          if (isPinned) cell.classList.add("is-pinned");
          if (hasTwin) cell.classList.add("has-twin");
          if (isUnstable) cell.classList.add("is-unstable");
          cell.dataset.r = String(r);
          cell.dataset.c = String(c);
          cell.setAttribute(
            "aria-label",
            `Row ${r + 1}, Column ${c + 1} (${scale[c].note}), value ${val}${isPinned ? ", pinned" : ""}${hasTwin ? ", linked pair" : ""}${isUnstable ? ", unstable floor tile" : ""}, ${this.state[r][c] ? "active" : "resting"}`
          );

          cell.innerHTML = `
            <span class="bead-focus-ring" aria-hidden="true"></span>
            <span class="bead-wire" aria-hidden="true"></span>
            <span class="bead-beam" aria-hidden="true"></span>
            <span class="bead-rest-rail" aria-hidden="true"></span>
            <span class="slot-guide guide-top" aria-hidden="true">On</span>
            <span class="slot-guide guide-bottom" aria-hidden="true">Off</span>
            <span class="bead"><span class="bead-num">${val}</span></span>
            ${isPinned ? `<span class="pin-badge" aria-hidden="true" title="Pinned anchor"><svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor"><path d="M9.5 1.5L14.5 6.5 12.8 8.2 11.4 7.6 8.3 10.7 8.8 12.1 7.2 13.7 4.7 11.2 1.8 14.2 1.8 11.2 4.8 8.3 2.3 5.8 3.9 4.2 5.3 4.7 8.4 1.6 7.8.2z"/></svg></span>` : ""}
            ${hasTwin ? `<span class="twin-badge" aria-hidden="true"></span>` : ""}
            ${isUnstable ? `<span class="unstable-badge" aria-hidden="true" title="Crumbles 2 seconds after stepping on it">2s</span><span class="crumble-fuse" aria-hidden="true"><span class="crumble-fuse-fill"></span></span>` : ""}
          `;

          this.attachBeadInteraction(cell, r, c);
          this.gridEl.appendChild(cell);
          this.beadEls[r][c] = cell;
        }

        // Right-side row target medallion
        const rowBadge = document.createElement("div");
        rowBadge.className = "row-target under";
        rowBadge.innerHTML = `
          <span class="match-check" aria-hidden="true">✓</span>
          <span class="target-num">${rowTargets[r]}</span>
          <span class="target-current">0 / ${rowTargets[r]}</span>
          <span class="target-delta">-${rowTargets[r]}</span>
          <span class="target-meter"><span class="target-meter-fill"></span></span>
        `;
        this.gridEl.appendChild(rowBadge);
        this.rowTargetEls[r] = rowBadge;
      }

      // Bottom row of brass resonator tubes (clickable to play column note!)
      for (let c = 0; c < cols; c++) {
        const colBadge = document.createElement("button");
        colBadge.type = "button";
        colBadge.className = "col-target under";
        colBadge.title = `Strike ${scale[c].note} marimba bar`;
        colBadge.innerHTML = `
          <span class="match-check" aria-hidden="true">✓</span>
          <span class="target-num">${colTargets[c]}</span>
          <span class="target-current">0 / ${colTargets[c]}</span>
          <span class="target-delta">-${colTargets[c]}</span>
          <span class="target-meter"><span class="target-meter-fill"></span></span>
          <span class="note-label">${scale[c].note}</span>
        `;
        colBadge.addEventListener("click", () => {
          this.strikeBar(c, 0, true, false);
        });
        this.gridEl.appendChild(colBadge);
        this.colTargetEls[c] = colBadge;
      }

      // Bottom-right corner total badge
      const corner = document.createElement("div");
      corner.className = "grid-corner";
      const totalTarget = rowTargets.reduce((a, b) => a + b, 0);
      corner.innerHTML = `<span>Total</span><strong id="corner-total">0/${totalTarget}</strong>`;
      this.gridEl.appendChild(corner);

      // Build background vertical marimba bars
      this.barsLayer.innerHTML = "";
      this.barEls = [];
      for (let c = 0; c < cols; c++) {
        const bar = document.createElement("div");
        bar.className = `marimba-bar bar-c${c % 5}`;
        this.barsLayer.appendChild(bar);
        this.barEls.push(bar);
      }
    }

    setSelectedBead(r, c) {
      if (!this.beadEls) return;
      this.beadEls.forEach((row) =>
        row.forEach((el) => el.classList.remove("is-selected", "twin-preview"))
      );
      if (r === null || c === null || !this.beadEls[r] || !this.beadEls[r][c]) return;
      this.beadEls[r][c].classList.add("is-selected");
      const partner = this.level.twinMap.get(`${r},${c}`);
      if (partner && this.beadEls[partner[0]] && this.beadEls[partner[0]][partner[1]]) {
        this.beadEls[partner[0]][partner[1]].classList.add("twin-preview");
      }
    }

    attachBeadInteraction(cell, r, c) {
      const beadEl = cell.querySelector(".bead");
      const topGuide = cell.querySelector(".guide-top");
      const botGuide = cell.querySelector(".guide-bottom");
      const key = `${r},${c}`;

      // Highlight bead & any linked twin partner on mouse hover
      cell.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse" && !this.dragInfo) {
          this.setSelectedBead(r, c);
          if (this.boardCanvas) this.boardCanvas.pulse(r, c, 0.28);
        }
      });

      cell.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse" && !this.dragInfo) {
          this.setSelectedBead(null, null);
        }
      });

      cell.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        this.focusCoord = [r, c];
        this.setSelectedBead(r, c);
        const startActive = Boolean(this.state[r][c]);
        const partner = this.level.twinMap.get(key);

        // Show only the valid destination guide (On if resting, Off if active)
        topGuide.classList.toggle("is-target-slot", !startActive);
        botGuide.classList.toggle("is-target-slot", startActive);

        this.dragInfo = {
          r,
          c,
          pointerId: e.pointerId,
          startY: e.clientY,
          currentY: e.clientY,
          dragged: false,
          crossed: false,
          startActive,
          partner,
          partnerStartActive: partner ? Boolean(this.state[partner[0]][partner[1]]) : false,
        };
        if (cell.setPointerCapture) {
          try { cell.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      cell.addEventListener("pointermove", (e) => {
        if (!this.dragInfo || this.dragInfo.pointerId !== e.pointerId) return;
        if (this.dragInfo.r !== r || this.dragInfo.c !== c) return;
        const dy = e.clientY - this.dragInfo.startY;
        const isPinned = this.level.pinnedSet.has(key);
        const isBlocked = this.isCellDampened(r, c) || this.crumbledSet.has(key);
        const partnerPinned =
          this.dragInfo.partner &&
          this.level.pinnedSet.has(`${this.dragInfo.partner[0]},${this.dragInfo.partner[1]}`);

        if (Math.abs(dy) > 6 && !isPinned && !isBlocked && !partnerPinned && !this.solved && !this.timedOut) {
          this.dragInfo.dragged = true;
          cell.classList.add("dragging");

          // Smoothly clamp bead between valid resting and active positions on its wire
          const base = this.dragInfo.startActive ? -10 : 18;
          const clamped = Math.max(-16, Math.min(24, base + dy));
          beadEl.style.transform = `translateY(${clamped}px) scale(1.06)`;

          // Mirror drag preview gently on linked twin bead
          if (this.dragInfo.partner) {
            const [pr, pc] = this.dragInfo.partner;
            const pCell = this.beadEls[pr][pc];
            const pBead = pCell.querySelector(".bead");
            const pBase = this.dragInfo.partnerStartActive ? -10 : 18;
            const progress = Math.max(0, Math.min(1, (this.dragInfo.startActive ? dy : -dy) / 28));
            const pTarget = this.dragInfo.partnerStartActive ? 18 : -10;
            const pY = pBase + (pTarget - pBase) * progress;
            pCell.classList.add("dragging");
            pBead.style.transform = `translateY(${pY}px) scale(1.04)`;
          }

          // Check whether bead crossed the snap threshold to toggle into its valid target slot
          const willToggle = this.dragInfo.startActive ? dy > 14 : dy < -14;
          cell.classList.toggle("will-toggle", willToggle);
          if (willToggle !== this.dragInfo.crossed) {
            this.dragInfo.crossed = willToggle;
            this.previewToggleCalculation(willToggle ? [r, c] : null, this.dragInfo.partner);
            if (willToggle) {
              this.audio.playWoodClack();
              if (this.boardCanvas) this.boardCanvas.pulse(r, c, 0.52);
            }
          }
        }
        this.dragInfo.currentY = e.clientY;
      });

      const endDrag = (e) => {
        if (!this.dragInfo || this.dragInfo.pointerId !== e.pointerId) return;
        const info = this.dragInfo;
        this.dragInfo = null;

        cell.classList.remove("dragging", "will-toggle");
        topGuide.classList.remove("is-target-slot");
        botGuide.classList.remove("is-target-slot");
        beadEl.style.transform = "";
        if (info.crossed) this.clearCalculationPreview();

        if (info.partner) {
          const [pr, pc] = info.partner;
          const pCell = this.beadEls[pr][pc];
          pCell.classList.remove("dragging", "will-toggle");
          pCell.querySelector(".bead").style.transform = "";
        }

        if (info.dragged) {
          const dy = info.currentY - info.startY;
          if (dy < -14 && !info.startActive) this.toggleBead(r, c);
          else if (dy > 14 && info.startActive) this.toggleBead(r, c);
          else this.audio.playWoodClack(); // soft snap-back tick
        } else {
          this.toggleBead(r, c);
        }

        if (e.pointerType !== "mouse") {
          setTimeout(() => {
            if (!this.dragInfo) this.setSelectedBead(null, null);
          }, 260);
        }
      };

      cell.addEventListener("pointerup", endDrag);
      cell.addEventListener("pointercancel", endDrag);
    }

    layoutOverlays() {
      if (!this.beadEls || this.beadEls.length === 0) return;

      this.fx.resize();
      const vpRect = this.boardViewport.getBoundingClientRect();
      const { rows, cols, twins } = this.level;

      // Position graduated vertical marimba bars behind every bead column
      const colCenters = [];
      for (let c = 0; c < cols; c++) {
        const topRect = this.beadEls[0][c].getBoundingClientRect();
        const botRect = this.colTargetEls[c].getBoundingClientRect();
        const left = topRect.left - vpRect.left + 4;
        const width = topRect.width - 8;
        colCenters.push(left + width / 2);
        // Subtle descending pitch height silhouette like a real marimba (left tallest, right slightly shorter)
        const pitchTrim = c * 5;
        const top = topRect.top - vpRect.top - 8 + pitchTrim;
        const bottom = botRect.top - vpRect.top + 6;
        const bar = this.barEls[c];
        bar.style.left = `${left}px`;
        bar.style.top = `${top}px`;
        bar.style.width = `${width}px`;
        bar.style.height = `${Math.max(40, bottom - top)}px`;
      }

      // Sync continuous vertical column rods & horizontal row crossbars on HTML5 Canvas
      if (this.boardCanvas) {
        const scale = PENTATONIC[cols] || PENTATONIC[4];
        const rowCenters = [];
        for (let r = 0; r < rows; r++) {
          const rRect = this.beadEls[r][0].getBoundingClientRect();
          rowCenters.push(rRect.top - vpRect.top + rRect.height / 2);
        }
        const firstBead = this.beadEls[0][0].getBoundingClientRect();
        const firstColTarget = this.colTargetEls[0].getBoundingClientRect();
        const lastRowTarget = this.rowTargetEls[0].getBoundingClientRect();
        this.boardCanvas.syncLayout({
          rows,
          cols,
          colCenters,
          rowCenters,
          colNotes: scale.map((n) => n.note),
          topY: firstBead.top - vpRect.top - 6,
          bottomY: firstColTarget.top - vpRect.top + 4,
          leftX: firstBead.left - vpRect.left - 8,
          rightX: lastRowTarget.left - vpRect.left + 2,
        });
      }

      // Draw harmonic twin strings in SVG layer
      this.linksLayer.setAttribute("viewBox", `0 0 ${vpRect.width} ${vpRect.height}`);
      this.linksLayer.innerHTML = "";
      for (const [[r1, c1], [r2, c2]] of twins) {
        const a = this.beadEls[r1][c1].getBoundingClientRect();
        const b = this.beadEls[r2][c2].getBoundingClientRect();
        const x1 = a.left - vpRect.left + a.width / 2;
        const y1 = a.top - vpRect.top + a.height / 2;
        const x2 = b.left - vpRect.left + b.width / 2;
        const y2 = b.top - vpRect.top + b.height / 2;

        // Gentle curved bezier bow so link reads clearly over beads
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const offset = Math.min(36, dist * 0.14);
        const cx = mx - (dy / dist) * offset;
        const cy = my + (dx / dist) * offset;
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

        const glow = document.createElementNS("http://www.w3.org/2000/svg", "path");
        glow.setAttribute("d", d);
        glow.setAttribute("class", "twin-link-glow");

        const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
        line.setAttribute("d", d);
        line.setAttribute("class", "twin-link-line");

        this.linksLayer.appendChild(glow);
        this.linksLayer.appendChild(line);
      }

      // Position moving acoustic dampeners cleanly over their current slots
      this.positionDampeners();
    }

    toggleBead(r, c, recordHistory = true) {
      if (this.solved || this.timedOut) return;
      const key = `${r},${c}`;
      if (this.isCellDampened(r, c)) {
        const el = this.beadEls[r][c];
        el.classList.remove("blocked-shake");
        void el.offsetWidth;
        el.classList.add("blocked-shake");
        this.audio.playWoodClack();
        this.showToast("Acoustic dampener blocking — wait for it to pass!");
        return;
      }
      if (this.crumbledSet.has(key)) {
        const el = this.beadEls[r][c];
        el.classList.remove("blocked-shake");
        void el.offsetWidth;
        el.classList.add("blocked-shake");
        this.audio.playWoodClack();
        this.showToast("Tile crumbled — Undo (Z) or Reset (R) to restore");
        return;
      }
      if (this.level.pinnedSet.has(key)) {
        const el = this.beadEls[r][c];
        el.classList.remove("blocked-shake");
        void el.offsetWidth;
        el.classList.add("blocked-shake");
        this.audio.playWoodClack();
        this.showToast("Pinned anchor bead cannot move");
        return;
      }

      const partner = this.level.twinMap.get(key);
      if (partner && this.level.pinnedSet.has(`${partner[0]},${partner[1]}`)) {
        this.audio.playWoodClack();
        this.showToast("Linked partner is pinned");
        return;
      }

      if (recordHistory) {
        this.history.push({
          grid: this.state.map((row) => [...row]),
          crumbled: new Set(this.crumbledSet),
        });
        this.moves++;
      }

      this.clearHint();

      const coords = [[r, c]];
      if (partner) coords.push(partner);

      coords.forEach(([rr, cc], idx) => {
        this.state[rr][cc] = this.state[rr][cc] ? 0 : 1;
        this.refreshBeadElement(rr, cc);
        const isActive = Boolean(this.state[rr][cc]);
        const isBrass = this.level.values[rr][cc] === 5;
        const beadCell = this.beadEls[rr][cc];
        beadCell.classList.remove("just-activated", "just-rested");
        void beadCell.offsetWidth;
        beadCell.classList.add(isActive ? "just-activated" : "just-rested");
        this.triggerTileCrumble(rr, cc);
        setTimeout(() => {
          this.strikeBar(cc, rr, isActive, isBrass);
        }, idx * 55);
      });

      this.updateTotals(true);
      this.updateHUD();
    }

    refreshBeadElement(r, c) {
      const cell = this.beadEls[r][c];
      const active = Boolean(this.state[r][c]);
      cell.classList.toggle("is-active", active);
      const scale = PENTATONIC[this.level.cols] || PENTATONIC[4];
      const val = this.level.values[r][c];
      const isPinned = this.level.pinnedSet.has(`${r},${c}`);
      const hasTwin = this.level.twinMap.has(`${r},${c}`);
      cell.setAttribute(
        "aria-label",
        `Row ${r + 1}, Column ${c + 1} (${scale[c].note}), value ${val}${isPinned ? ", pinned" : ""}${hasTwin ? ", linked pair" : ""}, ${active ? "active" : "resting"}`
      );
    }

    strikeBar(c, r, active = true, isBrass = false) {
      const scale = PENTATONIC[this.level.cols] || PENTATONIC[4];
      const note = scale[c] || scale[0];
      // Higher rows shimmer subtly brighter (pentatonic octave layer for top row on larger grids)
      const octaveShift = r === 0 && this.level.rows >= 4 ? 1 : 0;
      this.audio.playBar(note.freq, {
        velocity: active ? 0.44 : 0.24,
        duration: active ? 0.72 : 0.28,
        isBrass,
        isRest: !active,
        octaveShift,
      });

      if (this.stageCanvas) {
        this.stageCanvas.pulseBar(c, active ? (isBrass ? 1.15 : 0.85) : 0.38, isBrass);
      }
      if (this.boardCanvas) {
        this.boardCanvas.pulse(r, c, active ? 1.0 : 0.55);
      }

      const bar = this.barEls[c];
      if (bar) {
        bar.classList.remove("struck");
        void bar.offsetWidth;
        bar.classList.add("struck");
      }

      if (this.beadEls[r] && this.beadEls[r][c]) {
        const vpRect = this.boardViewport.getBoundingClientRect();
        const bRect = this.beadEls[r][c].getBoundingClientRect();
        const x = bRect.left - vpRect.left + bRect.width / 2;
        const y = bRect.top - vpRect.top + bRect.height * (active ? 0.36 : 0.68);
        this.fx.spawnStrike(x, y, active, isBrass);
      }
    }

    /* Calculate exact row & column sums, deltas, and balance statuses */
    calculateBoardState(matrix = this.state) {
      const { rows, cols, values, rowTargets, colTargets } = this.level;
      const rowSums = new Array(rows).fill(0);
      const colSums = new Array(cols).fill(0);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (matrix[r][c]) {
            rowSums[r] += values[r][c];
            colSums[c] += values[r][c];
          }
        }
      }

      const rowStatus = rowSums.map((sum, r) => {
        const delta = sum - rowTargets[r];
        return delta === 0 ? "balanced" : delta > 0 ? "over" : "under";
      });
      const colStatus = colSums.map((sum, c) => {
        const delta = sum - colTargets[c];
        return delta === 0 ? "balanced" : delta > 0 ? "over" : "under";
      });

      const balancedRows = rowStatus.filter((s) => s === "balanced").length;
      const balancedCols = colStatus.filter((s) => s === "balanced").length;
      const totalActive = rowSums.reduce((a, b) => a + b, 0);
      const totalTarget = rowTargets.reduce((a, b) => a + b, 0);

      return {
        rowSums,
        colSums,
        rowStatus,
        colStatus,
        balancedRows,
        balancedCols,
        totalActive,
        totalTarget,
        allBalanced: balancedRows === rows && balancedCols === cols,
      };
    }

    previewToggleCalculation(primaryCoord, partnerCoord = null) {
      this.clearCalculationPreview();
      if (!primaryCoord) return;

      const temp = this.state.map((row) => [...row]);
      const affectedRows = new Set();
      const affectedCols = new Set();
      const coords = [primaryCoord];
      if (partnerCoord) coords.push(partnerCoord);

      coords.forEach(([rr, cc]) => {
        temp[rr][cc] = temp[rr][cc] ? 0 : 1;
        affectedRows.add(rr);
        affectedCols.add(cc);
      });

      const preview = this.calculateBoardState(temp);
      affectedRows.forEach((r) => {
        const el = this.rowTargetEls[r];
        el.classList.add("previewing");
        this.applyTargetBadge(el, preview.rowSums[r], this.level.rowTargets[r], preview.rowStatus[r]);
      });
      affectedCols.forEach((c) => {
        const el = this.colTargetEls[c];
        el.classList.add("previewing");
        this.applyTargetBadge(el, preview.colSums[c], this.level.colTargets[c], preview.colStatus[c]);
      });
    }

    clearCalculationPreview() {
      this.rowTargetEls.forEach((el) => el.classList.remove("previewing"));
      this.colTargetEls.forEach((el) => el.classList.remove("previewing"));
      this.updateTotals(false);
    }

    applyTargetBadge(el, sum, target, status) {
      const delta = sum - target;
      const matched = status === "balanced";
      const over = status === "over";
      const under = status === "under";

      el.classList.toggle("matched", matched);
      el.classList.toggle("over", over);
      el.classList.toggle("under", under);
      el.querySelector(".target-current").textContent = `${sum} / ${target}`;

      const deltaEl = el.querySelector(".target-delta");
      if (deltaEl) {
        deltaEl.textContent = matched ? "OK" : delta > 0 ? `+${delta}` : `${delta}`;
      }

      const pct = Math.min(100, target > 0 ? (sum / target) * 100 : 100);
      el.querySelector(".target-meter-fill").style.width = `${pct}%`;
    }

    updateTotals(checkWinAndChime = true) {
      const { rows, cols, rowTargets, colTargets } = this.level;
      const calc = this.calculateBoardState(this.state);

      let newMatch = false;

      for (let r = 0; r < rows; r++) {
        const matched = calc.rowStatus[r] === "balanced";
        this.applyTargetBadge(this.rowTargetEls[r], calc.rowSums[r], rowTargets[r], calc.rowStatus[r]);
        if (matched && !this.prevRowMatched[r]) newMatch = true;
        this.prevRowMatched[r] = matched;
      }

      for (let c = 0; c < cols; c++) {
        const matched = calc.colStatus[c] === "balanced";
        this.applyTargetBadge(this.colTargetEls[c], calc.colSums[c], colTargets[c], calc.colStatus[c]);
        if (this.barEls[c]) {
          this.barEls[c].classList.toggle("col-matched", matched);
        }
        if (matched && !this.prevColMatched[c]) newMatch = true;
        this.prevColMatched[c] = matched;
      }

      const cornerTotal = document.getElementById("corner-total");
      const cornerBox = cornerTotal ? cornerTotal.closest(".grid-corner") : null;
      if (cornerTotal) {
        cornerTotal.textContent = `${calc.totalActive}/${calc.totalTarget}`;
      }
      if (cornerBox) {
        cornerBox.classList.toggle("balanced", calc.totalActive === calc.totalTarget && calc.allBalanced);
        cornerBox.classList.toggle("over", calc.totalActive > calc.totalTarget);
      }

      const totalActiveBeads = this.state.reduce(
        (acc, row) => acc + row.reduce((a, b) => a + b, 0),
        0
      );
      const totalBeads = rows * cols;
      const spareBeads = totalBeads - totalActiveBeads;
      const hasSpareChallenge = typeof this.level.maxActiveBeads === "number";
      const minSpareRequired = hasSpareChallenge ? totalBeads - this.level.maxActiveBeads : 0;
      const spareChallengeMet = !hasSpareChallenge || totalActiveBeads <= this.level.maxActiveBeads;

      if (this.sparePill && this.spareDisplay) {
        this.sparePill.classList.toggle("hidden", !hasSpareChallenge);
        if (hasSpareChallenge) {
          this.spareDisplay.textContent = `${spareBeads} / ${minSpareRequired}`;
          this.sparePill.classList.toggle("ok", spareChallengeMet);
          this.sparePill.classList.toggle("warn", !spareChallengeMet);
        }
      }

      const tunedCount = calc.balancedRows + calc.balancedCols;
      const totalTargets = rows + cols;
      this.tunedDisplay.textContent = `${tunedCount} / ${totalTargets}`;

      if (this.boardCanvas) {
        this.boardCanvas.setMatches(this.prevRowMatched, this.prevColMatched);
      }

      if (checkWinAndChime && !this.solved && !this.timedOut) {
        if (calc.allBalanced) {
          if (spareChallengeMet) {
            this.handleVictory();
          } else {
            this.showToast(`Keep at least ${minSpareRequired} spare beads resting! (${spareBeads} left)`);
            this.audio.playWoodClack();
          }
        } else if (newMatch) {
          this.audio.playMatchChime(tunedCount);
          if (this.stageCanvas) this.stageCanvas.pulseMatch(false);
        }
      }
    }

    handleVictory() {
      this.stopTimer();
      this.stopDampeners();
      this.clearAllCrumbleTimers();
      this.solved = true;
      this.clearHint();
      this.frame.classList.add("celebrating");
      this.fx.spawnCelebration();
      if (this.stageCanvas) this.stageCanvas.pulseMatch(true);
      this.audio.playWinFanfare();

      // Calculate star rating (3 stars <= par + 2, 2 stars <= par + 6, 1 star otherwise)
      const par = this.level.par;
      const stars = this.moves <= par + 2 ? 3 : this.moves <= par + 6 ? 2 : 1;
      let unlockedNextTitle = null;

      if (!this.level.isEndless) {
        const idx = this.currentLevelIndex;
        this.progress.stars[idx] = Math.max(this.progress.stars[idx] || 0, stars);
        if (!this.progress.bestMoves[idx] || this.moves < this.progress.bestMoves[idx]) {
          this.progress.bestMoves[idx] = this.moves;
        }
        const prevMax = this.progress.maxUnlocked || 0;
        if (idx + 1 < LEVELS.length && idx + 1 > prevMax) {
          this.progress.maxUnlocked = idx + 1;
          unlockedNextTitle = LEVELS[idx + 1].title;
        }
        this.saveProgress();
        this.refreshMenuProgress();
      }

      // Show win modal after letting the celebratory fanfare breathe
      setTimeout(() => {
        this.winStars.innerHTML = [1, 2, 3]
          .map((n) => `<span class="star ${n <= stars ? "lit" : ""}">★</span>`)
          .join("");
        this.winTitle.textContent = stars === 3 ? "Master Harmony!" : stars === 2 ? "Well Tuned!" : "In Harmony!";
        this.winSubtitle.textContent = this.level.isEndless
          ? `${this.level.title} solved!`
          : `Level ${this.currentLevelIndex + 1}: ${this.level.title}`;
        if (this.winUnlockBanner) {
          if (unlockedNextTitle) {
            this.winUnlockBanner.textContent = `Unlocked Level ${this.currentLevelIndex + 2}: ${unlockedNextTitle}!`;
            this.winUnlockBanner.classList.remove("hidden");
          } else {
            this.winUnlockBanner.classList.add("hidden");
          }
        }
        this.winMoves.textContent = String(this.moves);
        this.winPar.textContent = String(par);
        const best = this.level.isEndless ? this.moves : this.progress.bestMoves[this.currentLevelIndex];
        this.winBest.textContent = best ? String(best) : "—";
        this.btnWinNext.textContent = this.level.isEndless
          ? "New Random"
          : this.currentLevelIndex < LEVELS.length - 1
          ? "Next Level"
          : "Play Endless";
        this.winModal.classList.remove("hidden");
      }, 680);
    }

    strumActive() {
      this.clearStrumTimers();
      const { rows, cols, values } = this.level;
      const frameRect = this.frame.getBoundingClientRect();

      this.malletRunner.classList.add("visible");

      for (let c = 0; c < cols; c++) {
        const timer = setTimeout(() => {
          const barRect = this.beadEls[0][c].getBoundingClientRect();
          const runnerLeft = barRect.left - frameRect.left + barRect.width / 2 - 39;
          this.malletRunner.style.left = `${runnerLeft}px`;

          let struckAny = false;
          for (let r = 0; r < rows; r++) {
            if (this.state[r][c]) {
              struckAny = true;
              this.strikeBar(c, r, true, values[r][c] === 5);
            }
          }
          if (!struckAny) {
            this.audio.playWoodClack();
          }
        }, c * 150);
        this.strumTimers.push(timer);
      }

      const hideTimer = setTimeout(() => {
        this.malletRunner.classList.remove("visible");
      }, cols * 150 + 380);
      this.strumTimers.push(hideTimer);
    }

    clearStrumTimers() {
      this.strumTimers.forEach((t) => clearTimeout(t));
      this.strumTimers = [];
      this.malletRunner.classList.remove("visible");
    }

    showHint() {
      if (this.solved) return;
      this.clearHint();

      const { rows, cols, solution, pinnedSet } = this.level;
      const diffs = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (pinnedSet.has(`${r},${c}`)) continue;
          if (this.state[r][c] !== solution[r][c]) {
            diffs.push([r, c]);
          }
        }
      }

      if (diffs.length === 0) return;
      const [hr, hc] = diffs[0];
      this.hintCoord = [hr, hc];
      this.beadEls[hr][hc].classList.add("hint-pulse");
      const partner = this.level.twinMap.get(`${hr},${hc}`);
      if (partner) {
        this.beadEls[partner[0]][partner[1]].classList.add("hint-pulse");
      }
      const action = solution[hr][hc] ? "up (active)" : "down (resting)";
      this.showToast(`Try sliding Row ${hr + 1}, Col ${hc + 1} ${action}`);
    }

    clearHint() {
      if (!this.hintCoord) return;
      this.beadEls.forEach((row) => row.forEach((el) => el.classList.remove("hint-pulse")));
      this.hintCoord = null;
    }

    undo() {
      if (this.history.length === 0 || this.solved || this.timedOut) return;
      const prev = this.history.pop();
      this.clearAllCrumbleTimers();
      this.state = Array.isArray(prev) ? prev : prev.grid;
      this.crumbledSet = prev && prev.crumbled ? new Set(prev.crumbled) : new Set();
      this.moves = Math.max(0, this.moves - 1);
      this.clearHint();
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          this.refreshBeadElement(r, c);
          const key = `${r},${c}`;
          const el = this.beadEls[r][c];
          if (this.crumbledSet.has(key)) {
            el.classList.add("is-crumbled");
            const badge = el.querySelector(".unstable-badge");
            if (badge) badge.textContent = "×";
          }
        }
      }
      this.audio.playWoodClack();
      this.updateTotals(false);
      this.updateHUD();
    }

    resetLevel() {
      this.clearStrumTimers();
      this.startCurrentLevel();
      this.audio.playWoodClack();
      this.showToast("Abacus reset");
    }

    toggleSound() {
      this.audio.muted = !this.audio.muted;
      this.progress.muted = this.audio.muted;
      this.saveProgress();
      this.updateSoundButton();
      if (!this.audio.muted) {
        this.audio.playBar(523.25, { velocity: 0.25, duration: 0.35 });
      }
    }

    updateSoundButton() {
      this.btnSound.classList.toggle("muted", this.audio.muted);
      this.btnSound.setAttribute("aria-pressed", String(!this.audio.muted));
      if (this.btnMenuSound && this.menuSoundLabel) {
        this.btnMenuSound.classList.toggle("muted", this.audio.muted);
        this.btnMenuSound.setAttribute("aria-pressed", String(!this.audio.muted));
        this.menuSoundLabel.textContent = this.audio.muted ? "♪ Sound Off" : "♪ Sound On";
      }
    }

    updateHUD() {
      this.levelDisplay.textContent = this.level.isEndless
        ? "Random"
        : `${this.currentLevelIndex + 1} / ${LEVELS.length}`;
      this.movesDisplay.textContent = String(this.moves);
      this.levelTitle.textContent = this.level.title;
      this.levelTip.textContent = this.level.tip;
      this.endlessBadge.classList.toggle("hidden", !this.level.isEndless);
      this.btnUndo.disabled = this.history.length === 0 || this.solved;
      this.btnPrev.disabled = this.level.isEndless || this.currentLevelIndex === 0;
      this.btnNext.disabled =
        !this.level.isEndless &&
        this.currentLevelIndex < LEVELS.length - 1 &&
        !this.isLevelUnlocked(this.currentLevelIndex + 1);
    }

    openLevelsModal() {
      this.levelsGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const stars = this.progress.stars[idx] || 0;
        const unlocked = this.isLevelUnlocked(idx);
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "level-tile";
        if (!unlocked) tile.classList.add("locked");
        else if (!this.level.isEndless && idx === this.currentLevelIndex) tile.classList.add("current");
        else if (stars > 0) tile.classList.add("solved");
        const tag = lvl.unstableTiles && lvl.unstableTiles.length
          ? "Crumble"
          : lvl.dampeners && lvl.dampeners.length
          ? "Dampener"
          : lvl.timeLimit
          ? `${lvl.timeLimit}s`
          : lvl.maxActiveBeads !== null
          ? "Spare"
          : "";
        tile.title = unlocked ? `Level ${idx + 1}: ${lvl.title}` : `Complete Level ${idx} to unlock`;
        tile.innerHTML = `
          <span class="tile-num">${unlocked ? idx + 1 : "🔒"}</span>
          <span class="tile-size">${lvl.rows}&times;${lvl.cols}${tag ? ` · ${tag}` : ""}</span>
          <span class="tile-stars">${stars > 0 ? "★".repeat(stars) + "☆".repeat(3 - stars) : unlocked ? "" : "Locked"}</span>
        `;
        tile.addEventListener("click", () => {
          if (!unlocked) {
            this.audio.playWoodClack();
            this.showToast(`Complete Level ${idx} to unlock Level ${idx + 1}`);
            return;
          }
          this.levelsModal.classList.add("hidden");
          this.closeMainMenu();
          this.loadLevel(idx);
        });
        this.levelsGrid.appendChild(tile);
      });
      this.levelsModal.classList.remove("hidden");
    }

    openMainMenu() {
      this.stopTimer();
      this.stopDampeners();
      this.clearStrumTimers();
      this.refreshMenuProgress();
      this.mainMenu.classList.remove("is-hidden");
      this.appShell.classList.add("is-hidden-behind-menu");
      this.playMenuHoverTone(4);
    }

    closeMainMenu() {
      this.mainMenu.classList.add("is-hidden");
      this.appShell.classList.remove("is-hidden-behind-menu");
      requestAnimationFrame(() => {
        this.applyResponsiveCellSize();
        this.layoutOverlays();
      });
      setTimeout(() => this.layoutOverlays(), 400);
      if (this.level.timeLimit > 0 && !this.solved && !this.timedOut) {
        this.startTimer();
      }
      if (this.level.dampeners && this.level.dampeners.length > 0 && !this.solved && !this.timedOut) {
        this.startDampeners();
      }
    }

    startFromMenu() {
      this.closeMainMenu();
      const notes = PENTATONIC[5];
      [0, 2, 4].forEach((nIdx, i) => {
        setTimeout(() => {
          this.audio.playBar(notes[nIdx].freq, { velocity: 0.24, duration: 0.72, isBrass: i === 2 });
          if (this.stageCanvas) this.stageCanvas.pulseBar(nIdx, 0.7, i === 2);
        }, i * 75);
      });
    }

    refreshMenuProgress() {
      const solvedCount = Object.values(this.progress.stars).filter((s) => s > 0).length;
      const totalStars = Object.values(this.progress.stars).reduce((a, b) => a + b, 0);
      if (solvedCount > 0) {
        const hasMore = solvedCount < LEVELS.length;
        this.menuPlayLabel.textContent = hasMore ? `Continue Level ${this.currentLevelIndex + 1}` : "Play Game";
        this.menuPlaySub.textContent = hasMore ? `Resume "${LEVELS[this.currentLevelIndex].title}"` : "Replay or try endless mode";
        this.menuProgress.textContent = `★ ${totalStars} / ${LEVELS.length * 3} Stars • ${solvedCount} / ${LEVELS.length} Levels Tuned`;
      } else {
        this.menuPlayLabel.textContent = "Play Game";
        this.menuPlaySub.textContent = "Start Level 1: The First Rhythm";
        this.menuProgress.textContent = `${LEVELS.length} Handcrafted Levels • Endless Mode`;
      }
    }

    playMenuHoverTone(index = 0) {
      if (!this.audio || this.audio.muted || !this.audio.ctx || this.audio.ctx.state !== "running") {
        return;
      }
      const notes = PENTATONIC[5];
      const n = notes[index % notes.length];
      this.audio.playBar(n.freq, { velocity: 0.08, duration: 0.24, octaveShift: 1 });
      if (this.stageCanvas) this.stageCanvas.pulseBar(index % 5, 0.24, false);
    }

    handleKeyDown(e) {
      if (this.timeoutModal && !this.timeoutModal.classList.contains("hidden")) {
        if (e.key === "Enter") {
          this.btnTimeoutRetry.click();
        } else if (e.key === "Escape") {
          this.timeoutModal.classList.add("hidden");
          this.openMainMenu();
        }
        return;
      }
      if (!this.instructionsModal.classList.contains("hidden")) {
        if (e.key === "Escape") this.instructionsModal.classList.add("hidden");
        return;
      }
      if (!this.exitModal.classList.contains("hidden")) {
        if (e.key === "Escape") this.exitModal.classList.add("hidden");
        return;
      }
      if (!this.levelsModal.classList.contains("hidden")) {
        if (e.key === "Escape") this.levelsModal.classList.add("hidden");
        return;
      }
      if (!this.winModal.classList.contains("hidden")) {
        if (e.key === "Enter") {
          this.btnWinNext.click();
        } else if (e.key === "Escape") {
          this.winModal.classList.add("hidden");
        }
        return;
      }
      if (!this.mainMenu.classList.contains("is-hidden")) {
        if (e.key === "Enter" && (!document.activeElement || document.activeElement === document.body)) {
          this.startFromMenu();
        }
        return;
      }
      if (e.key === "Escape") {
        this.openMainMenu();
        return;
      }

      const [r, c] = this.focusCoord;
      const { rows, cols } = this.level;
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          this.focusCoord = [(r - 1 + rows) % rows, c];
          this.setSelectedBead(this.focusCoord[0], this.focusCoord[1]);
          this.beadEls[this.focusCoord[0]][this.focusCoord[1]].focus();
          break;
        case "ArrowDown":
          e.preventDefault();
          this.focusCoord = [(r + 1) % rows, c];
          this.setSelectedBead(this.focusCoord[0], this.focusCoord[1]);
          this.beadEls[this.focusCoord[0]][this.focusCoord[1]].focus();
          break;
        case "ArrowLeft":
          e.preventDefault();
          this.focusCoord = [r, (c - 1 + cols) % cols];
          this.setSelectedBead(this.focusCoord[0], this.focusCoord[1]);
          this.beadEls[this.focusCoord[0]][this.focusCoord[1]].focus();
          break;
        case "ArrowRight":
          e.preventDefault();
          this.focusCoord = [r, (c + 1) % cols];
          this.setSelectedBead(this.focusCoord[0], this.focusCoord[1]);
          this.beadEls[this.focusCoord[0]][this.focusCoord[1]].focus();
          break;
        case " ":
        case "Enter":
          if (document.activeElement && document.activeElement.classList.contains("bead-cell")) {
            e.preventDefault();
            this.toggleBead(r, c);
          }
          break;
        case "p":
        case "P":
          this.strumActive();
          break;
        case "h":
        case "H":
          this.showHint();
          break;
        case "z":
        case "Z":
          this.undo();
          break;
        case "r":
        case "R":
          this.resetLevel();
          break;
        case "m":
        case "M":
          this.toggleSound();
          break;
        default:
          break;
      }
    }

    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.remove("hidden");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 2200);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.marimbaAbacus = new MarimbaAbacusGame();
  });
})();
