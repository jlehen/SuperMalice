'use strict';

// Les musiques : des variations sur le thème principal de Super Mario Bros. (« Overworld »),
// une pour chaque monde, et une sur le thème de l'étoile (« Invincible »).
// Les morceaux sont fabriqués au chargement à partir des partitions.
const Music = (() => {
  // ---------- La partition ----------
  // Une mesure = [mélodie, basse (main gauche), accords].
  // Notes : c5, f#4, bb3… ; « r » = silence ; durée après « : » (4 = noire, 8 = croche, 2 = blanche,
  // 1 = ronde, t4 = noire de triolet, « . » = pointée) ; la durée reste valable pour les notes suivantes ;
  // « + » = notes jouées ensemble. Deux accords dans une mesure = un par demi-mesure.
  const BARS = {
    0: ['r:1', 'r:1', 'C'],
    1: ['e5:8 e5 r e5 r c5 e5:4', 'd3:8 d3 r d3 r d3 d3:4', 'G'],
    2: ['g5:4 r g4 r', 'g3:4 r g2 r', 'G'],
    3: ['c5:4 r:8 g4:4 r:8 e4:4', 'g3:4 r:8 e3:4 r:8 c3:4', 'C'],
    4: ['r:8 a4:4 b4 bb4:8 a4:4', 'r:8 f3:4 g3 gb3:8 f3:4', 'F'],
    5: ['g4:t4 e5 g5 a5:4 f5:8 g5', 'e3:t4 c4 e4 f4:4 d4:8 e4', 'C'],
    6: ['r:8 e5:4 c5:8 d5 b4:4 r:8', 'r:8 c4:4 a3:8 b3 g3:4 r:8', 'G'],
    7: ['r:4 g5:8 f#5 f5 d#5:4 e5:8', 'c3:4 r:8 g3 r:4 c4', 'C'],
    8: ['r:8 g#4 a4 c5 r a4 c5 d5', 'f3:4 r:8 c4 c4:4 f3', 'F'],
    9: ['r:4 g5:8 f#5 f5 d#5:4 e5:8', 'c3:4 r:8 g3 r:4 g3:8 c4', 'C'],
    10: ['r:8 c6+g4:4 c6+g4:8 c6+g4:4 r', 'r:2 r:4 g3', 'G'],
    13: ['r:4 eb5 r:8 d5:4 r:8', 'c3:4 ab3 r:8 bb3:4 r:8', 'Ab Bb'],
    14: ['c5:4 r r:2', 'c4:4 r:8 g3 g3:4 c3', 'C'],
    15: ['c5:8 c5 r c5 r c5 d5:4', 'ab2:4 r:8 eb3 r r ab3:4', 'Ab'],
    16: ['e5:8 c5 r a4 g4:2', 'g3:4 r:8 c3 r:4 g2', 'G'],
    17: ['c5:8 c5 r c5 r c5 d5 e5', 'ab2:4 r:8 eb3 r r ab3:4', 'Ab'],
    18: ['r:1', 'g3:4 r:8 c3 r:4 g2', 'G'],
    27: ['e5:8 c5:4 g4:8 r:4 g#4', 'c3:4 r:8 f#3 g3:4 c4', 'C'],
    28: ['a4:8 f5:4 f5:8 a4:4 r', 'f3:4 f3 c4:8 c4 f3:4', 'F'],
    29: ['b4:t4 a5 a5 a5 g5 f5', 'd3:4 r:8 f3 g3:4 b3', 'G7'],
    30: ['e5:8 c5:4 a4:8 g4:4 r', 'f3:4 f3 c4:8 c4 f3:4', 'F'],
    33: ['b4:8 f5:4 f5:8 f5:t4 e5 d5', 'g3:8 g3:4 g3:8 g3:t4 a3 b3', 'G'],
    34: ['g4:8 e4:4 e4:8 c4:4 r', 'c4:4 g3 c3 r', 'C'],
    38: ['r:4 e5:8 g5 e6 c6 d6 g6', 'g3:4 r:8 c3 r:4 g2', 'G'],
    52: ['a4:t4 b4 a4 ab4 bb4 ab4', 'f3:2 db3', 'F Db'],
    53: ['e4:8 d4 e4:2.', 'c3:1', 'C'],
  };
  // mesures qui se répètent à l'identique
  [[11, 7], [12, 8], [19, 15], [20, 16], [21, 1], [22, 2], [31, 27], [32, 28]].forEach(([a, b]) => { BARS[a] = BARS[b]; });

  // Le thème de l'étoile (« Invincible ») : deux mesures qui tournent en boucle, tout en staccato.
  // Des accords dans l'aigu (fa+do, puis mi+si) auxquels répond une note grave (ré, puis do).
  BARS.s1 = ['f4+c5:8 f4+c5 f4+c5 d4:16 f4+c5 r f4+c5:8 d4:16 f4+c5 d4 f4+c5:8', 'd3:8 r a3 r:16 d4 r:4 a3:8 d4', 'Dm7'];
  BARS.s2 = ['e4+b4:8 e4+b4 e4+b4 c4:16 e4+b4 r e4+b4:8 c4:16 e4+b4 c4 e4+b4:8', 'c3:8 r g3 r:16 c4 r:4 g3:8 c4', 'Cmaj7'];

  // Les grandes parties du morceau
  const SECT = {
    I: [1, 2],
    A: [3, 4, 5, 6],
    B: [7, 8, 9, 10, 11, 12, 13, 14],
    C: [15, 16, 17, 18, 19, 20, 21, 22],
    C2: [15, 16, 17, 38, 19, 20, 21, 22],
    D: [27, 28, 29, 30, 31, 32, 33, 34],
    END: [3, 52, 53, 0],
  };

  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midiOf(s) {
    const m = /^([a-g])(#|b)?(\d)$/.exec(s);
    return 12 * (parseInt(m[3], 10) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }

  function durOf(s) {
    const dot = s.endsWith('.');
    const k = dot ? s.slice(0, -1) : s;
    const base = k[0] === 't' ? (4 / parseInt(k.slice(1), 10)) * (2 / 3) : 4 / parseInt(k, 10);
    return dot ? base * 1.5 : base;
  }

  function parseLine(str) {
    let t = 0;
    let d = 1;
    const out = [];
    str.split(/\s+/).filter(Boolean).forEach((tok) => {
      const [n, ds] = tok.split(':');
      if (ds) d = durOf(ds);
      if (n !== 'r') out.push({ t, d, p: n.split('+').map(midiOf) });
      t += d;
    });
    out.total = t;
    return out;
  }

  // les accords d'une mesure (« Ab Bb » : un par demi-mesure)
  function chordLine(str) {
    const syms = str.split(' ');
    return syms.map((sym, i) => ({ t: (i * 4) / syms.length, d: 4 / syms.length, sym }));
  }

  const PARSED = {};
  Object.keys(BARS).forEach((n) => {
    const [mel, bass, ch] = BARS[n];
    PARSED[n] = { mel: parseLine(mel), bass: parseLine(bass), ch: chordLine(ch) };
  });

  // ---------- Accords ----------
  const QUAL = {
    '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
    6: [0, 4, 7, 9], 9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], '7#5': [0, 4, 8, 10], sus4: [0, 5, 7],
    m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17],
  };
  const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function chordOf(sym) {
    const m = /^([A-G])(b|#)?([^/]*)(?:\/([A-G])(b|#)?)?$/.exec(sym);
    const pc = (l, acc) => (LETTER[l] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12) % 12;
    const root = pc(m[1], m[2]);
    return { root, iv: (QUAL[m[3]] || QUAL['']).slice(), bass: m[4] ? pc(m[4], m[5]) : root };
  }

  // modes (à partir de do majeur) : quelles notes changent
  const MINOR = { 4: 3, 9: 8, 11: 10 }; // do mineur : mi → mi♭, la → la♭, si → si♭
  const LYD = { 5: 6 }; // lydien : fa → fa♯

  // ---------- Déformer le rythme ----------
  // swing(2/3) : les croches deviennent longue-courte (feeling ternaire, 12/8) ; swing(0.75) : rythme pointé
  const swing = (r) => (t) => {
    const b = Math.floor(t + 1e-9);
    const f = t - b;
    return b + (f < 0.5 ? (f / 0.5) * r : r + ((f - 0.5) / 0.5) * (1 - r));
  };
  // valse : chaque demi-mesure à 4/4 devient une mesure à 3/4 (le premier temps dure deux fois plus)
  const waltz = (t) => {
    const q = Math.floor((t + 1e-9) / 2);
    const f = t - q * 2;
    return q * 3 + (f < 1 ? f * 2 : 1 + f);
  };

  // ---------- Fabrication d'un morceau ----------
  class Song {
    constructor(o) {
      this.bpm = o.bpm;
      this.meter = o.meter || 4;
      this.warp = o.warp || ((t) => t);
      this.mode = o.mode || null;
      this.modeChords = o.modeChords !== false;
      this.chordMap = o.chordMap || {};
      this.key = o.key || 0;
      this.src = 0;
      this.voices = {};
      this.hits = [];
    }

    // o.key : transposer cette partie (en demi-tons) ; o.chords : d'autres accords, un par mesure
    part(bars, fn, o = {}) {
      fn(new Part(this, bars, o));
      this.src += bars.length * 4;
      return this;
    }

    out(extra) {
      const beats = this.warp(this.src);
      const ids = Object.keys(this.voices);
      return Object.assign({
        bpm: this.bpm, beats, voices: ids.map((id) => this.voices[id]), names: ids.map((id) => id.split('|')[0]), drums: this.hits,
      }, extra);
    }
  }

  class Part {
    constructor(S, bars, o) {
      this.S = S;
      this.key = S.key + (o.key || 0);
      this.f0 = S.warp(S.src);
      this.f1 = S.warp(S.src + bars.length * 4);
      this.mel = [];
      this.bass = [];
      this.ch = [];
      bars.forEach((n, i) => {
        const b = PARSED[n];
        const off = S.src + i * 4;
        b.mel.forEach((e) => this.mel.push({ t: e.t + off, d: e.d, p: e.p, bar: i }));
        b.bass.forEach((e) => this.bass.push({ t: e.t + off, d: e.d, p: e.p, bar: i }));
        (o.chords ? chordLine(o.chords[i]) : b.ch).forEach((c) => {
          const ch = chordOf(S.chordMap[c.sym] || c.sym);
          const tones = ch.iv.map((x) => {
            const pcx = (ch.root + x) % 12;
            const mapped = S.mode && S.modeChords && S.mode[pcx] != null ? S.mode[pcx] : pcx;
            return x + (mapped - pcx);
          });
          const t = S.warp(c.t + off);
          this.ch.push({ t, d: S.warp(c.t + c.d + off) - t, root: ch.root, bass: ch.bass, tones });
        });
      });
    }

    // Change de mode une note de la mélodie. Une note chromatique qui mène d'un demi-ton vers une note
    // abaissée est abaissée elle aussi (ré♯→mi devient ré→mi♭), pour garder le dessin de la mélodie.
    pitch(m, next) {
      const M = this.S.mode;
      const pc = m % 12;
      let shift = 0;
      if (M && M[pc] != null) shift = M[pc] - pc;
      else if (M && next != null && Math.abs(next - m) === 1 && M[next % 12] != null && M[next % 12] < next % 12) shift = -1;
      return m + shift + this.key;
    }

    add(name, inst, v, t, d, m) {
      const id = name + '|' + inst + '|' + v;
      const vo = this.S.voices[id] || (this.S.voices[id] = { inst, v, notes: [] });
      vo.notes.push([t, d, m]);
    }

    // la mélodie de la partition (o.oct : octaves, o.gate : durée jouée, o.top : seulement la note du haut,
    // o.delay : décalage en temps pour un canon, o.from/o.to : mesures de la partie)
    melody(name, inst, v, o = {}) {
      const w = this.S.warp;
      this.mel.forEach((e, i) => {
        const next = this.mel[i + 1] ? Math.max(...this.mel[i + 1].p) : null;
        if (o.from != null && e.bar < o.from) return;
        if (o.to != null && e.bar > o.to) return;
        const s = w(e.t) + (o.delay || 0);
        if (s >= this.f1 - 1e-6) return;
        const d = (w(e.t + e.d) - w(e.t)) * (o.gate || 0.92);
        const ps = o.top ? [Math.max(...e.p)] : e.p;
        ps.forEach((m) => this.add(name, inst, v, s, d, this.pitch(m, next) + 12 * (o.oct || 0)));
      });
    }

    // la main gauche de la partition
    bassLine(name, inst, v, o = {}) {
      const w = this.S.warp;
      this.bass.forEach((e) => {
        const s = w(e.t);
        const d = (w(e.t + e.d) - s) * (o.gate || 0.9);
        e.p.forEach((m) => this.add(name, inst, v, s, d, this.pitch(m) + 12 * (o.oct || 0)));
      });
    }

    chordAt(t) {
      let c = this.ch[0];
      for (const x of this.ch) if (x.t <= t + 1e-6) c = x;
      return c;
    }

    // Accompagnement à partir des accords. Un motif = des mesures [position, durée, quoi, volume] :
    // R fondamentale (ou basse de l'accord), O octave, F quinte au-dessus, 5L quinte en dessous,
    // W1/W2 tierce/quinte (walking bass), A note d'approche vers l'accord suivant, P pédale (do),
    // C accord complet, G accord « jazz » (tierce, septième, neuvième), a0…a5 notes d'arpège.
    pattern(name, inst, v, pat, o = {}) {
      const bar = o.bar || this.S.meter;
      const key = this.key;
      const low = (o.low || 55) + key;
      const base = 12 * ((o.bassOct == null ? 2 : o.bassOct) + 1) + key;
      for (let b = this.f0, k = 0; b < this.f1 - 1e-6; b += bar, k++) {
        pat[k % pat.length].forEach(([pos, dur, what, vm]) => {
          const t = b + pos;
          if (t >= this.f1 - 1e-6) return;
          const c = this.chordAt(t);
          const bassNote = (pc) => base + pc;
          const rootLow = bassNote(c.root);
          let notes;
          if (what === 'R') notes = [bassNote(c.bass)];
          else if (what === 'r') notes = [rootLow];
          else if (what === 'O') notes = [bassNote(c.bass) + 12];
          else if (what === 'F') notes = [rootLow + c.tones[2]];
          else if (what === '5L') notes = [rootLow + c.tones[2] - 12];
          else if (what === 'W1') notes = [rootLow + c.tones[1]];
          else if (what === 'W2') notes = [rootLow + c.tones[2] - (c.tones[2] > 6 ? 12 : 0)];
          else if (what === 'P') notes = [base];
          else if (what === 'A') {
            const nx = this.chordAt(t + dur + 0.05);
            let target = bassNote(nx.bass);
            const cur = bassNote(c.bass);
            if (target - cur > 6) target -= 12;
            notes = [target + (target >= cur ? -1 : 1)];
          } else {
            const list = voicing(c, low, what === 'G', key);
            if (what[0] === 'a') {
              const i = parseInt(what.slice(1), 10);
              notes = [list[i % list.length] + 12 * Math.floor(i / list.length)];
            } else notes = list;
          }
          notes.forEach((m) => this.add(name, inst, v * (vm || 1), t, dur, m));
        });
      }
    }

    // percussions : motif répété ; o.fill = dernière mesure de la partie ; o.crash = cymbale au début
    drums(pat, o = {}) {
      const bar = this.S.meter;
      const nbars = Math.round((this.f1 - this.f0) / bar);
      for (let k = 0; k < nbars; k++) {
        const b = this.f0 + k * bar;
        const p = o.fill && k === nbars - 1 ? o.fill : pat[k % pat.length];
        p.forEach(([pos, kind, vel]) => this.S.hits.push([b + pos, kind, vel]));
      }
      if (o.crash) this.S.hits.push([this.f0, 'c', o.crash === true ? 1 : o.crash]);
    }

    hit(pos, kind, vel) {
      this.S.hits.push([this.f0 + pos, kind, vel]);
    }
  }

  // notes de l'accord rangées au-dessus de « low » (jazz : tierce, septième et neuvième)
  function voicing(c, low, jazz, key) {
    let iv = c.tones;
    if (jazz && iv.length >= 4) iv = [iv[1], iv[3], iv.length > 4 ? iv[4] : iv[2]];
    const out = iv.map((x) => {
      const pc = (c.root + x + key) % 12;
      return low + ((pc - (low % 12) + 12) % 12);
    });
    return [...new Set(out)].sort((a, b) => a - b);
  }

  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // ---------- Les variations ----------

  // Écran titre : la version d'origine, façon console 8 bits.
  function title() {
    const S = new Song({ bpm: 180 });
    const D = [[[0, 'h', 0.6], [0.5, 'h', 0.4], [1, 's', 0.45], [1.5, 'h', 0.4], [2, 'h', 0.6], [2.5, 'h', 0.4], [3, 's', 0.45], [3.5, 'h', 0.4]]];
    ['I', 'A', 'A', 'B', 'B', 'C'].forEach((k) => S.part(SECT[k], (p) => {
      p.melody('lead', 'pulse', 0.16, { gate: 0.85 });
      p.bassLine('bass', 'tri', 0.12);
      p.drums(D);
    }));
    return S.out({ drumV: 1.0 });
  }

  // 1. La Prairie Fleurie : calypso au steel drum, basse 3+3+2, guitare sur les contretemps.
  function meadow() {
    const S = new Song({ bpm: 150 });
    const BASS = [[[0, 1.2, 'R'], [1.5, 1.2, 'F'], [3, 0.8, 'O']]];
    const STRUM = [[[0.5, 0.3, 'C'], [1.5, 0.3, 'C'], [2.5, 0.3, 'C'], [3, 0.2, 'C', 0.6], [3.5, 0.3, 'C']]];
    const D = [[[0, 'k'], [1.5, 'r'], [2, 'k'], [3, 'r'], [3.5, 'r', 0.6], ...rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.5 : 0.8])]];
    const FILL = [[0, 'k'], [1, 't', 0.8], [1.5, 't', 0.8], [2, 't'], [2.5, 'p'], [3, 'p'], [3.5, 'p']];
    S.part(SECT.I, (p) => { p.melody('lead', 'steel', 0.11); p.pattern('bass', 'pizz', 0.22, BASS); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'steel', 0.11); p.pattern('bass', 'pizz', 0.22, BASS); p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 }); p.drums(D); });
    S.part(SECT.A, (p) => {
      p.melody('lead', 'steel', 0.11);
      p.melody('lead2', 'marimba', 0.07, { oct: -1, top: true });
      p.pattern('bass', 'pizz', 0.22, BASS);
      p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 });
      p.drums(D, { fill: FILL });
    });
    S.part(SECT.B, (p) => { p.melody('lead', 'steel', 0.11); p.pattern('bass', 'pizz', 0.22, BASS); p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 }); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'marimba', 0.14, { top: true }); p.pattern('bass', 'pizz', 0.22, BASS); p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 }); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'steel', 0.11); p.pattern('bass', 'pizz', 0.22, BASS); p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 }); p.drums(D, { crash: 0.6, fill: FILL }); });
    return S.out({ drumV: 0.8 });
  }

  // 1-4. La Prairie la Nuit : la calypso de la Prairie, plus lente et tout doucement, comme une berceuse.
  // La mélodie au vibraphone, la marimba en écho, la contrebasse et la guitare en sourdine, et des grillons.
  function meadowNight() {
    const S = new Song({ bpm: 116 });
    const BASS = [[[0, 1.2, 'R'], [1.5, 1.2, 'F'], [3, 0.8, 'O']]];
    const STRUM = [[[0.5, 0.3, 'C'], [1.5, 0.3, 'C'], [2.5, 0.3, 'C'], [3.5, 0.3, 'C']]];
    const shaker = rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.25 : 0.4]);
    const D = [[[0, 'k', 0.45], [2, 'k', 0.35], [1.25, 'g', 0.8], ...shaker], [[0, 'k', 0.45], [2, 'k', 0.35], [3.25, 'g', 0.6], ...shaker]];
    const base = (p) => {
      p.pattern('bass', 'upright', 0.13, BASS);
      p.pattern('strum', 'guitar', 0.022, STRUM, { low: 57 });
      p.drums(D);
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'vibes', 0.1); p.pattern('bass', 'upright', 0.13, BASS); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'vibes', 0.1); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'vibes', 0.1); p.melody('echo', 'marimba', 0.045, { delay: 0.75 }); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'steel', 0.075); base(p); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'glock', 0.055, { top: true }); p.melody('low', 'vibes', 0.06, { oct: -1, top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'vibes', 0.1); p.melody('echo', 'marimba', 0.045, { delay: 0.75 }); base(p); });
    return S.out({ drumV: 0.7 });
  }

  // 1-4. Le combat contre l'Épouvantail : la calypso de la Prairie en do mineur et plus vite, comme une danse
  // de squelettes : xylophone qui claque, orgue qui ricane sur les contretemps, pizzicati en 3+3+2, wood-blocks
  // et timbales ; au refrain, les cuivres reprennent la mélodie (et le xylophone répond en écho).
  function bossMeadow() {
    const S = new Song({ bpm: 168, mode: MINOR });
    const BASS = [[[0, 1.2, 'R'], [1.5, 1.2, 'F'], [3, 0.8, 'O']]];
    const STAB = [[[0.5, 0.2, 'C'], [1.5, 0.2, 'C'], [2.5, 0.2, 'C'], [3.5, 0.2, 'C']]];
    const D = [[[0, 'k'], [1.5, 'w', 0.8], [2, 'k'], [3, 'w'], [3.5, 'w', 0.7], ...rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.45 : 0.75])]];
    const FILL = [[0, 'k'], [1, 't'], [1.5, 't', 0.8], [2, 'm', 0.7], [2.5, 'm', 0.8], [3, 'm', 0.9], [3.5, 'm']];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.24, BASS);
      p.pattern('stab', 'organ', 0.03, STAB, { low: 55 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'marimba', 0.17); p.pattern('bass', 'pizz', 0.24, BASS); p.drums([[[0, 'm'], [2, 'm', 0.7], [3, 'w'], [3.5, 'w']]], { crash: 0.5 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.17); p.melody('low', 'organ', 0.045, { oct: -1, top: true }); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.17); p.melody('echo', 'glock', 0.04, { delay: 0.5, oct: 1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.13); p.melody('echo', 'marimba', 0.08, { delay: 0.5 }); base(p); p.drums(D, { crash: 0.6, fill: FILL }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'marimba', 0.17, { top: true }); p.melody('low', 'organ', 0.05, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    return S.out({ drumV: 0.75 });
  }

  // Stage de la Roulade : ska, ça roule ! La guitare et l'orgue tapent sur les contretemps (« skank »),
  // la contrebasse court en sautillant, les cuivres jouent la mélodie (le trombone en dessous),
  // la caisse claire claque sur le 2e et le 4e temps, et au milieu, le saxophone prend un solo.
  function ska() {
    const S = new Song({ bpm: 176, chordMap: { G7: 'G7', Ab: 'Ab', Bb: 'Bb7' } });
    const SKANK = [[[0.5, 0.16, 'C'], [1.5, 0.16, 'C'], [2.5, 0.16, 'C'], [3.5, 0.16, 'C']]];
    const BASS = [[[0, 0.45, 'R'], [1, 0.45, 'F'], [1.5, 0.4, 'O'], [2, 0.45, 'R'], [3, 0.45, 'F'], [3.5, 0.4, 'A']]];
    const hats = rep(4, (i) => [i + 0.5, 'h', 0.7]);
    const D = [[[0, 'k'], [1, 's', 0.7], [2, 'k', 0.8], [3, 's'], [3.5, 'k', 0.5], ...hats]];
    const FILL = [[0, 'k'], [1, 's', 0.7], [2, 's', 0.6], [2.5, 's', 0.7], [3, 't'], [3.5, 't', 0.9]];
    const base = (p) => {
      p.pattern('bass', 'upright', 0.16, BASS);
      p.pattern('skank', 'guitar', 0.05, SKANK, { low: 60 });
      p.pattern('organ', 'organ', 0.022, SKANK, { low: 55 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.2); base(p); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2); p.melody('bone', 'brass', 0.09, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('sax', 'reed', 0.12, { top: true }); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'brass', 0.2, { top: true }); p.melody('bone', 'brass', 0.09, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.2); p.melody('sax', 'reed', 0.05, { oct: -1, top: true }); base(p); p.drums(D, { crash: 0.6, fill: FILL }); });
    return S.out({ drumV: 0.85 });
  }

  // 2. La Forêt des Épines : do mineur, en 12/8, flûte et harpe, entrées en canon (fugato) à la clarinette.
  function forest() {
    const S = new Song({ bpm: 88, warp: swing(2 / 3), mode: MINOR });
    const T = 1 / 3;
    const HARP = [[0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 2].map((x, k) => [k * T, 0.6, 'a' + x])];
    const BASS = [[[0, 0.95, 'R'], [1, 0.95, '5L'], [2, 0.95, 'R'], [3, 0.6, '5L'], [3 + 2 * T, T, 'R', 0.8]]];
    const D = [[[0, 'k', 0.5], [1, 'r', 0.7], [2, 'k', 0.4], [3, 'r', 0.7], ...rep(12, (i) => [i * T, 'x', i % 3 ? 0.35 : 0.6])]];
    const base = (p) => {
      p.pattern('harp', 'harp', 0.037, HARP, { low: 55 });
      p.pattern('bass', 'upright', 0.15, BASS);
      p.drums(D);
    };
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.11); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.11); p.melody('canon', 'reed', 0.05, { delay: 2, oct: -1, top: true }); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'reed', 0.1, { top: true }); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'flute', 0.11); p.melody('canon', 'reed', 0.05, { delay: 4, oct: -1, top: true }); base(p); });
    return S.out({ drumV: 1.1 });
  }

  // 2-4. Dans le Vieux Chêne : la Forêt (do mineur, en 12/8), mais dans le bois du tronc creux : la mélodie au
  // marimba, la flûte lui répond en écho tout là-haut (comme dans un tronc qui résonne), la harpe en arpèges,
  // les pizzicati, et des wood-blocks qui toquent comme un pic-vert.
  function forestOak() {
    const S = new Song({ bpm: 92, warp: swing(2 / 3), mode: MINOR });
    const T = 1 / 3;
    const HARP = [[0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 2].map((x, k) => [k * T, 0.6, 'a' + x])];
    const BASS = [[[0, 0.95, 'R'], [1, 0.95, '5L'], [2, 0.95, 'R'], [3, 0.6, '5L'], [3 + 2 * T, T, 'R', 0.8]]];
    const D = [[[0, 'k', 0.5], [1, 'w', 0.55], [2, 'k', 0.4], [3, 'w', 0.65], [3 + 2 * T, 'w', 0.4], ...rep(12, (i) => [i * T, 'x', i % 3 ? 0.22 : 0.4])]];
    const base = (p) => {
      p.pattern('harp', 'harp', 0.034, HARP, { low: 55 });
      p.pattern('bass', 'pizz', 0.17, BASS);
      p.drums(D);
    };
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.14); p.melody('echo', 'flute', 0.035, { delay: 0.75, oct: 1, top: true }); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.14); p.melody('canon', 'reed', 0.045, { delay: 2, oct: -1, top: true }); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'flute', 0.1, { top: true }); p.melody('echo', 'marimba', 0.05, { delay: 0.75 }); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'marimba', 0.14); p.melody('echo', 'flute', 0.035, { delay: 0.75, oct: 1, top: true }); base(p); });
    return S.out({ drumV: 1 });
  }

  // 2-4. Le combat contre Pépé Chêne et Ronchon : une marche grognonne sur la pointe des pieds, comme celle du
  // vieux roi de la montagne (Grieg). La Forêt en do mineur, mais en 4/4 bien carré : la mélodie au basson, tout
  // en staccato, doublée aux pizzicati ; le tuba et les timbales marquent le pas lourd du vieux roi, les wood-blocks
  // toquent comme des glands qui tombent ; au refrain, les cordes et les cuivres s'emportent (Pépé Chêne se fâche),
  // puis le glockenspiel revient en haut, tout léger.
  function bossForest() {
    const S = new Song({ bpm: 150, mode: MINOR });
    const OOM = [[[0, 0.4, 'R'], [1, 0.3, '5L', 0.6], [2, 0.4, 'R'], [3, 0.3, '5L', 0.6]]];
    const STEP2 = [[[0, 't'], [2, 't', 0.75]]];
    const TOC = [[[0, 't'], [1, 'w', 0.5], [2, 't', 0.75], [2.5, 'w', 0.35], [3, 'w', 0.6], [3.5, 'w', 0.45]]];
    const MARCH = [[[0, 'k', 0.6], [0, 't'], [1, 's', 0.4], [2, 't', 0.8], [3, 's', 0.5], [3.5, 'w', 0.4], ...rep(4, (i) => [i + 0.5, 'x', 0.3])]];
    const FILL = [[0, 't'], [1, 't', 0.7], [1.5, 't', 0.8], [2, 't', 0.9], [2.5, 's', 0.55], [3, 's', 0.65], [3.25, 's', 0.75], [3.5, 's', 0.85], [3.75, 's']];
    const base = (p) => p.pattern('bass', 'tuba', 0.16, OOM);
    const tiptoe = (p, oct) => {
      p.melody('lead', 'reed', 0.12, { oct, gate: 0.45 });
      p.melody('pizz', 'pizz', 0.13, { oct: oct + 1, gate: 0.4, top: true });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'reed', 0.12, { oct: -1, gate: 0.45 }); base(p); p.drums(STEP2); });
    S.part(SECT.A, (p) => { tiptoe(p, -1); base(p); p.drums(TOC); });
    S.part(SECT.A, (p) => { tiptoe(p, 0); base(p); p.drums(MARCH, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'strings', 0.075); p.melody('brass', 'brass', 0.09, { oct: -1, top: true }); base(p); p.drums(MARCH, { crash: 0.6 }); });
    S.part(SECT.D, (p) => { tiptoe(p, 0); p.melody('glock', 'glock', 0.05, { oct: 1, top: true }); base(p); p.drums(TOC, { fill: FILL }); });
    return S.out({ drumV: 0.8 });
  }

  // Stage du Super Saut : bossa nova, accords de jazz (septièmes, neuvièmes), vibraphone et piano électrique.
  function bossa() {
    const S = new Song({
      bpm: 128,
      chordMap: { C: 'Cmaj7', F: 'Fmaj7', G: 'G9', G7: 'G9', Ab: 'Abmaj7', Bb: 'Bb7' },
    });
    const BASS = [[[0, 1.4, 'R'], [1.5, 0.45, '5L'], [2, 1.4, '5L'], [3.5, 0.45, 'R']]];
    const COMP = [[[0, 0.45, 'G'], [1.5, 0.45, 'G'], [3, 0.45, 'G']], [[1, 0.45, 'G'], [2.5, 0.9, 'G']]];
    const shaker = rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.45 : 0.75]);
    const D = [
      [[0, 'k', 0.6], [1.5, 'k', 0.4], [2, 'k', 0.5], [3.5, 'k', 0.4], [0, 'r'], [1.5, 'r'], [3, 'r'], ...shaker],
      [[0, 'k', 0.6], [1.5, 'k', 0.4], [2, 'k', 0.5], [3.5, 'k', 0.4], [1, 'r'], [2.5, 'r'], ...shaker],
    ];
    const base = (p) => {
      p.pattern('bass', 'upright', 0.14, BASS);
      p.pattern('comp', 'epiano', 0.036, COMP, { low: 52 });
      p.drums(D);
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'vibes', 0.115); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'vibes', 0.115); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.11, { top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'vibes', 0.115); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'flute', 0.11, { top: true }); p.melody('lead2', 'vibes', 0.055, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.9 });
  }

  // 3. La Vallée des Orages : do mineur, rapide, arpèges électriques en doubles croches,
  // basse en pédale… et dans la 2e partie, la mélodie passe à la basse.
  function storm() {
    const S = new Song({ bpm: 188, mode: MINOR });
    const ARP = [rep(16, (k) => [k * 0.25, 0.22, 'a' + [0, 1, 2, 3, 2, 1, 2, 3][k % 8]])];
    const PEDAL = [rep(8, (k) => [k * 0.5, 0.45, k % 2 ? 'O' : 'R'])];
    const ROOTS = [[[0, 1.9, 'R'], [2, 1.9, 'R']]];
    const PAD = [[[0, 3.9, 'C']]];
    const hats = rep(8, (i) => [i * 0.5, 'h', i % 2 ? 0.5 : 0.8]);
    const D = [[[0, 'k'], [1, 's'], [1.75, 'k', 0.7], [2, 'k'], [2.5, 'k', 0.6], [3, 's'], ...hats]];
    const FILL = [[0, 'k'], [1, 's'], [2, 's', 0.7], [2.25, 's', 0.6], [2.5, 't'], [2.75, 't', 0.8], [3, 's'], [3.25, 's', 0.8], [3.5, 's', 0.9], [3.75, 's']];
    S.part(SECT.I, (p) => { p.melody('lead', 'saw', 0.22); p.pattern('bass', 'synbass', 0.13, PEDAL); p.drums(D, { fill: FILL, crash: true }); p.hit(0, 'n', 0.9); });
    S.part(SECT.A, (p) => { p.melody('lead', 'saw', 0.22); p.pattern('arp', 'pluck', 0.06, ARP, { low: 60 }); p.pattern('bass', 'synbass', 0.13, PEDAL); p.drums(D, { crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'saw', 0.22); p.pattern('arp', 'pluck', 0.06, ARP, { low: 60 }); p.pattern('bass', 'synbass', 0.13, PEDAL); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'saw', 0.22); p.pattern('arp', 'pluck', 0.06, ARP, { low: 60 }); p.pattern('bass', 'synbass', 0.13, PEDAL); p.drums(D, { crash: true }); });
    S.part(SECT.B, (p) => {
      p.melody('bassmel', 'synbass', 0.17, { oct: -2, top: true });
      p.pattern('arp', 'pluck', 0.06, ARP, { low: 67 });
      p.pattern('pad', 'strings', 0.045, PAD, { low: 60 });
      p.drums(D, { fill: FILL, crash: true });
      p.hit(0, 'n', 0.7);
    });
    S.part(SECT.C, (p) => { p.melody('lead', 'saw', 0.22); p.pattern('arp', 'pluck', 0.06, ARP, { low: 60 }); p.pattern('bass', 'synbass', 0.13, ROOTS); p.drums(D, { fill: FILL, crash: true }); });
    return S.out({ drumV: 0.6 });
  }

  // 3-4. Le Phare sur la Falaise : la Vallée (do mineur), un peu moins vite ; la mélodie aux cuivres, comme une corne
  // de brume, et une cloche de bouée qui lui répond en écho (le glockenspiel, tout en haut) ; les arpèges électriques
  // de l'orage, la basse en pédale, et des cordes en tenue qui roulent comme la mer. Au milieu, la mélodie passe à la
  // basse, comme dans la Vallée.
  function stormLighthouse() {
    const S = new Song({ bpm: 172, mode: MINOR });
    const ARP = [rep(16, (k) => [k * 0.25, 0.22, 'a' + [0, 1, 2, 3, 2, 1, 2, 3][k % 8]])];
    const PEDAL = [rep(8, (k) => [k * 0.5, 0.45, k % 2 ? 'O' : 'R'])];
    const PAD = [[[0, 3.9, 'C']]];
    const hats = rep(8, (i) => [i * 0.5, 'h', i % 2 ? 0.45 : 0.7]);
    const D = [[[0, 'k'], [1, 's'], [2, 'k'], [2.5, 'k', 0.6], [3, 's'], ...hats]];
    const FILL = [[0, 'k'], [1, 's'], [2, 's', 0.7], [2.25, 's', 0.6], [2.5, 't'], [2.75, 't', 0.8], [3, 's'], [3.25, 's', 0.8], [3.5, 's', 0.9], [3.75, 's']];
    const base = (p) => {
      p.pattern('arp', 'pluck', 0.05, ARP, { low: 60 });
      p.pattern('bass', 'synbass', 0.12, PEDAL);
      p.pattern('pad', 'strings', 0.03, PAD, { low: 55 });
    };
    const bell = (p) => p.melody('bell', 'glock', 0.05, { delay: 0.5, oct: 1, top: true });
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.14); p.pattern('bass', 'synbass', 0.12, PEDAL); p.drums(D, { fill: FILL, crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.14); bell(p); base(p); p.drums(D, { crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.14); bell(p); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'saw', 0.17); bell(p); base(p); p.drums(D, { crash: true }); });
    S.part(SECT.B, (p) => {
      p.melody('bassmel', 'synbass', 0.16, { oct: -2, top: true });
      p.pattern('arp', 'pluck', 0.05, ARP, { low: 67 });
      p.pattern('pad', 'strings', 0.04, PAD, { low: 60 });
      p.drums(D, { fill: FILL, crash: true });
    });
    S.part(SECT.C, (p) => { p.melody('lead', 'brass', 0.14); bell(p); base(p); p.drums(D, { fill: FILL, crash: true }); });
    return S.out({ drumV: 0.55 });
  }

  // 3-4. Le combat contre Bourrasque : une tarentelle, qui tourne comme sa toupie ! La Vallée en do mineur, mais en
  // 12/8 et à toute allure : la mélodie à l'accordéon, la guitare qui gratte ses accords sur les deux dernières croches
  // de chaque temps (oum-pa-pa), la contrebasse qui sautille, et le tambourin qui secoue ses grelots. Au refrain, les
  // cordes tourbillonnent par-dessus, avec un grand coup de vent ; à la fin, le glockenspiel, comme des grêlons.
  function bossStorm() {
    const S = new Song({ bpm: 138, warp: swing(2 / 3), mode: MINOR });
    const T = 1 / 3;
    const OOMPA = [rep(4, (b) => [[b, 0.3, b % 2 ? '5L' : 'R'], [b + T, 0.18, 'C', 0.55], [b + 2 * T, 0.18, 'C', 0.7]]).flat()];
    const tamb = rep(12, (i) => [i * T, 'y', i % 3 === 0 ? 0.75 : i % 3 === 1 ? 0.3 : 0.45]);
    const D = [[[0, 'k', 0.8], [2, 'k', 0.6], [1 + 2 * T, 'w', 0.5], [3 + 2 * T, 'w', 0.6], ...tamb]];
    const FILL = [[0, 'k'], [1, 't', 0.7], [1 + T, 't', 0.75], [1 + 2 * T, 't', 0.8], [2, 's', 0.6], [2 + T, 's', 0.7], [2 + 2 * T, 's', 0.8], [3, 's', 0.9], [3 + T, 's'], [3 + 2 * T, 'k']];
    const base = (p) => {
      p.pattern('bass', 'upright', 0.17, OOMPA.map((bar) => bar.filter(([, , w]) => w !== 'C')));
      p.pattern('strum', 'guitar', 0.045, OOMPA.map((bar) => bar.filter(([, , w]) => w === 'C')), { low: 57 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'accordion', 0.075); base(p); p.drums(D, { crash: 0.5 }); p.hit(0, 'n', 0.6); });
    S.part(SECT.A, (p) => { p.melody('lead', 'accordion', 0.075); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'accordion', 0.075); p.melody('mando', 'pizz', 0.1, { oct: 1, top: true, gate: 0.5 }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => {
      p.melody('lead', 'strings', 0.07);
      p.melody('acc', 'accordion', 0.05, { oct: -1, top: true });
      base(p);
      p.drums(D, { crash: 0.7, fill: FILL });
      p.hit(0, 'n', 0.7);
    });
    S.part(SECT.C2, (p) => { p.melody('lead', 'accordion', 0.075, { top: true }); p.melody('hail', 'glock', 0.045, { oct: 1, top: true, delay: T }); base(p); p.drums(D, { fill: FILL }); });
    return S.out({ drumV: 0.7 });
  }

  // 4. Les Pentes du Volcan : valse à 3/4 en mode lydien (fa♯), accordéon, tuba « oum-pa-pa » et glockenspiel.
  function mountain() {
    const S = new Song({ bpm: 172, meter: 3, warp: waltz, mode: LYD, modeChords: false, chordMap: { F: 'D', G7: 'Gmaj7', Bb: 'Bb', Db: 'Db' } });
    const OOM = [[[0, 0.9, 'R']], [[0, 0.9, '5L']]];
    const PAH = [[[1, 0.35, 'C'], [2, 0.35, 'C']]];
    const D = [[[0, 'k', 0.55], [1, 'h', 0.45], [2, 'h', 0.45]]];
    const base = (p) => {
      p.pattern('bass', 'tuba', 0.24, OOM);
      p.pattern('pah', 'accordion', 0.08, PAH, { low: 57 });
      p.drums(D);
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'accordion', 0.23); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'accordion', 0.23); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'accordion', 0.23); p.melody('glock', 'glock', 0.067, { oct: 1, top: true }); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'glock', 0.11, { top: true }); p.melody('low', 'accordion', 0.12, { oct: -1, top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'accordion', 0.23); base(p); });
    return S.out({ drumV: 0.9 });
  }

  // 4-3. Le Glacier Fumant : la même valse lydienne, un peu plus lente et toute givrée : la mélodie au célesta, le
  // glockenspiel en écho une octave plus haut (des glaçons qui tintent), la contrebasse en pizzicati sur le « oum », la
  // harpe sur les « pah-pah », et des charlestons tout légers ; à la reprise, l'accordéon revient tout doucement en
  // dessous.
  function mountainIce() {
    const S = new Song({ bpm: 156, meter: 3, warp: waltz, mode: LYD, modeChords: false, chordMap: { F: 'D', G7: 'Gmaj7', Bb: 'Bb', Db: 'Db' } });
    const OOM = [[[0, 0.9, 'R']], [[0, 0.9, '5L']]];
    const PAH = [[[1, 0.35, 'C'], [2, 0.35, 'C']]];
    const D = [[[0, 'k', 0.4], [1, 'h', 0.35], [1.5, 'h', 0.2], [2, 'h', 0.35]]];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.2, OOM);
      p.pattern('pah', 'harp', 0.06, PAH, { low: 60 });
      p.drums(D);
    };
    const echo = (p) => p.melody('echo', 'glock', 0.04, { delay: 0.5, oct: 1, top: true });
    S.part(SECT.I, (p) => { p.melody('lead', 'celesta', 0.2); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'celesta', 0.2); echo(p); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'celesta', 0.2); p.melody('low', 'accordion', 0.07, { oct: -1, top: true }); echo(p); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'glock', 0.1, { top: true }); p.melody('low', 'celesta', 0.12, { oct: -1, top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'celesta', 0.2); echo(p); base(p); });
    return S.out({ drumV: 0.6 });
  }

  // 4-4. Le Bord du Cratère : la même valse lydienne, mais plus vite, et qui gronde comme le volcan : la mélodie aux
  // cuivres, le tuba doublé par la basse électrique sur le « oum », l'orgue sur les « pah-pah », et les timbales (les
  // toms) qui roulent à chaque fin de phrase ; des cordes en tenue tout du long, comme la fumée. Au refrain, la mélodie
  // passe à l'accordéon, avec le glockenspiel en écho (les braises qui crépitent).
  function mountainCrater() {
    const S = new Song({ bpm: 184, meter: 3, warp: waltz, mode: LYD, modeChords: false, chordMap: { F: 'D', G7: 'Gmaj7', Bb: 'Bb', Db: 'Db' } });
    const OOM = [[[0, 0.9, 'R']], [[0, 0.9, '5L']]];
    const PAH = [[[1, 0.35, 'C'], [2, 0.35, 'C']]];
    const PAD = [[[0, 2.9, 'C']]];
    const D = [[[0, 'k', 0.7], [1, 'h', 0.4], [2, 'h', 0.4]]];
    const FILL = [[0, 'k'], [1, 't', 0.7], [1.5, 't', 0.8], [2, 't', 0.9], [2.5, 't']];
    const base = (p) => {
      p.pattern('bass', 'tuba', 0.22, OOM);
      p.pattern('low', 'synbass', 0.07, OOM);
      p.pattern('pah', 'organ', 0.045, PAH, { low: 57 });
      p.pattern('pad', 'strings', 0.03, PAD, { low: 55 });
      p.drums(D, { fill: FILL });
    };
    const echo = (p) => p.melody('echo', 'glock', 0.045, { delay: 0.5, oct: 1, top: true });
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.15); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.15); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.15); echo(p); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'accordion', 0.2); echo(p); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.15); p.melody('oct', 'accordion', 0.08, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.8 });
  }

  // 4-4. Le combat contre Maman Aigle : une grande chevauchée dans le ciel, comme un galop de chevaux ailés. La valse
  // du volcan redevient une marche en 4/4 qui galope (rythme pointé, en ré mineur), la mélodie au cor (les cuivres)
  // qui sonne la charge, les cordes qui galopent dessous (« ta-ta-tam », deux doubles croches et une croche), les
  // timbales sur les temps forts, et la harpe qui monte en glissando à la fin de chaque mesure, comme un grand coup
  // d'ailes. Au refrain, la flûte s'envole une octave plus haut (le cor en dessous) ; à la fin, le glockenspiel joue en
  // écho, tout doucement, comme une boîte à musique (la berceuse n'est pas loin).
  function bossEagle() {
    const S = new Song({ bpm: 144, warp: swing(0.75), mode: MINOR, key: 2 });
    const GALLOP = [rep(4, (b) => [[b, 0.18, 'C', 0.55], [b + 0.25, 0.18, 'C', 0.65], [b + 0.5, 0.4, 'C']]).flat()];
    const BASS = [[[0, 0.45, 'R'], [1, 0.45, '5L', 0.7], [2, 0.45, 'R'], [3, 0.45, 'O', 0.7]]];
    const WINGS = [[[3, 0.3, 'a0', 0.5], [3.125, 0.3, 'a1', 0.6], [3.25, 0.3, 'a2', 0.7], [3.375, 0.3, 'a3', 0.8], [3.5, 0.3, 'a4', 0.9], [3.625, 0.4, 'a5']]];
    const D = [[[0, 'm', 0.8], [0, 'k', 0.5], [1, 's', 0.35], [2, 'm', 0.6], [3, 's', 0.45], [3.5, 's', 0.25], [3.75, 's', 0.3]]];
    const FILL = [[0, 'm'], [1, 'm', 0.7], [1.5, 'm', 0.75], [2, 'm', 0.8], [2.5, 'm', 0.85], [3, 'm', 0.9], [3.25, 'm'], [3.5, 'm'], [3.75, 'm']];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.2, BASS);
      p.pattern('gallop', 'strings', 0.03, GALLOP, { low: 57 });
      p.pattern('wings', 'harp', 0.05, WINGS, { low: 62 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.16); p.pattern('bass', 'pizz', 0.2, BASS); p.drums([[[0, 'm'], [2, 'm', 0.7]]], { crash: 0.5 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.16); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.16); p.melody('low', 'strings', 0.05, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.C, (p) => { p.melody('lead', 'flute', 0.16, { oct: 1, top: true }); p.melody('horn', 'brass', 0.08, { oct: -1, top: true }); base(p); p.drums(D, { crash: 0.6, fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.16); p.melody('box', 'glock', 0.045, { delay: 0.5, oct: 1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    return S.out({ drumV: 0.7 });
  }

  // Stage de la Moustache-Grappin : jazz swing (on se balance !), walking bass, ride, trompette bouchée,
  // accords de jazz avec substitution de triton (sol7 → ré♭7).
  function swingJazz() {
    const S = new Song({
      bpm: 168,
      warp: swing(2 / 3),
      chordMap: { C: 'C6', F: 'F7', G: 'G7', G7: 'Db7', Ab: 'Ab7', Bb: 'Bb7', Db: 'Db7' },
    });
    const T = 2 / 3;
    const WALK = [[[0, 0.9, 'R'], [1, 0.9, 'W1'], [2, 0.9, 'W2'], [3, 0.9, 'A']]];
    const COMP = [[[0, 0.45, 'G'], [1 + T, 0.3, 'G']], [[1, 0.3, 'G', 0.8], [2 + T, 0.6, 'G']]];
    const D = [[[0, 'y'], [1, 'y'], [1 + T, 'y', 0.55], [2, 'y'], [3, 'y'], [3 + T, 'y', 0.55], [1, 'h', 0.6], [3, 'h', 0.6], [0, 'k', 0.3], [2, 'k', 0.25], [3 + T, 'b', 0.5]]];
    const FILL = [[0, 'y'], [1, 's', 0.5], [1 + T, 's', 0.6], [2, 'y'], [2 + T, 's', 0.7], [3, 's'], [3 + T, 'k', 0.8]];
    const base = (p) => {
      p.pattern('bass', 'upright', 0.13, WALK);
      p.pattern('comp', 'epiano', 0.04, COMP, { low: 53 });
    };
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.23); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.23); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.23); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'vibes', 0.09); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.23); base(p); p.drums(D, { crash: 0.5, fill: FILL }); });
    return S.out({ drumV: 1.2 });
  }

  // Stage du Bocal à éclairs : funk, tout électrique ! Grosse caisse et caisse claire bien carrées avec des notes
  // fantômes, charleston en doubles croches ; basse « slap » qui saute d'octave en doubles croches, clavinet qui
  // gratte des petits accords de neuvième sur les contretemps, la mélodie aux cuivres tout en staccato (comme une
  // section de cuivres de funk), et le saxophone au milieu.
  function funk() {
    const S = new Song({
      bpm: 110,
      chordMap: { C: 'C9', F: 'F9', G: 'G9', G7: 'G9', Ab: 'Ab9', Bb: 'Bb9', Db: 'Db9' },
    });
    const SLAP = [[[0, 0.2, 'R'], [0.5, 0.12, 'O', 0.75], [0.75, 0.2, 'R', 0.8], [1.5, 0.12, 'O'], [2, 0.2, 'R'], [2.75, 0.12, 'F', 0.7], [3, 0.12, 'O'], [3.5, 0.2, 'A', 0.85]]];
    const CLAV = [
      [[0.25, 0.1, 'G'], [0.75, 0.1, 'G', 0.6], [1.25, 0.1, 'G'], [1.75, 0.1, 'G', 0.55], [2.25, 0.1, 'G'], [2.5, 0.1, 'G', 0.5], [3.25, 0.1, 'G'], [3.75, 0.1, 'G', 0.6]],
      [[0.25, 0.1, 'G'], [0.75, 0.1, 'G', 0.6], [1.5, 0.1, 'G', 0.7], [2.25, 0.1, 'G'], [2.75, 0.1, 'G', 0.55], [3.25, 0.1, 'G'], [3.5, 0.1, 'G', 0.5]],
    ];
    const hats = rep(16, (i) => [i * 0.25, 'h', i % 2 ? 0.32 : 0.62]);
    const D = [[[0, 'k'], [0.75, 'k', 0.55], [1, 's'], [1.75, 's', 0.22], [2.5, 'k', 0.8], [3, 's'], [3.25, 's', 0.25], [3.75, 'k', 0.45], [3.5, 'o', 0.5], ...hats]];
    const FILL = [[0, 'k'], [1, 's'], [1.75, 's', 0.4], [2, 's', 0.6], [2.25, 's', 0.65], [2.5, 's', 0.7], [2.75, 't', 0.8], [3, 't'], [3.25, 's', 0.8], [3.5, 's', 0.9], [3.75, 's']];
    const base = (p) => {
      p.pattern('bass', 'synbass', 0.15, SLAP);
      p.pattern('clav', 'pluck', 0.05, CLAV, { low: 58 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.2, { gate: 0.55 }); base(p); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2, { gate: 0.55 }); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2, { gate: 0.55 }); p.melody('bone', 'brass', 0.08, { oct: -1, top: true, gate: 0.55 }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('sax', 'reed', 0.12, { top: true }); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'brass', 0.2, { top: true, gate: 0.55 }); p.melody('sax', 'reed', 0.05, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.2, { gate: 0.55 }); p.melody('bone', 'brass', 0.08, { oct: -1, top: true, gate: 0.55 }); base(p); p.drums(D, { crash: 0.6, fill: FILL }); });
    return S.out({ drumV: 0.8 });
  }

  // Stage de la Bulle de Savon : une barcarolle (la chanson des bateliers, qui berce comme une barque sur l'eau), lente et
  // en rythme ternaire : on flotte comme une bulle. La mélodie à la boîte à musique (le célesta), la harpe qui monte et
  // redescend en arpèges comme une vague, la contrebasse en pizzicati, et des accords tout doux (septièmes et neuvièmes,
  // comme les reflets de toutes les couleurs sur une bulle). Le shaker murmure, et le wood-block fait « plop » de temps en
  // temps, comme une bulle qui éclate. À la reprise, la flûte chante, avec le vibraphone en écho ; au refrain, le
  // vibraphone prend la mélodie, et le glockenspiel scintille une octave plus haut.
  function barcarolle() {
    const S = new Song({
      bpm: 92,
      warp: swing(2 / 3),
      chordMap: { C: 'Cmaj9', F: 'Fmaj7', G: 'G6', G7: 'G9', Ab: 'Abmaj7', Bb: 'Bb6', Db: 'Dbmaj7' },
    });
    const ROCK = [[[0, 0.45, 'a0'], [0.5, 0.45, 'a1'], [1, 0.45, 'a2'], [1.5, 0.45, 'a3'], [2, 0.45, 'a4'], [2.5, 0.45, 'a3'], [3, 0.45, 'a2'], [3.5, 0.45, 'a1']]];
    const BASS = [[[0, 0.9, 'R'], [2, 0.9, 'F', 0.8]]];
    const PAD = [[[0, 3.9, 'G']]];
    const D = [[...rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.25 : 0.45]), [0, 'k', 0.3], [2, 'k', 0.2]], [...rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.25 : 0.45]), [0, 'k', 0.3], [3.5, 'w', 0.35]]];
    const base = (p) => {
      p.pattern('harp', 'harp', 0.07, ROCK, { low: 52 });
      p.pattern('bass', 'pizz', 0.17, BASS);
      p.pattern('pad', 'strings', 0.028, PAD, { low: 57 });
      p.drums(D);
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'celesta', 0.2); p.pattern('harp', 'harp', 0.07, ROCK, { low: 52 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'celesta', 0.2); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.12); p.melody('echo', 'vibes', 0.05, { delay: 0.5, top: true }); base(p); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'vibes', 0.13, { top: true }); p.melody('high', 'glock', 0.035, { oct: 1, top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'celesta', 0.2); p.melody('low', 'flute', 0.06, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.6 });
  }

  // 5. Le Cœur du Volcan : marche épique en mineur, pédale d'orgue, timbales, cuivres et cordes.
  function volcano() {
    const S = new Song({ bpm: 128, mode: MINOR });
    const PEDAL = [[[0, 3.95, 'P']]];
    const ROOTS = [[[0, 1.9, 'R'], [2, 1.9, 'R']]];
    const PAD = [[[0, 3.95, 'C']]];
    const MARCH = [[[0, 'k'], [2, 'k'], [0, 'm', 0.8], [2, 'm', 0.6], [0.75, 's', 0.35], [1, 's', 0.8], [2.75, 's', 0.35], [3, 's', 0.9], [3.5, 's', 0.5], [3.75, 's', 0.4]]];
    const ROLL = rep(16, (i) => [i * 0.25, 'm', 0.35 + i * 0.04]);
    const base = (p, bass) => {
      p.pattern('bass', 'organ', 0.1, bass, { bassOct: 2 });
      p.pattern('pad', 'strings', 0.045, PAD, { low: 55 });
    };
    S.part(SECT.I, (p) => {
      p.melody('lead', 'brass', 0.24);
      p.melody('low', 'organ', 0.06, { oct: -1, top: true });
      p.pattern('bass', 'organ', 0.1, PEDAL, { bassOct: 2 });
      p.drums([ROLL], { crash: true });
    });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.24); base(p, PEDAL); p.drums(MARCH, { crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.24); p.melody('low', 'organ', 0.06, { oct: -1, top: true }); base(p, PEDAL); p.drums(MARCH, { fill: ROLL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.24); base(p, ROOTS); p.drums(MARCH, { crash: true, fill: ROLL }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'brass', 0.24); p.melody('low', 'organ', 0.06, { oct: -1, top: true }); base(p, ROOTS); p.drums(MARCH, { crash: true, fill: ROLL }); });
    return S.out({ drumV: 0.5 });
  }

  // 5-2. La Mine d'Obsidienne : la marche du Cœur du Volcan devient une chanson de mineurs, plus lente : la mélodie au
  // marimba (comme des pioches sur la pierre), le tuba une octave plus bas, la contrebasse en pizzicati sur les temps,
  // des coups d'enclume (le bloc) sur 2 et 4, et l'orgue tout doucement en pédale. Au refrain, les cuivres reprennent la
  // mélodie, avec le glockenspiel en écho (les éclats d'obsidienne qui brillent).
  function volcanoMine() {
    const S = new Song({ bpm: 112, mode: MINOR });
    const PEDAL = [[[0, 3.95, 'P']]];
    const STEPS = [[[0, 0.45, 'R'], [1, 0.45, '5L'], [2, 0.45, 'R'], [3, 0.45, '5L']]];
    const D = [[[0, 'k', 0.6], [2, 'k', 0.45], [1, 'b', 0.75], [3, 'b', 0.75], [1.5, 'h', 0.25], [3.5, 'h', 0.25]]];
    const FILL = [[0, 'k'], [1, 'b', 0.7], [1.5, 'b', 0.6], [2, 't', 0.8], [2.5, 't', 0.9], [3, 'b', 0.8], [3.5, 'b']];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.2, STEPS);
      p.pattern('pedal', 'organ', 0.04, PEDAL, { bassOct: 2 });
      p.drums(D, { fill: FILL });
    };
    const echo = (p) => p.melody('echo', 'glock', 0.04, { delay: 0.5, oct: 1, top: true });
    S.part(SECT.I, (p) => { p.melody('lead', 'marimba', 0.22); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.22); p.melody('low', 'tuba', 0.12, { oct: -1, top: true }); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'marimba', 0.22); p.melody('low', 'tuba', 0.12, { oct: -1, top: true }); echo(p); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.17); echo(p); base(p); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'marimba', 0.22); p.melody('oct', 'brass', 0.1, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.6 });
  }

  // 5-3. Le Piano de Basalte : la marche du Cœur du Volcan passe en majeur et devient un morceau de piano. Tout y est
  // en do majeur, comme les notes des touches de basalte (quand Malice saute dessus, elles chantent toujours juste
  // par-dessus) : les accords de la♭ et de si♭ du thème deviennent fa et sol, et les notes de la mélodie qui n'étaient
  // pas en do majeur (mi♭, la♭, si♭, ré♭, fa♯) remontent d'un demi-ton. La mélodie au piano, la main gauche qui monte et
  // redescend en arpèges (comme les touches qui font la vague), le célesta en écho ; au refrain, le glockenspiel monte
  // en arpège à chaque mesure, et les timbales grondent tout doucement.
  function volcanoPiano() {
    const S = new Song({ bpm: 116, chordMap: { Ab: 'F', Bb: 'G' }, mode: { 1: 2, 3: 4, 6: 7, 8: 9, 10: 11 } });
    const WAVE = [[[0, 0.45, 'a0'], [0.5, 0.45, 'a1'], [1, 0.45, 'a2'], [1.5, 0.45, 'a3'], [2, 0.45, 'a4'], [2.5, 0.45, 'a3'], [3, 0.45, 'a2'], [3.5, 0.45, 'a1']]];
    const BASS = [[[0, 1.9, 'R'], [2, 1.9, '5L']]];
    const SCALE = [rep(8, (i) => [i * 0.5, 0.4, 'a' + i, 0.6 + i * 0.05])];
    const D = [[[0, 'k', 0.45], [2, 'k', 0.35], [1, 'h', 0.2], [3, 'h', 0.25], [3.5, 'h', 0.15]]];
    const ROLL = rep(8, (i) => [i * 0.5, 'm', 0.3 + i * 0.06]);
    const base = (p) => {
      p.pattern('lh', 'piano', 0.07, WAVE, { low: 48 });
      p.pattern('bass', 'upright', 0.1, BASS);
      p.drums(D, { fill: ROLL });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'piano', 0.2); p.pattern('lh', 'piano', 0.07, WAVE, { low: 48 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'piano', 0.2); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'piano', 0.2); p.melody('echo', 'celesta', 0.05, { delay: 0.5, oct: 1, top: true }); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'piano', 0.2); p.pattern('scale', 'glock', 0.035, SCALE, { low: 72 }); base(p); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'piano', 0.2, { top: true }); p.melody('low', 'celesta', 0.05, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.5 });
  }

  // 5-4. La Chambre du Magma : la marche du Cœur du Volcan, tout au fond, au rythme des machines à vapeur du professeur.
  // Un peu plus lente et plus lourde : le tuba et la contrebasse font « tchou-tchou » en croches (les pistons), le
  // charleston siffle et souffle comme la vapeur (et la cymbale qui s'ouvre, pschhh, à chaque fin de mesure), l'orgue
  // tient la pédale de la grande chambre. La mélodie aux cuivres, l'accordéon (un harmonium un peu poussif, comme une
  // vieille machine) une octave plus bas ; au refrain, le glockenspiel tinte en écho comme les manomètres, et les
  // timbales grondent à chaque reprise.
  function volcanoMagma() {
    const S = new Song({ bpm: 118, mode: MINOR });
    const PEDAL = [[[0, 3.95, 'P']]];
    const PISTON = [rep(8, (i) => [i * 0.5, 0.3, i % 2 ? '5L' : 'R', i % 2 ? 0.7 : 1])];
    const D = [[[0, 'k', 0.6], [2, 'k', 0.5], [1, 's', 0.5], [3, 's', 0.55], ...rep(8, (i) => [i * 0.5 + 0.25, 'h', 0.22 + (i % 2) * 0.08]), [3.5, 'o', 0.35]]];
    const ROLL = [...rep(8, (i) => [i * 0.5, 'm', 0.3 + i * 0.06]), [3.5, 'o', 0.5]];
    const base = (p) => {
      p.pattern('piston', 'tuba', 0.13, PISTON);
      p.pattern('pedal', 'organ', 0.05, PEDAL, { bassOct: 2 });
      p.drums(D, { fill: ROLL });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.2); p.pattern('pedal', 'organ', 0.06, PEDAL, { bassOct: 2 }); p.drums([ROLL], { crash: 0.6 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.2); p.melody('low', 'accordion', 0.06, { oct: -1, top: true }); base(p); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.2); p.melody('echo', 'glock', 0.04, { delay: 0.5, oct: 1, top: true }); base(p); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'brass', 0.2, { top: true }); p.melody('low', 'accordion', 0.06, { oct: -1, top: true }); base(p); p.drums([[[0, 'm', 0.5]]], { crash: 0.5 }); });
    return S.out({ drumV: 0.55 });
  }

  // 5-4. Le combat contre le Professeur Fumerolle : la marche du Cœur du Volcan devient une machine à vapeur qui
  // s'emballe. Plus rapide, en ré mineur, en rythme « tchouf-tchouf » de locomotive (les croches pointées) : la mélodie au
  // calliope (l'orgue à vapeur des fêtes foraines, son instrument !), le tuba qui fait les pistons sur chaque temps, le
  // wood-block qui fait tic-tac comme ses engrenages, le charleston qui souffle comme la vapeur et la cymbale ouverte
  // (pschhh) à la fin de chaque mesure. Au refrain, les cuivres reprennent la mélodie avec le calliope une octave plus
  // haut ; à la fin, le glockenspiel joue en écho, comme les manomètres qui tintent.
  function bossFumerolle() {
    const S = new Song({ bpm: 152, warp: swing(0.75), mode: MINOR, key: 2 });
    const PISTON = [rep(4, (b) => [[b, 0.3, 'R'], [b + 0.5, 0.2, '5L', 0.7]]).flat()];
    const CHUG = [rep(4, (b) => [[b + 0.5, 0.22, 'C', 0.8]]).flat()];
    const D = [[[0, 'k', 0.7], [2, 'k', 0.6], [1, 's', 0.5], [3, 's', 0.55], ...rep(8, (i) => [i * 0.5 + 0.25, 'h', 0.2 + (i % 2) * 0.1]), ...rep(4, (i) => [i, 'w', 0.5]), [3.5, 'o', 0.4]]];
    const FILL = [[0, 'k'], [1, 'w'], [1.5, 'w'], [2, 'm', 0.6], [2.5, 'm', 0.7], [3, 'm', 0.8], [3.5, 'o', 0.6]];
    const base = (p) => {
      p.pattern('piston', 'tuba', 0.17, PISTON);
      p.pattern('chug', 'accordion', 0.035, CHUG, { low: 57 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'calliope', 0.09, { gate: 0.75 }); p.pattern('piston', 'tuba', 0.17, PISTON); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'calliope', 0.09, { gate: 0.75 }); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'calliope', 0.09, { gate: 0.75 }); p.melody('low', 'tuba', 0.08, { oct: -1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'brass', 0.17); p.melody('high', 'calliope', 0.05, { oct: 1, top: true, gate: 0.7 }); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'calliope', 0.09, { gate: 0.75 }); p.melody('echo', 'glock', 0.045, { delay: 0.5, oct: 1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    return S.out({ drumV: 0.6 });
  }

  // La grande fête, au bout du 5-4 (le bébé oiseau est sauvé !) : tous les amis de Malice sont là, et chacun a amené
  // son instrument. Une samba joyeuse en fa majeur, avec les claquements de mains, le shaker et le wood-block : la
  // fanfare de cuivres pour commencer, puis le steel drum de la Prairie (l'Épouvantail), l'accordéon de la Forêt (Pépé
  // Chêne), la flûte du vent (Bourrasque), les oiseaux qui sifflent (Maman Aigle et les aiglons) et le calliope du
  // professeur, avec le glockenspiel qui scintille comme les confettis.
  function fete() {
    const S = new Song({ bpm: 156, key: 5 });
    const BASS = [[[0, 0.7, 'R'], [1.5, 0.4, 'F', 0.8], [2, 0.7, 'O'], [3.5, 0.4, 'F', 0.8]]];
    const STRUM = [[[0.5, 0.25, 'C', 0.8], [1, 0.25, 'C', 0.6], [1.5, 0.25, 'C'], [2.5, 0.25, 'C', 0.8], [3, 0.25, 'C', 0.6], [3.5, 0.25, 'C']]];
    const D = [[[0, 'k', 0.7], [2, 'k', 0.6], [1, 'p', 0.6], [3, 'p', 0.6], ...rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.35 : 0.6]), [0.75, 'w', 0.5], [2.25, 'w', 0.5], [3.5, 'w', 0.6]]];
    const FILL = [[0, 'k'], [1, 'p'], [1.5, 'p', 0.8], [2, 's', 0.6], [2.5, 's', 0.7], [3, 's', 0.8], [3.5, 's']];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.2, BASS);
      p.pattern('strum', 'guitar', 0.04, STRUM, { low: 57 });
    };
    const birds = (p) => p.melody('birds', 'whistle', 0.04, { oct: 1, top: true, delay: 1, gate: 0.6 });
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.2); base(p); p.drums(D, { crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'steel', 0.12); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'accordion', 0.12); p.melody('glock', 'glock', 0.045, { oct: 1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.C, (p) => { p.melody('lead', 'flute', 0.13); birds(p); base(p); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.75 }); p.melody('glock', 'glock', 0.045, { oct: 1, top: true }); birds(p); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.2); p.melody('high', 'steel', 0.06, { oct: 1, top: true }); birds(p); base(p); p.drums(D, { crash: true, fill: FILL }); });
    return S.out({ drumV: 0.75 });
  }

  // Victoire : grande marche triomphale, un ton plus haut (ré majeur), avec la vraie fin du morceau.
  function victory() {
    const S = new Song({ bpm: 140, key: 2 });
    const OOM = [[[0, 0.9, 'R'], [2, 0.9, '5L']]];
    const PAH = [[[1, 0.4, 'C'], [3, 0.4, 'C']]];
    const D = [[[0, 'k'], [1, 's', 0.7], [2, 'k'], [3, 's', 0.7], [3.5, 's', 0.4], [3.75, 's', 0.5]]];
    const ROLL = [...rep(12, (i) => [i * 0.25, 's', 0.3 + i * 0.05]), [3, 'k'], [3, 'c']];
    const base = (p) => {
      p.pattern('bass', 'tuba', 0.2, OOM);
      p.pattern('pah', 'strings', 0.08, PAH, { low: 57 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'brass', 0.24); base(p); p.drums(D, { crash: true }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.24); p.melody('glock', 'glock', 0.055, { oct: 1, top: true }); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'brass', 0.24); base(p); p.drums(D, { fill: ROLL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'brass', 0.24); p.melody('glock', 'glock', 0.055, { oct: 1, top: true }); base(p); p.drums(D, { crash: true }); });
    S.part(SECT.END, (p) => { p.melody('lead', 'brass', 0.24); p.melody('glock', 'glock', 0.055, { oct: 1, top: true }); p.bassLine('bass', 'tuba', 0.2, { oct: -1 }); p.pattern('pad', 'strings', 0.048, [[[0, 3.9, 'C']]], { low: 57 }); p.drums([[[0, 'k'], [0, 'c', 0.7]]]); });
    return S.out({ drumV: 0.8 });
  }

  // Étoile : disco arc-en-ciel, grosse caisse sur chaque temps, basse qui saute d'octave.
  // La mélodie ne change pas, c'est le sol qui bouge sous ses pieds : d'abord les accords d'origine,
  // puis d'autres accords (si♭, la, sol), et la cadence de Mario (do → ré → mi) fait tout monter d'un ton.
  function star() {
    const S = new Song({ bpm: 168 });
    const THEME = ['s1', 's2', 's1', 's2'];
    const OCT = [rep(8, (k) => [k * 0.5, 0.4, k % 2 ? 'O' : 'R'])];
    const PAD = [[[0, 1.95, 'G'], [2, 1.95, 'G']]];
    const hats = rep(8, (i) => [i * 0.5, i % 2 ? 'o' : 'h', i % 2 ? 0.5 : 0.6]);
    const D = [[[0, 'k'], [1, 'k'], [2, 'k'], [3, 'k'], [1, 'p', 0.7], [3, 'p', 0.7], ...hats]];
    const FILL = [[0, 'k'], [1, 'k'], [1, 'p', 0.7], [2, 's', 0.5], [2.25, 's', 0.55], [2.5, 't', 0.7], [2.75, 't', 0.75], [3, 's', 0.7], [3.25, 's', 0.8], [3.5, 's', 0.9], [3.75, 's']];
    S.part(THEME, (p) => {
      p.melody('lead', 'pulse', 0.12, { gate: 0.6 });
      p.bassLine('bass', 'synbass', 0.15, { oct: -1, gate: 0.6 });
      p.drums(D, { crash: true });
    });
    S.part(THEME, (p) => {
      p.melody('lead', 'pluck', 0.1);
      p.pattern('bass', 'synbass', 0.13, OCT);
      p.pattern('pad', 'strings', 0.045, PAD, { low: 55 });
      p.drums(D, { fill: FILL });
    }, { chords: ['Bbmaj9', 'Am9', 'Gm11', 'Cmaj7 D9'] });
    S.part(THEME, (p) => {
      p.melody('lead', 'saw', 0.14, { gate: 0.6 });
      p.melody('glock', 'glock', 0.06, { oct: 1, top: true });
      p.pattern('bass', 'synbass', 0.13, OCT);
      p.pattern('pad', 'strings', 0.045, PAD, { low: 55 });
      p.drums(D, { crash: true, fill: FILL });
    }, { key: 2 });
    return S.out({ drumV: 0.7 });
  }

  // 6. La Grotte aux Cristaux : do mineur, lent et mystérieux (mais gentil). La mélodie au célesta
  // revient en écho, plus doucement, comme sous une voûte ; bourdon grave à l'orgue, gouttes d'eau.
  function cave() {
    const S = new Song({ bpm: 100, mode: MINOR });
    const DRONE = [[[0, 3.95, 'R']]];
    const PAD = [[[0, 3.95, 'C']]];
    const DRIPS = [
      [[0.75, 'd', 0.6], [2.5, 'd', 0.4]],
      [[1.5, 'd', 0.5], [3.25, 'd', 0.35], [3.5, 'd', 0.25], [0, 'm', 0.25]],
      [[0.5, 'd', 0.3], [2, 'd', 0.55]],
      [[1.25, 'd', 0.45], [2.75, 'd', 0.3], [3.75, 'd', 0.4]],
    ];
    const echo = (p, inst, v) => {
      p.melody('lead', inst, v);
      p.melody('echo', inst, v * 0.38, { delay: 0.75 });
    };
    const base = (p) => {
      p.pattern('drone', 'organ', 0.055, DRONE, { bassOct: 2 });
      p.pattern('pad', 'strings', 0.03, PAD, { low: 55 });
      p.drums(DRIPS);
    };
    S.part(SECT.I, (p) => { echo(p, 'celesta', 0.15); p.pattern('drone', 'organ', 0.055, DRONE, { bassOct: 2 }); p.drums(DRIPS); });
    S.part(SECT.A, (p) => { echo(p, 'celesta', 0.15); base(p); });
    S.part(SECT.A, (p) => { echo(p, 'celesta', 0.15); p.melody('low', 'harp', 0.06, { oct: -1, top: true }); base(p); });
    S.part(SECT.B, (p) => { echo(p, 'vibes', 0.1); base(p); });
    S.part(SECT.C, (p) => { echo(p, 'celesta', 0.15); p.melody('low', 'flute', 0.045, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.9 });
  }

  // 7. La Montagne des Nuages : ballade planante en fa majeur, flûte de pan, harpe en arpèges qui
  // ruissellent, nappes de cordes, accords « flottants » (septièmes et neuvièmes majeures) et carillon à vent.
  function sky() {
    const S = new Song({
      bpm: 112,
      key: 5,
      chordMap: { C: 'Cmaj9', F: 'Fmaj9', G7: 'G9', Ab: 'Abmaj7', Bb: 'Bbmaj7', Db: 'Dbmaj7' },
    });
    const ARP = [rep(8, (k) => [k * 0.5, 0.9, 'a' + [0, 2, 4, 1, 3, 5, 2, 4][k]])];
    const BASS = [[[0, 1.9, 'R'], [2, 1.9, 'F']]];
    const PAD = [[[0, 3.95, 'C']]];
    const CHIME = [[[3.5, 0.5, 'a3']], [], [[1.5, 0.5, 'a4'], [1.75, 0.5, 'a2']], []];
    const shaker = rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.3 : 0.5]);
    const D = [[[0, 'k', 0.4], [2.5, 'k', 0.3], [1, 'b', 0.6], [3, 'b', 0.6], ...shaker]];
    const base = (p) => {
      p.pattern('harp', 'harp', 0.034, ARP, { low: 53 });
      p.pattern('bass', 'upright', 0.12, BASS);
      p.pattern('pad', 'strings', 0.03, PAD, { low: 57 });
      p.pattern('chime', 'glock', 0.035, CHIME, { low: 76 });
      p.drums(D);
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'panflute', 0.12); p.pattern('harp', 'harp', 0.034, ARP, { low: 53 }); p.pattern('pad', 'strings', 0.03, PAD, { low: 57 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'panflute', 0.12); base(p); });
    S.part(SECT.A, (p) => { p.melody('lead', 'panflute', 0.12); p.melody('high', 'flute', 0.045, { oct: 1, top: true, delay: 0.5 }); base(p); });
    S.part(SECT.C, (p) => { p.melody('lead', 'glock', 0.09, { top: true }); p.melody('low', 'panflute', 0.07, { oct: -1, top: true }); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'panflute', 0.12); base(p); });
    S.part(SECT.D, (p) => { p.melody('lead', 'flute', 0.11, { top: true }); p.melody('low', 'panflute', 0.06, { oct: -1, top: true }); base(p); });
    return S.out({ drumV: 0.8 });
  }

  // 8. Le Monde des Bonbons : polka de fête foraine, rapide. Orgue de barbarie (calliope) qui tremblote,
  // tuba « oum-pa », glockenspiel qui double la mélodie, wood-blocks sur les contretemps.
  function candy() {
    const S = new Song({ bpm: 184 });
    const OOM = [[[0, 0.45, 'R'], [2, 0.45, '5L']]];
    const PAH = [[[1, 0.3, 'C'], [3, 0.3, 'C'], [3.5, 0.2, 'C', 0.6]]];
    const D = [[[0, 'k', 0.6], [2, 'k', 0.5], [1, 's', 0.35], [3, 's', 0.35], [0.5, 'w', 0.7], [1.5, 'w', 0.5], [2.5, 'w', 0.7], [3.5, 'w', 0.5]]];
    const FILL = [[0, 'k'], [1, 'w'], [1.5, 'w', 0.8], [2, 'w'], [2.5, 'w', 0.8], [3, 's', 0.6], [3.25, 's', 0.7], [3.5, 's', 0.8], [3.75, 's']];
    const base = (p) => {
      p.pattern('bass', 'tuba', 0.22, OOM);
      p.pattern('pah', 'calliope', 0.03, PAH, { low: 57 });
    };
    S.part(SECT.I, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.7 }); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.7 }); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.7 }); p.melody('glock', 'glock', 0.06, { oct: 1, top: true }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.B, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.7 }); base(p); p.drums(D, { crash: 0.5 }); });
    S.part(SECT.C2, (p) => { p.melody('lead', 'glock', 0.1, { top: true }); p.melody('low', 'calliope', 0.05, { oct: -1, top: true, gate: 0.7 }); base(p); p.drums(D, { fill: FILL }); });
    S.part(SECT.D, (p) => { p.melody('lead', 'calliope', 0.08, { gate: 0.7 }); p.melody('glock', 'glock', 0.06, { oct: 1, top: true }); base(p); p.drums(D, { crash: 0.5, fill: FILL }); });
    return S.out({ drumV: 0.8 });
  }

  // Grande fin : la famille oiseau ! Chanson joyeuse en mi majeur, flûte et guitare, et les oisillons
  // répondent à chaque phrase en sifflant (avec des trilles), un temps plus tard et une octave plus haut.
  function family() {
    const S = new Song({ bpm: 132, key: 4 });
    const BASS = [[[0, 0.9, 'R'], [1, 0.9, 'F'], [2, 0.9, 'O'], [3, 0.9, 'F']]];
    const STRUM = [[[0, 0.4, 'C'], [1.5, 0.3, 'C', 0.7], [2, 0.4, 'C'], [3, 0.3, 'C', 0.7], [3.5, 0.3, 'C', 0.6]]];
    const shaker = rep(8, (i) => [i * 0.5, 'x', i % 2 ? 0.35 : 0.6]);
    const D = [[[0, 'k', 0.7], [1, 'p', 0.5], [2, 'k', 0.6], [3, 'p', 0.5], ...shaker]];
    const base = (p) => {
      p.pattern('bass', 'pizz', 0.2, BASS);
      p.pattern('strum', 'guitar', 0.04, STRUM, { low: 55 });
    };
    const birds = (p) => p.melody('birds', 'whistle', 0.045, { oct: 1, top: true, delay: 1, gate: 0.6 });
    S.part(SECT.I, (p) => { p.melody('lead', 'flute', 0.12); birds(p); base(p); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.12); birds(p); base(p); p.drums(D); });
    S.part(SECT.A, (p) => { p.melody('lead', 'flute', 0.12); p.melody('glock', 'glock', 0.05, { oct: 1, top: true }); birds(p); base(p); p.drums(D); });
    S.part(SECT.D, (p) => { p.melody('lead', 'flute', 0.12); birds(p); base(p); p.drums(D, { crash: 0.6 }); });
    S.part(SECT.END, (p) => {
      p.melody('lead', 'flute', 0.12);
      p.melody('birds', 'whistle', 0.05, { oct: 1, top: true, gate: 0.6 });
      p.bassLine('bass', 'pizz', 0.2, { oct: -1 });
      p.pattern('pad', 'strings', 0.045, [[[0, 3.9, 'C']]], { low: 57 });
      p.drums([[[0, 'k'], [0, 'c', 0.6]]]);
    });
    return S.out({ drumV: 0.8 });
  }

  const SONGS = {
    title: title(),
    meadow: meadow(),
    'meadow-night': meadowNight(),
    'boss-prairie': bossMeadow(),
    'badge-roulade': ska(),
    forest: forest(),
    'forest-oak': forestOak(),
    'boss-foret': bossForest(),
    'badge-saut': bossa(),
    storm: storm(),
    'storm-phare': stormLighthouse(),
    'boss-orage': bossStorm(),
    'badge-bocal': funk(),
    mountain: mountain(),
    'mountain-glace': mountainIce(),
    'mountain-cratere': mountainCrater(),
    'boss-aigle': bossEagle(),
    'badge-grappin': swingJazz(),
    volcano: volcano(),
    'volcano-mine': volcanoMine(),
    'volcano-piano': volcanoPiano(),
    'volcano-magma': volcanoMagma(),
    'boss-fumerolle': bossFumerolle(),
    'badge-bulle': barcarolle(),
    fete: fete(),
    victory: victory(),
    cave: cave(),
    sky: sky(),
    candy: candy(),
    family: family(),
    star: star(),
  };
  Object.keys(SONGS).forEach((name) => Sound.defineSong(name, SONGS[name]));

  return { SONGS, BARS, PARSED };
})();
