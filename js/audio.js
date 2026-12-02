'use strict';

// Sons et musiques fabriqués directement par le navigateur (Web Audio), sans fichier à télécharger.
const Sound = (() => {
  let ac = null;
  let master = null;
  let musicBus = null;
  let instBus = null;
  let sfxBus = null;
  let noiseBuf = null;
  let muted = false;
  let musicOff = false; // la musique seule est coupée (les bruitages restent)
  let musicVol = 1;

  function ensure() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.8;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.connect(master);
    master.connect(ac.destination);
    // musique : les instruments passent par un filtre qui adoucit, les percussions non
    musicBus = ac.createGain();
    musicBus.gain.value = musicOff ? 0 : 0.55 * musicVol;
    musicBus.connect(comp);
    const soften = ac.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 5200;
    soften.connect(musicBus);
    instBus = ac.createGain();
    instBus.connect(soften);
    sfxBus = ac.createGain();
    sfxBus.gain.value = 0.9;
    sfxBus.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  // Les navigateurs n'autorisent le son qu'après un clic ou une touche.
  function unlock() {
    if (!ensure()) return;
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (wanted && !music) startSong(wanted);
  }

  function tone(o) {
    if (!ac || muted) return;
    const t0 = ac.currentTime + (o.delay || 0);
    const d = o.d || 0.15;
    const osc = ac.createOscillator();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.slide || d));
    if (o.vib) {
      const lfo = ac.createOscillator();
      const lg = ac.createGain();
      lfo.frequency.value = o.vib;
      lg.gain.value = o.vibDepth || 30;
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + d + 0.05);
    }
    const g = ac.createGain();
    const v = o.v == null ? 0.15 : o.v;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g);
    g.connect(o.bus || sfxBus);
    osc.start(t0);
    osc.stop(t0 + d + 0.05);
  }

  function noise(o) {
    if (!ac || muted) return;
    const t0 = ac.currentTime + (o.delay || 0);
    const d = o.d || 0.2;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filt = ac.createBiquadFilter();
    filt.type = o.filter || 'lowpass';
    filt.frequency.setValueAtTime(o.f || 1200, t0);
    if (o.f2) filt.frequency.exponentialRampToValueAtTime(o.f2, t0 + d);
    filt.Q.value = o.q || 1;
    const g = ac.createGain();
    const v = o.v == null ? 0.2 : o.v;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(filt);
    filt.connect(g);
    g.connect(o.bus || sfxBus);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + d + 0.05);
  }

  function arp(notes, opts) {
    notes.forEach((f, i) => tone(Object.assign({ f, delay: i * (opts.gap || 0.06) }, opts)));
  }

  const sfx = {
    jump() { tone({ type: 'square', f: 280, f2: 620, d: 0.16, v: 0.09 }); },
    stomp() { tone({ type: 'square', f: 520, f2: 140, d: 0.14, v: 0.12 }); noise({ f: 900, d: 0.08, v: 0.12 }); },
    bump() { tone({ type: 'triangle', f: 150, f2: 90, d: 0.1, v: 0.3 }); },
    breakBlock() {
      noise({ f: 1800, f2: 300, d: 0.3, v: 0.35 });
      tone({ type: 'square', f: 220, f2: 70, d: 0.18, v: 0.1 });
    },
    itemAppear() { arp([392, 523, 659, 784], { type: 'square', d: 0.09, v: 0.06, gap: 0.05 }); },
    fruit() { arp([523, 659, 784, 1047, 1319], { type: 'triangle', d: 0.14, v: 0.22, gap: 0.06 }); },
    weapon() { arp([330, 440, 554, 659, 880], { type: 'square', d: 0.1, v: 0.07, gap: 0.05 }); },
    candy() { tone({ type: 'square', f: 1318, d: 0.06, v: 0.06 }); tone({ type: 'square', f: 1760, d: 0.18, v: 0.06, delay: 0.06 }); },
    hurt() { tone({ type: 'square', f: 440, f2: 140, d: 0.35, v: 0.12, vib: 18, vibDepth: 40 }); },
    // Le bruit de ce qui fait mal à Malice (en plus du « aïe »), voir OUCH dans entities.js.
    ouch(kind) {
      switch (kind) {
        case 'butt': // boiiing ! et un petit cri tout aigu
          tone({ type: 'triangle', f: 220, f2: 1200, d: 0.3, v: 0.25 });
          tone({ type: 'square', f: 1400, f2: 900, d: 0.25, v: 0.04, delay: 0.06, vib: 28, vibDepth: 160 });
          break;
        case 'head': // toc !
          tone({ type: 'sine', f: 1100, f2: 700, d: 0.1, v: 0.3 });
          tone({ type: 'triangle', f: 2200, d: 0.35, v: 0.08, delay: 0.03 });
          break;
        case 'zap': // bzzzzzt
          tone({ type: 'sawtooth', f: 95, d: 0.5, v: 0.13, vib: 55, vibDepth: 35 });
          noise({ filter: 'highpass', f: 3500, d: 0.5, v: 0.12 });
          break;
        case 'ko': // bong !
          tone({ type: 'sine', f: 196, f2: 140, d: 0.5, v: 0.4 });
          tone({ type: 'triangle', f: 590, f2: 420, d: 0.4, v: 0.12 });
          break;
        case 'hypno': // ouiiin-ouiiin
          tone({ type: 'sine', f: 900, f2: 300, d: 0.8, v: 0.12, vib: 7, vibDepth: 120 });
          break;
        case 'scramble': // le cube qui tourne : cric-crac-cric
          for (let i = 0; i < 6; i++) noise({ filter: 'highpass', f: 2600, d: 0.03, v: 0.18, delay: i * 0.06 });
          break;
        case 'soot': // pouf !
          noise({ f: 1800, f2: 150, d: 0.35, v: 0.35 });
          break;
        case 'spots': // plop plop plop
          for (let i = 0; i < 3; i++) tone({ type: 'sine', f: 380 + i * 140, f2: 900 + i * 200, d: 0.07, v: 0.18, delay: i * 0.07 });
          break;
        case 'wet': // brrrrr : ça grelotte
          tone({ type: 'sawtooth', f: 160, f2: 130, d: 0.6, v: 0.07, vib: 28, vibDepth: 30 });
          tone({ type: 'sine', f: 620, f2: 480, d: 0.5, v: 0.06, vib: 28, vibDepth: 40 });
          break;
        case 'slime': // splortch !
          noise({ filter: 'lowpass', f: 900, f2: 200, d: 0.3, v: 0.3 });
          tone({ type: 'sine', f: 300, f2: 120, d: 0.3, v: 0.18, vib: 12, vibDepth: 50 });
          break;
        case 'dirt': // wouuuh ! elle s'envole (et la terre retombe en pluie)
          tone({ type: 'triangle', f: 260, f2: 900, d: 0.35, v: 0.2 });
          for (let i = 0; i < 4; i++) noise({ filter: 'bandpass', f: 1200 - i * 150, d: 0.05, v: 0.12, q: 2, delay: 0.3 + i * 0.08 });
          break;
        case 'spin': // pouf ! et elle s'envole en tournant comme une toupie : wiou-wiou-wiou
          noise({ filter: 'lowpass', f: 700, f2: 150, d: 0.2, v: 0.35 });
          for (let i = 0; i < 4; i++) tone({ type: 'triangle', f: 500 + i * 120, f2: 1100 + i * 160, d: 0.1, v: 0.1, delay: 0.05 + i * 0.1 });
          break;
        case 'pins': // tchic-tchic-tchic : plein de piquants plantés d'un coup, et un petit cri tout aigu
          for (let i = 0; i < 5; i++) noise({ filter: 'highpass', f: 4200, d: 0.03, v: 0.16, delay: i * 0.035 });
          tone({ type: 'triangle', f: 900, f2: 1700, d: 0.18, v: 0.1, delay: 0.05, vib: 30, vibDepth: 90 });
          break;
        case 'croak': // splatch ! une grenouille lui tombe dessus (et plouf, elle devient toute verte)
          noise({ filter: 'lowpass', f: 1200, f2: 250, d: 0.2, v: 0.3 });
          tone({ type: 'sine', f: 700, f2: 260, d: 0.25, v: 0.16, vib: 16, vibDepth: 60 });
          break;
        case 'shake': // splash ! toute la pluie d'un coup sur la tête
          noise({ filter: 'bandpass', f: 1600, f2: 600, d: 0.35, v: 0.32, q: 0.8 });
          tone({ type: 'sine', f: 900, f2: 380, d: 0.2, v: 0.1 });
          break;
        case 'crepe': // badaboum ! roulée dans les cailloux : un gros roulement de pierres, et un petit cri qui tourne
          noise({ filter: 'lowpass', f: 900, f2: 200, d: 0.45, v: 0.38 });
          for (let i = 0; i < 5; i++) noise({ filter: 'bandpass', f: 700 + (i % 2) * 500, d: 0.05, v: 0.2, q: 2, delay: 0.04 + i * 0.07 });
          tone({ type: 'triangle', f: 700, f2: 300, d: 0.35, v: 0.1, vib: 14, vibDepth: 120 });
          break;
        case 'feu': // pfiou ! ça brûle : un petit « fssh » de flamme, et un cri qui monte très haut
          noise({ filter: 'bandpass', f: 900, f2: 2400, d: 0.35, v: 0.22, q: 0.8 });
          tone({ type: 'triangle', f: 600, f2: 1500, d: 0.3, v: 0.12, delay: 0.04, vib: 18, vibDepth: 60 });
          break;
        case 'reflet': // bing ! contre la pierre toute lisse, puis un petit rire moqueur qui sonne comme du verre
          tone({ type: 'sine', f: 1300, f2: 1100, d: 0.25, v: 0.18 });
          for (let i = 0; i < 4; i++) tone({ type: 'sine', f: 1700 - (i % 2) * 300, d: 0.07, v: 0.05, delay: 0.25 + i * 0.09 });
          break;
        case 'wagon': // boum ! la tête la première dans la caisse en bois, et les roues qui grincent
          tone({ type: 'sine', f: 180, f2: 90, d: 0.2, v: 0.3 });
          noise({ filter: 'bandpass', f: 600, d: 0.12, v: 0.2, q: 2 });
          tone({ type: 'sawtooth', f: 1400, f2: 1100, d: 0.25, v: 0.03, delay: 0.12, vib: 25, vibDepth: 80 });
          break;
        case 'nez': // pof ! la braise sur le nez : un petit « tss » de braise, et un « oh ! » tout étonné
          noise({ filter: 'highpass', f: 2600, d: 0.25, v: 0.12 });
          tone({ type: 'triangle', f: 520, f2: 880, d: 0.18, v: 0.1, delay: 0.03 });
          break;
        case 'luge': // pouf ! dans la neige, puis « Wiiii ! » : un petit cri qui monte, comme sur un toboggan
          noise({ filter: 'lowpass', f: 1400, f2: 500, d: 0.25, v: 0.3 });
          tone({ type: 'sine', f: 700, f2: 1700, d: 0.55, v: 0.12, delay: 0.05, vib: 9, vibDepth: 40 });
          tone({ type: 'triangle', f: 1400, f2: 2300, d: 0.5, v: 0.05, delay: 0.08 });
          break;
        case 'hail': // tic ! un grêlon sur la tête, et des petites clochettes de glace qui tournent
          tone({ type: 'sine', f: 2600, f2: 1900, d: 0.08, v: 0.25 });
          noise({ filter: 'highpass', f: 5000, d: 0.05, v: 0.18 });
          arp([2349, 2794, 3136, 2794], { type: 'sine', d: 0.1, v: 0.04, gap: 0.08 });
          break;
        default: break;
      }
    },
    cough() {
      noise({ filter: 'bandpass', f: 700, d: 0.09, v: 0.3, q: 2 });
      noise({ filter: 'bandpass', f: 600, d: 0.11, v: 0.25, q: 2, delay: 0.12 });
    },
    pop() { tone({ type: 'sine', f: 500, f2: 1100, d: 0.06, v: 0.12 }); },
    die() {
      arp([523, 494, 466, 440, 415, 392, 370, 349], { type: 'square', d: 0.12, v: 0.08, gap: 0.09 });
    },
    lava() { noise({ f: 600, f2: 100, d: 0.8, v: 0.4 }); tone({ type: 'sine', f: 200, f2: 60, d: 0.6, v: 0.25 }); },
    lavaBounce() { noise({ filter: 'highpass', f: 3500, f2: 1500, d: 0.3, v: 0.18 }); tone({ type: 'square', f: 220, f2: 660, d: 0.2, v: 0.08 }); },
    throwIt() { noise({ filter: 'bandpass', f: 700, f2: 2400, d: 0.14, v: 0.25, q: 2 }); },
    splat() { noise({ f: 700, f2: 150, d: 0.16, v: 0.25 }); tone({ type: 'sine', f: 260, f2: 90, d: 0.14, v: 0.2 }); },
    stick() { tone({ type: 'sine', f: 180, f2: 90, d: 0.25, v: 0.3 }); noise({ f: 500, d: 0.2, v: 0.2 }); },
    crunch() { noise({ filter: 'highpass', f: 2500, d: 0.05, v: 0.3 }); noise({ filter: 'highpass', f: 2000, d: 0.06, v: 0.25, delay: 0.06 }); },
    fat() { tone({ type: 'sine', f: 180, f2: 420, d: 0.18, v: 0.3 }); tone({ type: 'sine', f: 420, f2: 120, d: 0.35, v: 0.3, delay: 0.18 }); },
    pant() { noise({ filter: 'bandpass', f: 900, d: 0.12, v: 0.06, q: 3 }); },
    unstuck() { tone({ type: 'sine', f: 300, f2: 600, d: 0.12, v: 0.15 }); },
    click() { noise({ filter: 'highpass', f: 3000, d: 0.025, v: 0.12 }); },
    explode() {
      noise({ f: 3000, f2: 120, d: 0.7, v: 0.6 });
      tone({ type: 'sine', f: 140, f2: 35, d: 0.6, v: 0.45 });
    },
    whistle() { tone({ type: 'sine', f: 1600, f2: 500, d: 0.55, v: 0.04 }); },
    zap() {
      tone({ type: 'sawtooth', f: 1400, f2: 180, d: 0.35, v: 0.07, vib: 45, vibDepth: 300 });
      noise({ filter: 'highpass', f: 4000, d: 0.35, v: 0.18 });
    },
    shoot() { tone({ type: 'square', f: 900, f2: 300, d: 0.1, v: 0.07 }); },
    checkpoint() { arp([784, 988, 1175, 1568], { type: 'triangle', d: 0.16, v: 0.22, gap: 0.07 }); },
    // le drapeau devient papillon : un « pouf » qui scintille, puis des battements d'ailes
    butterfly() {
      noise({ filter: 'bandpass', f: 2500, f2: 6000, d: 0.28, v: 0.14, q: 1.5 });
      tone({ type: 'sine', f: 700, f2: 2100, d: 0.3, v: 0.12 });
      tone({ type: 'sine', f: 1400, d: 0.45, v: 0.05, vib: 14, vibDepth: 260, delay: 0.25 });
    },
    pound() { noise({ f: 500, f2: 80, d: 0.3, v: 0.45 }); tone({ type: 'sine', f: 160, f2: 45, d: 0.25, v: 0.4 }); },
    dash() { noise({ filter: 'bandpass', f: 400, f2: 1800, d: 0.2, v: 0.22, q: 1.5 }); tone({ type: 'square', f: 260, f2: 520, d: 0.08, v: 0.04 }); },
    spin() { tone({ type: 'square', f: 600, f2: 900, d: 0.12, v: 0.05 }); },
    // la roulade : un « frrroutch » dans l'herbe, et la boule qui tourne (trois petites notes qui descendent)
    roll() {
      noise({ filter: 'bandpass', f: 500, f2: 1600, d: 0.32, v: 0.2, q: 1.3 });
      [0, 0.07, 0.14].forEach((delay, i) => tone({ type: 'triangle', f: 880 - i * 160, f2: 620 - i * 120, d: 0.07, v: 0.09, delay }));
    },
    star() { arp([523, 659, 784, 1047, 784, 1047, 1319, 1568], { type: 'square', d: 0.08, v: 0.07, gap: 0.045 }); },
    kill() { tone({ type: 'square', f: 300, f2: 900, d: 0.15, v: 0.08 }); },
    chirp() { tone({ type: 'sine', f: 2100, f2: 2900, d: 0.08, v: 0.08 }); tone({ type: 'sine', f: 2300, f2: 3100, d: 0.08, v: 0.08, delay: 0.12 }); },
    oneUp() { arp([659, 784, 1319, 1047, 1175, 1568], { type: 'square', d: 0.1, v: 0.07, gap: 0.08 }); },
    charge() { tone({ type: 'triangle', f: 880, d: 0.08, v: 0.15 }); tone({ type: 'triangle', f: 1320, d: 0.12, v: 0.15, delay: 0.07 }); },
    superJump() {
      tone({ type: 'square', f: 220, f2: 1400, d: 0.38, v: 0.09 });
      arp([784, 1047, 1319, 1568], { type: 'triangle', d: 0.1, v: 0.12, gap: 0.05 });
    },
    grapple() { noise({ filter: 'bandpass', f: 1200, f2: 3500, d: 0.12, v: 0.25, q: 3 }); tone({ type: 'square', f: 300, f2: 900, d: 0.1, v: 0.05 }); },
    grab() { tone({ type: 'triangle', f: 1500, d: 0.08, v: 0.2 }); tone({ type: 'triangle', f: 2250, d: 0.15, v: 0.15, delay: 0.05 }); },
    // ---- les pouvoirs des personnages (pouvoirs.js) ----
    magic() { arp([1047, 1319, 1568, 2093], { type: 'sine', d: 0.12, v: 0.12, gap: 0.035 }); tone({ type: 'triangle', f: 330, f2: 660, d: 0.15, v: 0.15 }); },
    magicGone() { tone({ type: 'sine', f: 900, f2: 300, d: 0.18, v: 0.08 }); },
    kick() { noise({ f: 1800, f2: 300, d: 0.08, v: 0.4 }); tone({ type: 'sine', f: 180, f2: 70, d: 0.1, v: 0.4 }); },
    // SIUUUU ! (une voix qui monte, puis qui tient)
    siu() {
      tone({ type: 'sawtooth', f: 260, f2: 620, d: 0.25, v: 0.07 });
      tone({ type: 'sawtooth', f: 620, f2: 560, d: 0.7, v: 0.07, delay: 0.22, vib: 7, vibDepth: 18 });
      noise({ filter: 'highpass', f: 5000, d: 0.12, v: 0.12 });
    },
    flap() { noise({ filter: 'bandpass', f: 900, f2: 1600, d: 0.09, v: 0.3, q: 2 }); tone({ type: 'sine', f: 1700, f2: 2300, d: 0.05, v: 0.05 }); },
    horn() { noise({ filter: 'bandpass', f: 600, f2: 2400, d: 0.3, v: 0.25, q: 1.2 }); arp([523, 784, 1047], { type: 'triangle', d: 0.1, v: 0.12, gap: 0.04 }); },
    fire() { noise({ filter: 'bandpass', f: 500, f2: 1500, d: 0.25, v: 0.35, q: 1.5 }); tone({ type: 'sine', f: 400, f2: 900, d: 0.12, v: 0.08 }); },
    slide() { noise({ filter: 'highpass', f: 3500, f2: 1800, d: 0.5, v: 0.12 }); tone({ type: 'triangle', f: 500, f2: 300, d: 0.2, v: 0.08 }); },
    wallJump() { tone({ type: 'square', f: 400, f2: 1000, d: 0.12, v: 0.06 }); noise({ filter: 'highpass', f: 2500, d: 0.04, v: 0.15 }); },
    bubble() { [0, 0.07, 0.15].forEach((delay, i) => tone({ type: 'sine', f: 300 + i * 120, f2: 900 + i * 200, d: 0.08, v: 0.15, delay })); },
    bubblePop() { tone({ type: 'sine', f: 700, f2: 1500, d: 0.05, v: 0.2 }); noise({ filter: 'highpass', f: 3000, d: 0.04, v: 0.15 }); },
    // la Bulle de Savon (badge de Malice) : on souffle dans le bâton à bulles (fffuu, puis la bulle qui gonfle) ; elle va
    // éclater : un petit « bloup » qui tremble ; pas encore de savon : un tout petit pschitt
    bulle() {
      noise({ filter: 'bandpass', f: 1200, f2: 600, d: 0.22, v: 0.12, q: 1.5 });
      tone({ type: 'sine', f: 260, f2: 720, d: 0.28, v: 0.12, delay: 0.06, vib: 9, vibDepth: 20 });
    },
    bulleWarn() { tone({ type: 'sine', f: 520, f2: 380, d: 0.12, v: 0.08, vib: 22, vibDepth: 40 }); },
    bulleNo() { noise({ filter: 'highpass', f: 2600, f2: 1800, d: 0.08, v: 0.06 }); },
    wave() { noise({ filter: 'lowpass', f: 400, f2: 2200, d: 0.45, v: 0.4 }); },
    // San Goku : « Kaméhaméha ! » (l'énergie qui grossit, puis le rayon qui part)
    kame() {
      tone({ type: 'sawtooth', f: 180, f2: 520, d: 0.22, v: 0.06, vib: 18, vibDepth: 25 });
      noise({ filter: 'bandpass', f: 900, f2: 3200, d: 0.35, v: 0.3, q: 1.4, delay: 0.12 });
      tone({ type: 'sine', f: 900, f2: 300, d: 0.3, v: 0.12, delay: 0.14 });
    },
    // le nuage magique arrive : un petit sifflet qui monte
    cloud() { arp([784, 988, 1319], { type: 'sine', d: 0.12, v: 0.12, gap: 0.05 }); noise({ filter: 'bandpass', f: 1200, f2: 600, d: 0.3, v: 0.12 }); },
    // la petite voiture de Gizmo : tut tut, vroum
    car() {
      tone({ type: 'square', f: 880, d: 0.08, v: 0.06 });
      tone({ type: 'square', f: 880, d: 0.08, v: 0.06, delay: 0.12 });
      tone({ type: 'sawtooth', f: 70, f2: 160, d: 0.45, v: 0.08, delay: 0.2, vib: 25, vibDepth: 12 });
    },
    // plouf dans une flaque
    splash() { noise({ filter: 'bandpass', f: 1400, f2: 500, d: 0.25, v: 0.3, q: 1.2 }); tone({ type: 'sine', f: 600, f2: 1400, d: 0.08, v: 0.1 }); },
    // Gizmo devient un Gremlin : pouf, puis un rire de farceur
    gremlin() {
      noise({ f: 2000, f2: 200, d: 0.3, v: 0.3 });
      [0, 0.1, 0.2, 0.3].forEach((delay, i) => tone({ type: 'sawtooth', f: 700 - i * 40, f2: 500 - i * 40, d: 0.08, v: 0.05, delay: delay + 0.2 }));
    },
    // les petits Gremlins : hi hi hi, tout aigu
    gremlins() { [0, 0.08, 0.16].forEach((delay, i) => tone({ type: 'square', f: 1300 + i * 120, f2: 1000 + i * 120, d: 0.06, v: 0.04, delay })); },
    // le Gremlin redevient Gizmo : petite chanson douce
    gizmoBack() { noise({ f: 1800, f2: 300, d: 0.25, v: 0.2 }); arp([659, 784, 988, 1319], { type: 'sine', d: 0.18, v: 0.1, gap: 0.08 }); },
    quake() { noise({ f: 300, f2: 50, d: 0.6, v: 0.6 }); tone({ type: 'sine', f: 90, f2: 35, d: 0.55, v: 0.5 }); },
    select() { tone({ type: 'triangle', f: 660, d: 0.07, v: 0.2 }); },
    confirm() { tone({ type: 'triangle', f: 660, d: 0.07, v: 0.2 }); tone({ type: 'triangle', f: 990, d: 0.12, v: 0.2, delay: 0.07 }); },

    // ---- La Grotte aux Cristaux ----
    // la chauve-souris se réveille : deux petits cris très aigus
    batWake() {
      tone({ type: 'sine', f: 2600, f2: 3800, d: 0.07, v: 0.06 });
      tone({ type: 'sine', f: 3000, f2: 4300, d: 0.07, v: 0.05, delay: 0.09 });
    },
    // la stalactite tremble : grondement sourd et petits cailloux qui tombent
    stalactiteShake() {
      noise({ f: 420, f2: 180, d: 0.5, v: 0.16 });
      noise({ filter: 'highpass', f: 2600, d: 0.08, v: 0.05, delay: 0.12 });
      noise({ filter: 'highpass', f: 3200, d: 0.06, v: 0.04, delay: 0.3 });
    },
    // la stalactite se brise par terre
    stalactiteCrash() {
      noise({ f: 3500, f2: 300, d: 0.4, v: 0.35 });
      tone({ type: 'triangle', f: 300, f2: 80, d: 0.2, v: 0.15 });
      noise({ filter: 'highpass', f: 4200, d: 0.22, v: 0.12, delay: 0.05 });
    },
    // rebond sur un champignon ou une guimauve (plus fort après un écrasement)
    boing(big) {
      tone({ type: 'sine', f: big ? 110 : 150, f2: big ? 560 : 430, d: big ? 0.32 : 0.24, v: 0.26, vib: 12, vibDepth: 40 });
      tone({ type: 'triangle', f: big ? 220 : 300, f2: big ? 1100 : 860, d: 0.18, v: 0.07, delay: 0.03 });
    },
    // un minerai : carillon qui scintille (0 or, 1 rubis, 2 émeraude, 3 topaze, 4 diamant)
    gem(i) {
      const b = [1047, 1175, 1319, 1397, 1568][Math.max(0, Math.min(4, i | 0))];
      arp([b, b * 1.5, b * 2, b * 3], { type: 'triangle', d: 0.2, v: 0.11, gap: 0.05 });
      tone({ type: 'sine', f: b * 4, d: 0.55, v: 0.035, delay: 0.2, vib: 9, vibDepth: b * 0.04 });
    },

    // ---- La Montagne des Nuages ----
    // début d'une rafale de vent : un souffle doux
    wind() { noise({ filter: 'bandpass', f: 380, f2: 950, d: 1.2, v: 0.05, q: 0.8, a: 0.4 }); },
    // l'oiseau grincheux râle
    squawk() {
      tone({ type: 'sawtooth', f: 720, f2: 430, d: 0.15, v: 0.045, vib: 30, vibDepth: 80 });
      tone({ type: 'sawtooth', f: 620, f2: 380, d: 0.15, v: 0.04, vib: 30, vibDepth: 80, delay: 0.15 });
    },

    // ---- Le Monde des Bonbons ----
    // l'ourson en gélatine retombe (on l'entend souvent : tout doux)
    gummyHop() { tone({ type: 'sine', f: 220, f2: 460, d: 0.08, v: 0.03 }); },
    // plouf dans la rivière de chocolat
    chocoPlop() {
      tone({ type: 'sine', f: 520, f2: 120, d: 0.2, v: 0.25 });
      noise({ f: 800, f2: 200, d: 0.25, v: 0.18 });
    },
    // petite bulle de chocolat
    chocoBlub() { tone({ type: 'sine', f: 180, f2: 430, d: 0.07, v: 0.08 }); },
    // l'oeil bonbon a peur et s'enfuit
    eyeFlee() { tone({ type: 'sine', f: 1200, f2: 2300, d: 0.25, v: 0.06, vib: 25, vibDepth: 120 }); },
    // on attrape un oeil bonbon : une vie en plus
    eyeCatch() {
      arp([784, 988, 1175, 1568, 1976], { type: 'square', d: 0.1, v: 0.055, gap: 0.06 });
      tone({ type: 'triangle', f: 2349, d: 0.35, v: 0.12, delay: 0.32 });
    },
    // toute la famille oiseau piaille en même temps
    familyCheer() {
      for (let i = 0; i < 7; i++) {
        const f = 1700 + Math.random() * 1400;
        tone({ type: 'sine', f, f2: f * 1.35, d: 0.08, v: 0.055, delay: i * 0.085 + Math.random() * 0.03 });
      }
    },

    // ---- Les Grands Arbres ----
    // on attrape un pissenlit géant : un souffle qui monte, et trois petites clochettes
    puffGrab() {
      noise({ filter: 'bandpass', f: 450, f2: 1800, d: 0.45, v: 0.08, q: 0.9, a: 0.06 });
      arp([784, 1175, 1568], { type: 'sine', d: 0.25, v: 0.08, gap: 0.07 });
    },
    // on le lâche : pfff ! les graines s'envolent en scintillant
    puffRelease() {
      noise({ filter: 'highpass', f: 2600, f2: 900, d: 0.5, v: 0.06, a: 0.03 });
      arp([2093, 1760, 1568, 1319], { type: 'sine', d: 0.18, v: 0.04, gap: 0.05 });
    },
    // il a repoussé : un petit « plop » tout doux
    puffGrow() {
      tone({ type: 'sine', f: 520, f2: 1250, d: 0.1, v: 0.07 });
      tone({ type: 'triangle', f: 1568, d: 0.2, v: 0.035, delay: 0.08 });
    },

    // ---- La Rivière aux Nénuphars ----
    // on tombe dans l'eau : un gros plouf, et des bulles qui remontent
    plouf() {
      noise({ filter: 'lowpass', f: 2200, f2: 300, d: 0.45, v: 0.4 });
      tone({ type: 'sine', f: 260, f2: 90, d: 0.3, v: 0.25 });
      for (let i = 0; i < 4; i++) tone({ type: 'sine', f: 300 + i * 90, f2: 700 + i * 160, d: 0.06, v: 0.07, delay: 0.25 + i * 0.09 });
    },
    // on ressort de l'eau : pop !
    popOut() {
      tone({ type: 'sine', f: 380, f2: 1200, d: 0.12, v: 0.18 });
      noise({ filter: 'bandpass', f: 1600, f2: 700, d: 0.2, v: 0.15, q: 1.2 });
    },
    // avec l'étoile, on ricoche sur l'eau
    ricochet() {
      tone({ type: 'sine', f: 700, f2: 1800, d: 0.1, v: 0.12 });
      noise({ filter: 'highpass', f: 2400, d: 0.12, v: 0.12 });
    },
    // on glisse sur la bave : fwiii !
    slip() { tone({ type: 'sine', f: 1300, f2: 600, d: 0.22, v: 0.05, vib: 22, vibDepth: 70 }); },
    // claquer des dents : tac-tac-tac
    chatter() {
      for (let i = 0; i < 5; i++) noise({ filter: 'bandpass', f: 3200, d: 0.025, v: 0.16, q: 3, delay: i * 0.055 });
    },
    // un nénuphar qui tremble, puis qui coule (glouglou), puis qui remonte (bloup)
    padShake() { tone({ type: 'triangle', f: 210, f2: 190, d: 0.4, v: 0.1, vib: 16, vibDepth: 25 }); },
    padSink() {
      for (let i = 0; i < 4; i++) tone({ type: 'sine', f: 520 - i * 70, f2: 200 - i * 20, d: 0.09, v: 0.1, delay: i * 0.1 });
    },
    padUp() { tone({ type: 'sine', f: 240, f2: 620, d: 0.12, v: 0.08 }); },
    // l'escargot rentre dans sa coquille : pouic !
    shellHide() {
      tone({ type: 'sine', f: 1500, f2: 500, d: 0.16, v: 0.12 });
      tone({ type: 'triangle', f: 330, f2: 260, d: 0.18, v: 0.12, delay: 0.12 });
    },

    // ---- La Prairie la Nuit ----
    // la terre tremble au-dessus d'une taupe : un grondement, et des petits cailloux qui roulent
    moleRumble() {
      noise({ f: 260, f2: 120, d: 0.6, v: 0.22, a: 0.08 });
      tone({ type: 'sine', f: 70, f2: 55, d: 0.55, v: 0.25, vib: 18, vibDepth: 8 });
      for (let i = 0; i < 3; i++) noise({ filter: 'highpass', f: 2600, d: 0.04, v: 0.06, delay: 0.1 + i * 0.13 });
    },
    // elle jaillit : braoum ! et la terre qui retombe
    molePop() {
      noise({ f: 1500, f2: 180, d: 0.35, v: 0.4 });
      tone({ type: 'square', f: 180, f2: 620, d: 0.14, v: 0.08 });
      for (let i = 0; i < 4; i++) noise({ filter: 'bandpass', f: 900 + i * 200, d: 0.04, v: 0.1, q: 2, delay: 0.22 + i * 0.07 });
    },
    // elle replonge dans son trou : flop !
    moleHide() {
      tone({ type: 'sine', f: 600, f2: 160, d: 0.16, v: 0.14 });
      noise({ filter: 'lowpass', f: 700, f2: 200, d: 0.18, v: 0.15 });
    },
    // un coup sur son casque : bonk !
    moleBonk() {
      tone({ type: 'triangle', f: 1300, f2: 900, d: 0.12, v: 0.2 });
      tone({ type: 'sine', f: 2600, d: 0.3, v: 0.05, delay: 0.02 });
    },
    // ---- Le Marais aux Cabanes ----
    // le sanglier souffle de la fumée par les naseaux : pfff-rrr
    boarSnort() {
      noise({ filter: 'bandpass', f: 700, f2: 380, d: 0.22, v: 0.16, q: 1.5 });
      tone({ type: 'sawtooth', f: 90, f2: 70, d: 0.18, v: 0.05, vib: 30, vibDepth: 12 });
    },
    // il gratte le sol de son sabot : scritch
    boarScratch() {
      noise({ filter: 'highpass', f: 1800, f2: 900, d: 0.09, v: 0.14 });
      noise({ filter: 'bandpass', f: 400, d: 0.06, v: 0.1, q: 2, delay: 0.04 });
    },
    // « ! » il a vu Malice : grrrouik !
    boarAngry() {
      tone({ type: 'sawtooth', f: 120, f2: 210, d: 0.25, v: 0.09, vib: 24, vibDepth: 20 });
      tone({ type: 'square', f: 420, f2: 300, d: 0.15, v: 0.04, delay: 0.18 });
    },
    // il fonce : un cri de cochon, et le galop
    boarRush() {
      tone({ type: 'square', f: 700, f2: 1100, d: 0.18, v: 0.06, vib: 18, vibDepth: 60 });
      for (let i = 0; i < 6; i++) noise({ filter: 'lowpass', f: 380, d: 0.05, v: 0.2, delay: 0.1 + i * 0.09 });
    },
    // il freine des quatre fers au bord de la boue : skriiitch
    boarSkid() {
      noise({ filter: 'bandpass', f: 2400, f2: 1200, d: 0.3, v: 0.14, q: 3 });
    },
    // bonk ! il s'est cogné
    boarBonk() {
      tone({ type: 'sine', f: 160, f2: 90, d: 0.3, v: 0.35 });
      tone({ type: 'triangle', f: 1300, f2: 800, d: 0.15, v: 0.12, delay: 0.02 });
      for (let i = 0; i < 3; i++) tone({ type: 'sine', f: 1800 + i * 300, d: 0.08, v: 0.04, delay: 0.2 + i * 0.1 });
    },
    // il repousse Malice d'un coup de groin : groin !
    boarGrunt() {
      tone({ type: 'sawtooth', f: 150, f2: 110, d: 0.14, v: 0.08, vib: 40, vibDepth: 25 });
      noise({ filter: 'bandpass', f: 600, d: 0.08, v: 0.08, q: 2 });
    },
    // Malice retombe sur la tête : boum !
    spinLand() {
      tone({ type: 'sine', f: 220, f2: 80, d: 0.2, v: 0.3 });
      noise({ filter: 'lowpass', f: 600, f2: 150, d: 0.15, v: 0.2 });
    },
    // et se remet sur ses pieds d'une petite cabriole : hop !
    spinBack() {
      tone({ type: 'triangle', f: 500, f2: 900, d: 0.1, v: 0.12 });
    },
    // la taupe sort la tête de son trou : pop !
    molePeek() {
      tone({ type: 'sine', f: 300, f2: 700, d: 0.08, v: 0.14 });
      noise({ filter: 'bandpass', f: 900, d: 0.06, v: 0.08, q: 2 });
    },
    // « Hein ? » : une petite voix qui monte
    moleHuh() {
      tone({ type: 'triangle', f: 380, f2: 620, d: 0.22, v: 0.1, vib: 9, vibDepth: 15 });
    },

    // ---- Dans le Vieux Chêne ----
    // on attrape une liane : un froissement de feuilles, et la liane qui grince un tout petit peu
    vineGrab() {
      noise({ filter: 'bandpass', f: 2600, f2: 1400, d: 0.18, v: 0.13, q: 1.2 });
      tone({ type: 'triangle', f: 220, f2: 330, d: 0.14, v: 0.07, vib: 18, vibDepth: 12 });
    },
    // tout en bas du balancement, à toute vitesse : vlouf !
    vineSwoosh() {
      noise({ filter: 'bandpass', f: 500, f2: 1500, d: 0.24, v: 0.07, q: 0.8, a: 0.08 });
    },
    // on se lance de la liane : les feuilles qui frémissent
    vineLaunch() {
      noise({ filter: 'highpass', f: 3200, f2: 1800, d: 0.16, v: 0.06 });
    },
    // l'écureuil qui file dans son trou : tchik-tchik-tchik !
    squirrel() {
      for (let i = 0; i < 4; i++) tone({ type: 'square', f: 1900 + i * 120, f2: 2600, d: 0.035, v: 0.035, delay: i * 0.06 });
    },

    // ---- Le Défi du Super Saut ----
    // Malice s'accroupit sur un champignon qui fait rebondir : son chapeau s'enfonce tout doucement (bwoump)
    squish() {
      tone({ type: 'sine', f: 320, f2: 140, d: 0.16, v: 0.2, vib: 10, vibDepth: 20 });
      noise({ filter: 'lowpass', f: 600, f2: 200, d: 0.1, v: 0.08 });
    },
    // le gros feuillage de la cachette s'écarte (ou se referme) : frrrch
    leaves() {
      noise({ filter: 'bandpass', f: 2400, f2: 1300, d: 0.32, v: 0.12, q: 0.9, a: 0.04 });
      for (let i = 0; i < 3; i++) noise({ filter: 'highpass', f: 3400, d: 0.04, v: 0.05, delay: 0.06 + i * 0.08 });
    },
    // un passage secret ! des petites notes qui montent, toutes étonnées
    secret() {
      arp([784, 1047, 1319, 1568, 2093], { type: 'triangle', d: 0.14, v: 0.12, gap: 0.07 });
    },
    // l'oisillon du nid secret fait un câlin à Malice : cui-cui de joie, et un petit air qui donne une vie
    nestHug() {
      [0, 0.12, 0.24].forEach((delay, i) => tone({ type: 'sine', f: 2100 + i * 200, f2: 3000 + i * 200, d: 0.07, v: 0.08, delay }));
      [659, 784, 1047, 1319, 1568].forEach((f, i) => tone({ type: 'triangle', f, d: 0.13, v: 0.11, delay: 0.35 + i * 0.08 }));
    },

    // ---- Les Champignons Géants ----
    // le hérisson se met en boule : frrt ! (ses piquants se dressent d'un coup)
    hogCurl() {
      noise({ filter: 'bandpass', f: 2200, f2: 5200, d: 0.16, v: 0.16, q: 1.6 });
      tone({ type: 'sine', f: 520, f2: 260, d: 0.12, v: 0.08 });
    },
    // il se déroule et renifle : snif snif
    hogOpen() {
      for (let i = 0; i < 2; i++) noise({ filter: 'bandpass', f: 1900, d: 0.06, v: 0.12, q: 4, delay: 0.08 + i * 0.13 });
      tone({ type: 'sine', f: 700, f2: 980, d: 0.08, v: 0.05 });
    },
    // Malice enlève un piquant : pop ! et un petit « aïe » qui monte (un peu plus aigu à chaque fois)
    pluck(i) {
      tone({ type: 'sine', f: 600, f2: 1500, d: 0.05, v: 0.12 });
      tone({ type: 'triangle', f: 700 + i * 45, f2: 1150 + i * 60, d: 0.14, v: 0.07, delay: 0.04, vib: 24, vibDepth: 60 });
    },

    // ---- Le Moulin à Vent ----
    // Malice coasse : « Croa ! » (une voix qui grince, un peu plus aiguë la deuxième fois)
    croak(i) {
      const f = 190 + (i || 0) * 40;
      tone({ type: 'sawtooth', f, f2: f * 0.8, d: 0.12, v: 0.1, vib: 38, vibDepth: 45 });
      tone({ type: 'sawtooth', f: f * 1.15, f2: f * 0.75, d: 0.16, v: 0.1, delay: 0.13, vib: 38, vibDepth: 45 });
    },
    // la grenouille coasse de joie sous la pluie : rrribbit (tout doux)
    frogCroak() {
      tone({ type: 'square', f: 260, f2: 200, d: 0.09, v: 0.035, vib: 50, vibDepth: 40 });
      tone({ type: 'square', f: 300, f2: 220, d: 0.1, v: 0.035, delay: 0.11, vib: 50, vibDepth: 40 });
    },
    // elle se ramasse avant de sauter : un petit ressort qui se tend
    frogCrouch() {
      tone({ type: 'triangle', f: 420, f2: 180, d: 0.22, v: 0.08 });
    },
    // boiiing ! (plus long pour le grand saut)
    frogJump(big) {
      tone({ type: 'sine', f: 240, f2: big ? 1300 : 800, d: big ? 0.32 : 0.18, v: 0.14 });
    },
    // elle retombe : splotch
    frogLand() {
      noise({ filter: 'lowpass', f: 900, f2: 300, d: 0.12, v: 0.16 });
    },

    // ---- La Crue ----
    // la rivière déborde : un grondement sourd, et des gros gloups
    floodRise() {
      noise({ filter: 'lowpass', f: 320, f2: 110, d: 1.3, v: 0.4 });
      tone({ type: 'sine', f: 74, f2: 52, d: 1.2, v: 0.22 });
      for (let i = 0; i < 3; i++) tone({ type: 'sine', f: 220 + i * 40, f2: 560 + i * 80, d: 0.09, v: 0.07, delay: 0.25 + i * 0.22 });
    },
    // l'eau qui monte fait gloup
    floodGlug() {
      tone({ type: 'sine', f: 240, f2: 620, d: 0.08, v: 0.05 });
      tone({ type: 'sine', f: 200, f2: 520, d: 0.08, v: 0.04, delay: 0.13 });
    },
    // elle s'arrête : ouf (trois petites notes qui montent)
    floodStop() { arp([523, 659, 784], { type: 'triangle', d: 0.12, v: 0.06, gap: 0.08 }); },
    // un petit nuage grognon qui suit Malice : mrrmm…
    cloudGrumble() {
      tone({ type: 'sawtooth', f: 115, f2: 92, d: 0.45, v: 0.05, vib: 9, vibDepth: 12 });
      tone({ type: 'triangle', f: 150, f2: 125, d: 0.3, v: 0.04, delay: 0.12 });
    },
    // il se fâche, il devient tout noir : un petit tonnerre
    cloudThunder() {
      noise({ filter: 'lowpass', f: 500, f2: 140, d: 0.6, v: 0.25 });
      tone({ type: 'sawtooth', f: 90, f2: 70, d: 0.4, v: 0.05, vib: 12, vibDepth: 15 });
    },
    // il pleut : chhhhh
    cloudRain() {
      noise({ filter: 'highpass', f: 2600, d: 1.1, v: 0.12 });
      noise({ filter: 'bandpass', f: 900, d: 1.1, v: 0.08, q: 0.7 });
    },
    // pouf ! il éclate de rire : hi hi hi
    cloudPouf() {
      noise({ f: 1600, f2: 300, d: 0.16, v: 0.22 });
      arp([988, 1175, 988, 1319], { type: 'triangle', d: 0.07, v: 0.07, gap: 0.09, vib: 18, vibDepth: 40 });
    },
    // Malice s'ébroue comme un chien : brrrrrr, et les gouttes qui volent
    shakeOff() {
      tone({ type: 'sawtooth', f: 130, f2: 110, d: 0.7, v: 0.06, vib: 28, vibDepth: 30 });
      for (let i = 0; i < 6; i++) noise({ filter: 'highpass', f: 3000, d: 0.04, v: 0.1, delay: 0.05 + i * 0.1 });
    },
    // ses pas tout mouillés : flic, floc
    squish() {
      noise({ filter: 'lowpass', f: 800, f2: 300, d: 0.07, v: 0.09 });
      tone({ type: 'sine', f: 520, f2: 320, d: 0.05, v: 0.035 });
    },

    // ---- Le Piano de Basalte ----
    // une touche de basalte joue sa note (midi : 72 = do) : une cloche de pierre, toute ronde, et un petit « toc »
    // (k : plus ou moins fort ; l'écho d'une note, ou une braise qui joue, plus doucement)
    keyNote(midi, k = 1) {
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      tone({ type: 'sine', f, d: 1.1, v: 0.17 * k, a: 0.004 });
      tone({ type: 'sine', f: f * 2, d: 0.5, v: 0.05 * k });
      tone({ type: 'triangle', f: f * 3.01, d: 0.18, v: 0.025 * k });
      noise({ filter: 'lowpass', f: 700, d: 0.05, v: 0.12 * k });
    },
    // un accord : les trois notes ensemble (midis), comme une grande cloche de pierre
    keyChord(midis) {
      midis.forEach((m, i) => {
        const f = 440 * Math.pow(2, (m - 69) / 12);
        tone({ type: 'sine', f, d: 1.8, v: 0.12, a: 0.01, delay: i * 0.03 });
        tone({ type: 'sine', f: f * 2, d: 0.9, v: 0.04, delay: i * 0.03 });
      });
      noise({ filter: 'lowpass', f: 500, d: 0.4, v: 0.15, a: 0.05 });
    },
    // une note fait monter la touche suivante : « ding » qui monte, et la pierre qui frotte
    keyRise() {
      tone({ type: 'sine', f: 660, f2: 1320, d: 0.25, v: 0.07 });
      noise({ filter: 'lowpass', f: 400, d: 0.3, v: 0.12, a: 0.05 });
    },
    // l'air joué en entier : un petit arpège joyeux
    melodyOk() { arp([523, 659, 784, 1047, 1319, 1568], { type: 'sine', d: 0.45, v: 0.1, gap: 0.08 }); },
    // une fausse note : plonk (tout grave, un peu triste)
    melodyMiss() {
      tone({ type: 'triangle', f: 233, f2: 196, d: 0.35, v: 0.12 });
      tone({ type: 'triangle', f: 220, f2: 185, d: 0.35, v: 0.08, delay: 0.02 });
    },
    // une porte de basalte s'enfonce dans le sol : un grondement de pierre
    doorOpen() {
      noise({ filter: 'lowpass', f: 300, f2: 120, d: 1.4, v: 0.3, a: 0.1 });
      tone({ type: 'sawtooth', f: 60, f2: 45, d: 1.3, v: 0.05, a: 0.1 });
    },
    // la Chambre du Magma : un tuyau de vapeur va souffler (son manomètre monte) : il siffle, de plus en plus aigu
    steamWarn() {
      tone({ type: 'sine', f: 900, f2: 1500, d: 0.7, v: 0.035, a: 0.15 });
      tone({ type: 'sine', f: 1350, f2: 2250, d: 0.7, v: 0.02, a: 0.15 });
    },
    // il souffle : pschhhh !
    steamBlow() {
      noise({ filter: 'highpass', f: 1800, f2: 900, d: 0.9, v: 0.16, a: 0.03 });
      noise({ filter: 'bandpass', f: 500, d: 0.5, v: 0.08, q: 0.7 });
    },
    // un tuyau de l'orgue à vapeur : il siffle sa note (un sifflet de locomotive tout doux), et pschhh
    steamNote(midi) {
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      tone({ type: 'sine', f, d: 1.0, v: 0.1, a: 0.05, vib: 6, vibDepth: 4 });
      tone({ type: 'triangle', f: f * 2, d: 0.7, v: 0.03, a: 0.05 });
      noise({ filter: 'highpass', f: 2200, f2: 1200, d: 0.8, v: 0.07, a: 0.03 });
    },
    // il faiblit : pff… pff… (il crachote)
    steamSputter() {
      noise({ filter: 'bandpass', f: 1400, f2: 700, d: 0.18, v: 0.07, q: 1 });
      noise({ filter: 'bandpass', f: 1200, f2: 600, d: 0.16, v: 0.05, q: 1, delay: 0.22 });
    },
    // une vanne tourne : cric-crac, et la vapeur qui s'ouvre (ou se ferme) : pfffouuu
    valve() {
      for (let i = 0; i < 4; i++) tone({ type: 'square', f: 180 + i * 30, d: 0.05, v: 0.05, delay: i * 0.09 });
      noise({ filter: 'bandpass', f: 900, f2: 300, d: 0.9, v: 0.12, q: 0.6, delay: 0.36 });
    },
    // la braise retombe : tic (un grand saut : pof !)
    emberLand(big) {
      if (big) noise({ filter: 'bandpass', f: 1200, d: 0.12, v: 0.18, q: 1.5 });
      else tone({ type: 'sine', f: 900, f2: 600, d: 0.05, v: 0.03 });
    },
    // elle se ramasse : ça grésille (c'est l'annonce)
    emberHiss() {
      noise({ filter: 'highpass', f: 3500, d: 0.5, v: 0.08, a: 0.1 });
      tone({ type: 'triangle', f: 500, f2: 900, d: 0.4, v: 0.04 });
    },
    // hop ! le grand saut
    emberJump() { tone({ type: 'triangle', f: 380, f2: 1100, d: 0.2, v: 0.09 }); },
    // elle refroidit : pfff… (de la fumée)
    emberCool() { noise({ filter: 'bandpass', f: 1600, f2: 600, d: 0.45, v: 0.07, q: 0.8 }); },
    // elle se rallume : fwoush !
    emberHeat() { noise({ filter: 'bandpass', f: 400, f2: 1800, d: 0.35, v: 0.12, q: 0.9 }); },
    // redevenue gentille : pschitt ! puis un petit « tilin » tout content
    emberHappy() {
      noise({ filter: 'highpass', f: 2200, d: 0.3, v: 0.15 });
      tone({ type: 'sine', f: 1046, f2: 1568, d: 0.2, v: 0.08, delay: 0.2 });
      tone({ type: 'sine', f: 1568, d: 0.3, v: 0.06, delay: 0.35 });
    },
    // « Ah… ah… » : elle aspire en montant
    sneezeAh() { tone({ type: 'sine', f: 380, f2: 620, d: 0.32, v: 0.07, vib: 7, vibDepth: 15 }); },
    // « Atchoum ! »
    sneeze() {
      noise({ filter: 'bandpass', f: 1800, f2: 900, d: 0.25, v: 0.28, q: 0.8 });
      tone({ type: 'triangle', f: 700, f2: 300, d: 0.2, v: 0.1 });
    },

    // ---- La Mine d'Obsidienne ----
    // un wagonnet démarre : clac ! (le frein qu'on lâche) et un petit « ding »
    cartStart() {
      noise({ filter: 'bandpass', f: 1800, d: 0.06, v: 0.25, q: 3 });
      tone({ type: 'triangle', f: 1320, d: 0.25, v: 0.07, delay: 0.06 });
    },
    // contre le butoir : bonk ! (et le fer qui vibre)
    cartBonk() {
      tone({ type: 'sine', f: 160, f2: 80, d: 0.25, v: 0.35 });
      noise({ filter: 'lowpass', f: 900, d: 0.15, v: 0.25 });
      tone({ type: 'triangle', f: 620, d: 0.4, v: 0.05, vib: 9, vibDepth: 12, delay: 0.03 });
    },
    // ça roule : tac-tac, sur les jointures des rails (k : sa vitesse, de 0 à 1)
    cartRoll(k) {
      for (let i = 0; i < 2; i++) noise({ filter: 'bandpass', f: 900 + k * 500, d: 0.03, v: 0.06 + k * 0.05, q: 4, delay: i * 0.07 });
    },
    // éjectée du wagonnet de la taupe : pop !
    cartPop() {
      tone({ type: 'sine', f: 300, f2: 900, d: 0.15, v: 0.15 });
    },
    // éblouie par la lampe : des petites clochettes qui scintillent
    dazzle() {
      for (let i = 0; i < 5; i++) tone({ type: 'sine', f: 1800 + i * 260, d: 0.12, v: 0.04, delay: i * 0.06 });
    },
    // un radeau trop enfoncé : ça grésille (k : de 0 à 1, plus fort quand il s'enfonce)
    raftHiss(k) {
      noise({ filter: 'highpass', f: 3000, d: 0.25, v: 0.03 + 0.05 * clamp(k, 0, 1), a: 0.04 });
    },
    // les bulles du poisson de lave qui va sauter : blop
    fishBlop() {
      tone({ type: 'sine', f: 220, f2: 520, d: 0.09, v: 0.1 });
    },
    // il jaillit de la lave : splotch !
    fishLeap() {
      noise({ filter: 'lowpass', f: 1200, f2: 400, d: 0.22, v: 0.28 });
      tone({ type: 'sine', f: 260, f2: 600, d: 0.15, v: 0.1 });
    },
    // il replonge : plof
    fishSplash() {
      noise({ filter: 'lowpass', f: 900, f2: 300, d: 0.2, v: 0.22 });
    },
    // redevenu gentil : blop-blop tout content
    fishHappy() {
      tone({ type: 'sine', f: 520, f2: 880, d: 0.1, v: 0.1, delay: 0.05 });
      tone({ type: 'sine', f: 880, f2: 1320, d: 0.12, v: 0.09, delay: 0.17 });
    },
    // le golem ronfle : rrrr… (tout grave, comme des cailloux qui roulent)
    golemSnore() {
      noise({ filter: 'lowpass', f: 260, d: 0.6, v: 0.12, a: 0.25 });
      tone({ type: 'sawtooth', f: 55, f2: 48, d: 0.6, v: 0.04, vib: 14, vibDepth: 6 });
    },
    // il se réveille : un grognement de pierre qui monte
    golemWake() {
      noise({ filter: 'lowpass', f: 400, f2: 900, d: 0.5, v: 0.25 });
      tone({ type: 'sawtooth', f: 70, f2: 140, d: 0.5, v: 0.07 });
    },
    // un pas de golem : boum
    golemStep() {
      tone({ type: 'sine', f: 90, f2: 50, d: 0.18, v: 0.25 });
      noise({ filter: 'lowpass', f: 300, d: 0.1, v: 0.15 });
    },
    // il rit : ho ho ho (tout grave)
    golemLaugh() {
      for (let i = 0; i < 3; i++) tone({ type: 'sawtooth', f: 130, f2: 100, d: 0.14, v: 0.06, delay: i * 0.18 });
    },
    // redevenu gentil : un accord tout doux, comme une cloche de cristal
    golemHappy() {
      for (const [f, d] of [[660, 0], [830, 0.08], [990, 0.16]]) tone({ type: 'sine', f, d: 0.6, v: 0.07, delay: d });
    },
    // la taupe mineuse a vu Malice : « Hé ! » (une petite voix aiguë) et la lampe qui clignote (clic clic)
    minerAlert() {
      tone({ type: 'square', f: 880, f2: 1100, d: 0.1, v: 0.05 });
      for (let i = 0; i < 3; i++) noise({ filter: 'highpass', f: 4000, d: 0.02, v: 0.08, delay: 0.12 + i * 0.1 });
    },
    // elle fonce : « Hop hop hop ! »
    minerRush() {
      for (let i = 0; i < 3; i++) tone({ type: 'square', f: 760 + i * 80, d: 0.06, v: 0.04, delay: i * 0.09 });
    },
    // redevenue gentille : un petit air de sifflet
    minerHappy() {
      tone({ type: 'sine', f: 1200, f2: 1600, d: 0.15, v: 0.08 });
      tone({ type: 'sine', f: 1600, f2: 1400, d: 0.2, v: 0.07, delay: 0.16 });
    },
    // les fesses en feu : un petit bond, « aïe ! » (i : le premier ou le deuxième)
    hotHop(i) {
      tone({ type: 'triangle', f: 700 + (i || 0) * 120, f2: 1100 + (i || 0) * 120, d: 0.12, v: 0.08 });
      noise({ filter: 'bandpass', f: 2000, d: 0.12, v: 0.06, q: 1 });
    },
    // elle boude : « hmpf ! » (un petit souffle par le nez)
    sulk() {
      noise({ filter: 'bandpass', f: 700, f2: 400, d: 0.18, v: 0.18, q: 1.2 });
      tone({ type: 'sine', f: 300, f2: 220, d: 0.15, v: 0.06 });
    },

    // ---- Le Glacier Fumant ----
    // elle dérape sur la glace : chhhh (un frottement tout aigu)
    iceSkid() {
      noise({ filter: 'highpass', f: 3200, d: 0.22, v: 0.06, a: 0.03 });
      noise({ filter: 'bandpass', f: 5200, d: 0.12, v: 0.035, q: 3, delay: 0.05 });
    },
    // sur le ventre dans la neige : fffff
    lugeSlide() {
      noise({ filter: 'bandpass', f: rand(1800, 2600), d: 0.2, v: 0.05, q: 0.8, a: 0.03 });
    },
    // le nez tout rouge : « ah… ah… atchoum ! » (i : le premier ou le deuxième, un peu plus fort)
    sneeze(i) {
      tone({ type: 'sine', f: 520, f2: 760, d: 0.18, v: 0.05 });
      noise({ filter: 'bandpass', f: 2400, f2: 900, d: 0.22, v: 0.3 + (i || 0) * 0.06, q: 0.7, delay: 0.02 });
      tone({ type: 'triangle', f: 900, f2: 400, d: 0.12, v: 0.08, delay: 0.02 });
      for (let k = 0; k < 3; k++) tone({ type: 'sine', f: 2600 + k * 500, d: 0.06, v: 0.035, delay: 0.16 + k * 0.07 });
    },
    // une stalactite de glace tremble : crr-crr, des petits craquements de glace
    icicleShake() {
      for (let k = 0; k < 4; k++) noise({ filter: 'bandpass', f: 3000 + k * 400, d: 0.04, v: 0.12, q: 4, delay: k * 0.08 });
      tone({ type: 'sine', f: 1900, f2: 1500, d: 0.3, v: 0.03, vib: 30, vibDepth: 60 });
    },
    // elle se brise par terre : cling-clang, comme du verre
    icicleCrash() {
      noise({ filter: 'highpass', f: 2600, d: 0.3, v: 0.25 });
      for (let k = 0; k < 5; k++) tone({ type: 'sine', f: 1700 + k * 520 + rand(-80, 80), d: 0.25, v: 0.07, delay: k * 0.035 });
      tone({ type: 'sine', f: 180, f2: 90, d: 0.15, v: 0.2 });
    },
    // une fumerolle : pschhhh
    steam() {
      noise({ filter: 'bandpass', f: 1500, f2: 2600, d: 0.9, v: 0.05, q: 0.6, a: 0.2 });
    },
    // le pingouin grincheux ronchonne : grmbl (une petite voix grave qui tremblote)
    penGrumble() {
      tone({ type: 'sawtooth', f: 210, f2: 170, d: 0.22, v: 0.035, vib: 22, vibDepth: 25 });
      tone({ type: 'sawtooth', f: 190, f2: 230, d: 0.16, v: 0.03, delay: 0.2, vib: 22, vibDepth: 25 });
    },
    // il a vu Malice : « Hé ! » (un petit cri fâché)
    penAlert() {
      tone({ type: 'square', f: 520, f2: 760, d: 0.12, v: 0.06 });
      tone({ type: 'square', f: 760, f2: 600, d: 0.14, v: 0.05, delay: 0.12 });
    },
    // il plonge sur le ventre : flouf !
    penDive() {
      noise({ filter: 'lowpass', f: 1800, f2: 400, d: 0.3, v: 0.28 });
      tone({ type: 'sine', f: 320, f2: 160, d: 0.2, v: 0.12 });
    },
    // il glisse : sur la glace, un sifflement tout fin ; sur la roche, ça frotte
    penSlide(ice) {
      if (ice) noise({ filter: 'highpass', f: 4200, d: 0.22, v: 0.035, a: 0.03 });
      else noise({ filter: 'bandpass', f: 1200, d: 0.2, v: 0.05, q: 1, a: 0.03 });
    },
    // bonk ! contre un mur
    penBonk() {
      tone({ type: 'sine', f: 260, f2: 120, d: 0.25, v: 0.3 });
      for (let k = 0; k < 3; k++) tone({ type: 'sine', f: 1900 + k * 300, d: 0.08, v: 0.04, delay: 0.18 + k * 0.1 });
    },
    // il redevient gentil : un petit air tout content (cui-cui !)
    penHappy() {
      tone({ type: 'triangle', f: 880, f2: 1320, d: 0.1, v: 0.09, delay: 0.08 });
      tone({ type: 'triangle', f: 1320, f2: 1760, d: 0.12, v: 0.08, delay: 0.2 });
    },

    // ---- Le Bord du Cratère ----
    // le volcan gronde : un long grondement sourd qui roule, et un « boum » tout au fond (il va cracher des pierres)
    volcanoRumble() {
      noise({ filter: 'lowpass', f: 160, f2: 90, d: 1.3, v: 0.45, a: 0.15 });
      noise({ filter: 'lowpass', f: 320, f2: 120, d: 0.9, v: 0.18, a: 0.05, delay: 0.25 });
      tone({ type: 'sine', f: 48, f2: 36, d: 1.1, v: 0.22, a: 0.1, vib: 7, vibDepth: 6 });
      tone({ type: 'sine', f: 70, f2: 40, d: 0.35, v: 0.2, delay: 0.75 });
    },
    // une pierre de lave tombe : un sifflement qui descend, et ça crépite
    lavaWhistle() {
      tone({ type: 'sine', f: 1100, f2: 380, d: 0.42, v: 0.05 });
      noise({ filter: 'bandpass', f: 2400, d: 0.4, v: 0.04, q: 1.5, a: 0.1 });
    },
    // elle s'écrase par terre : boum, puis pschhh (la roche chaude qui fume)
    lavaThud() {
      tone({ type: 'sine', f: 140, f2: 50, d: 0.3, v: 0.35 });
      noise({ filter: 'lowpass', f: 900, f2: 200, d: 0.3, v: 0.3 });
      noise({ filter: 'bandpass', f: 1800, f2: 2600, d: 0.6, v: 0.06, q: 0.6, a: 0.06, delay: 0.1 });
    },

    // ---- La Grande Glissade ----
    // Malice glisse sur les éboulis : chhh, des petits cailloux qui roulent (k : sa vitesse, un peu plus fort quand elle
    // va vite)
    scree(k) {
      const v = 0.035 + 0.025 * clamp((k || 1) - 0.8, 0, 1);
      noise({ filter: 'bandpass', f: rand(1300, 1900), d: 0.16, v, q: 0.9, a: 0.03 });
      if (Math.random() < 0.5) noise({ filter: 'highpass', f: 3800, d: 0.03, v: 0.04, delay: rand(0, 0.1) });
    },
    // un hérisson de roche se réveille : « ! » un petit grognement de pierre (grrr-oc)
    rockAlert() {
      tone({ type: 'sawtooth', f: 140, f2: 230, d: 0.2, v: 0.07, vib: 30, vibDepth: 20 });
      noise({ filter: 'bandpass', f: 900, d: 0.06, v: 0.12, q: 2, delay: 0.18 });
    },
    // il roule : un grondement de cailloux (toutes les ROCK.rumble secondes)
    rockRumble() {
      noise({ filter: 'lowpass', f: 420, f2: 260, d: 0.3, v: 0.16, a: 0.04 });
      noise({ filter: 'bandpass', f: 1100, d: 0.04, v: 0.06, q: 3, delay: rand(0.05, 0.2) });
    },
    // hop ! il saute un petit trou
    rockHop() {
      tone({ type: 'sine', f: 180, f2: 520, d: 0.16, v: 0.14 });
      noise({ filter: 'lowpass', f: 600, d: 0.08, v: 0.12 });
    },
    // bonk ! il se cogne contre un rocher (et des petites étoiles qui tintent)
    rockBonk() {
      tone({ type: 'sine', f: 140, f2: 70, d: 0.3, v: 0.35 });
      noise({ filter: 'lowpass', f: 1200, f2: 300, d: 0.2, v: 0.25 });
      for (let i = 0; i < 3; i++) tone({ type: 'sine', f: 1800 + i * 300, d: 0.08, v: 0.04, delay: 0.2 + i * 0.1 });
    },
    // il s'arrête tout étourdi (en bas de la pente, au bord d'un trou) : ouiii-ouiii
    rockDizzy() {
      tone({ type: 'sine', f: 900, f2: 500, d: 0.5, v: 0.06, vib: 9, vibDepth: 120 });
    },
    // les cailloux de la boule s'envolent : crrratch
    crumble() {
      for (let i = 0; i < 6; i++) noise({ filter: 'bandpass', f: 900 + i * 260, d: 0.05, v: 0.16, q: 2.5, delay: i * 0.03 });
      noise({ filter: 'lowpass', f: 700, f2: 200, d: 0.25, v: 0.18 });
    },
    // aplatie comme une crêpe, elle se regonfle d'un coup : POP !
    crepePop() {
      tone({ type: 'sine', f: 260, f2: 1500, d: 0.12, v: 0.3 });
      noise({ filter: 'highpass', f: 2500, d: 0.04, v: 0.25 });
      tone({ type: 'triangle', f: 1500, f2: 1900, d: 0.1, v: 0.08, delay: 0.1 });
    },

    // ---- Le Phare sur la Falaise ----
    // un paratonnerre va grésiller : bzz… (u : de 0 à 1, de plus en plus aigu et fort)
    rodHum(u) {
      tone({ type: 'sawtooth', f: 110 + 230 * u, f2: 130 + 260 * u, d: 0.09, v: 0.025 + 0.03 * u, vib: 60, vibDepth: 25 });
      tone({ type: 'square', f: 220 + 460 * u, d: 0.06, v: 0.012 + 0.012 * u });
    },
    // la foudre tombe sur sa pointe : crac ! et un grondement
    rodStrike() {
      noise({ filter: 'highpass', f: 2500, d: 0.25, v: 0.3 });
      noise({ filter: 'lowpass', f: 600, f2: 90, d: 0.9, v: 0.35 });
      tone({ type: 'sawtooth', f: 1600, f2: 120, d: 0.3, v: 0.06, vib: 50, vibDepth: 400 });
    },
    // le bocal à éclairs : un éclair au chocolat tombe dedans (cling ! sur le verre, et ça grésille un tout petit peu) ;
    // plein (le 3e) : une petite montée en plus
    bocalCatch(full) {
      tone({ type: 'sine', f: 2350, d: 0.22, v: 0.09 });
      tone({ type: 'sine', f: 3520, d: 0.16, v: 0.04, delay: 0.02 });
      noise({ filter: 'bandpass', f: 4200, d: 0.12, v: 0.06, q: 3, delay: 0.05 });
      if (full) arp([784, 988, 1319], { type: 'triangle', d: 0.12, v: 0.1, gap: 0.06, delay: 0.12 });
    },
    // Malice relance un éclair : fiouuu, avec un bzz électrique
    bocalThrow() {
      tone({ type: 'sawtooth', f: 300, f2: 1300, d: 0.18, v: 0.05, vib: 60, vibDepth: 120 });
      noise({ filter: 'highpass', f: 3000, f2: 6000, d: 0.16, v: 0.08 });
    },
    // l'éclair lancé électrise un ennemi : bzzzt !
    bocalZap() {
      tone({ type: 'sawtooth', f: 900, f2: 160, d: 0.3, v: 0.07, vib: 50, vibDepth: 260 });
      noise({ filter: 'highpass', f: 3500, d: 0.28, v: 0.14 });
    },
    // il retombe par terre sans rien toucher : pfft, un petit grésillement qui s'éteint
    bocalFizzle() {
      noise({ filter: 'bandpass', f: 3000, f2: 800, d: 0.22, v: 0.08, q: 2 });
    },
    // le bocal est vide : un petit « tuc » sur le verre
    bocalEmpty() { tone({ type: 'sine', f: 1500, f2: 1200, d: 0.07, v: 0.05 }); },
    // la plaque grésille : krrzz
    rodCrackle() {
      noise({ filter: 'bandpass', f: rand(2500, 5000), d: 0.07, v: 0.09, q: 2 });
      tone({ type: 'sawtooth', f: rand(90, 140), d: 0.08, v: 0.03, vib: 70, vibDepth: 40 });
    },

    // les lucioles se mettent à suivre Malice : des petites clochettes qui scintillent
    fireflies() {
      arp([1568, 2093, 2349, 3136], { type: 'sine', d: 0.22, v: 0.045, gap: 0.08 });
    },

    // ---- L'Épouvantail (le boss de la Prairie) ----
    // il se réveille : son piquet grince, puis un petit rire qui fait « hou hou hou »
    scareWake() {
      noise({ filter: 'bandpass', f: 520, f2: 260, d: 0.55, v: 0.14, q: 7 });
      tone({ type: 'sawtooth', f: 150, f2: 115, d: 0.5, v: 0.035, vib: 7, vibDepth: 10 });
      [0.5, 0.72, 0.94].forEach((delay, i) => tone({ type: 'triangle', f: 340 - i * 34, f2: 250 - i * 30, d: 0.18, v: 0.13, delay, vib: 9, vibDepth: 18 }));
    },
    // les grandes tiges de maïs qui poussent et ferment le champ : frrrrr
    cornRustle() {
      noise({ filter: 'bandpass', f: 1600, f2: 2600, d: 0.7, v: 0.09, q: 0.8, a: 0.15 });
      for (let i = 0; i < 4; i++) noise({ filter: 'highpass', f: 3000, d: 0.05, v: 0.05, delay: 0.1 + i * 0.12 });
    },
    // un corbeau croasse : croâ-croâ !
    caw() {
      [0, 0.17].forEach((delay) => {
        tone({ type: 'sawtooth', f: 560, f2: 330, d: 0.14, v: 0.05, vib: 40, vibDepth: 70, delay });
        noise({ filter: 'bandpass', f: 1400, f2: 900, d: 0.12, v: 0.08, q: 3, delay });
      });
    },
    // il plonge : fffiou
    swoosh() { noise({ filter: 'bandpass', f: 600, f2: 2200, d: 0.35, v: 0.12, q: 1.5, a: 0.08 }); },
    // il arrache une citrouille du sol : plop !
    pumpkinPull() {
      tone({ type: 'sine', f: 260, f2: 720, d: 0.12, v: 0.2 });
      noise({ f: 600, f2: 200, d: 0.15, v: 0.15 });
    },
    // il la lance : vlan !
    pumpkinThrow() { noise({ filter: 'bandpass', f: 400, f2: 1500, d: 0.2, v: 0.25, q: 1.4 }); },
    // une citrouille (ou l'Épouvantail) qui retombe par terre : boum
    pumpkinThud() {
      tone({ type: 'sine', f: 150, f2: 55, d: 0.2, v: 0.32 });
      noise({ f: 380, f2: 120, d: 0.15, v: 0.18 });
    },
    // elle se casse : crac ! (et un petit bruit tout mouillé)
    pumpkinCrack() {
      noise({ filter: 'highpass', f: 1800, d: 0.07, v: 0.25 });
      tone({ type: 'square', f: 380, f2: 110, d: 0.1, v: 0.06 });
      noise({ f: 900, f2: 200, d: 0.2, v: 0.2, delay: 0.04 });
    },
    // un coup sur son chapeau : bonk ! et la paille qui vole
    scareHit() {
      tone({ type: 'triangle', f: 950, f2: 320, d: 0.22, v: 0.25 });
      tone({ type: 'sine', f: 2100, d: 0.25, v: 0.05, delay: 0.03 });
      noise({ filter: 'highpass', f: 3200, f2: 1300, d: 0.45, v: 0.14, delay: 0.05 });
    },
    // il s'effondre en tas de paille : ffffouf…
    scareFall() {
      noise({ f: 1800, f2: 160, d: 0.9, v: 0.32, delay: 0.85 });
      tone({ type: 'sine', f: 330, f2: 70, d: 0.7, v: 0.2, delay: 0.85 });
      tone({ type: 'triangle', f: 600, f2: 200, d: 0.7, v: 0.08, vib: 6, vibDepth: 30 });
    },

    // ---- Pépé Chêne et Ronchon (le boss de la Forêt) ----
    // Pépé Chêne ronfle : rrrron… pfffff
    snore() {
      tone({ type: 'sawtooth', f: 70, f2: 62, d: 0.7, v: 0.05, vib: 26, vibDepth: 12, a: 0.25 });
      noise({ filter: 'lowpass', f: 500, f2: 300, d: 0.7, v: 0.08, a: 0.3 });
      noise({ filter: 'bandpass', f: 1800, f2: 900, d: 0.6, v: 0.05, q: 1.5, a: 0.2, delay: 0.75 });
    },
    // Ronchon le pique : pic ! et Pépé Chêne sursaute (« Hein ?! », une voix grave qui monte)
    oakWake() {
      tone({ type: 'sine', f: 2400, f2: 3200, d: 0.05, v: 0.1 });
      tone({ type: 'triangle', f: 110, f2: 190, d: 0.35, v: 0.22, delay: 0.08, vib: 8, vibDepth: 8 });
      noise({ filter: 'bandpass', f: 900, f2: 2400, d: 0.4, v: 0.08, q: 1, delay: 0.1 });
    },
    // Ronchon grogne : grrrr
    hogGrunt() {
      tone({ type: 'sawtooth', f: 150, f2: 120, d: 0.35, v: 0.06, vib: 34, vibDepth: 22 });
      noise({ filter: 'bandpass', f: 600, d: 0.3, v: 0.08, q: 3 });
    },
    // il gratte le sol : scrich scrich
    hogScratch() {
      for (let i = 0; i < 2; i++) noise({ filter: 'highpass', f: 2600, f2: 1400, d: 0.07, v: 0.1, delay: i * 0.11 });
    },
    // il roule en boule : brrrrr
    hogRoll() { noise({ filter: 'bandpass', f: 380, f2: 700, d: 0.5, v: 0.12, q: 2, a: 0.05 }); },
    // il se cogne : BONG ! et des petites étoiles
    hogBonk() {
      tone({ type: 'triangle', f: 640, f2: 240, d: 0.3, v: 0.25 });
      noise({ f: 900, f2: 200, d: 0.15, v: 0.2 });
      arp([1760, 2093, 2637], { type: 'sine', d: 0.12, v: 0.05, gap: 0.07 });
    },
    // son casque (une cupule de gland) : tonk !
    helmetTonk() {
      tone({ type: 'square', f: 900, f2: 700, d: 0.08, v: 0.06 });
      tone({ type: 'sine', f: 1400, f2: 1300, d: 0.25, v: 0.08, delay: 0.02 });
    },
    // a… a… ATCHOUM ! (le petit « a… » qui monte, puis le gros éternuement)
    sneezeUp() { tone({ type: 'triangle', f: 500, f2: 900, d: 0.5, v: 0.08, vib: 9, vibDepth: 20 }); },
    sneeze() {
      noise({ filter: 'bandpass', f: 2600, f2: 700, d: 0.4, v: 0.35, q: 0.8 });
      tone({ type: 'triangle', f: 700, f2: 250, d: 0.25, v: 0.15 });
    },
    // les piquants qui s'envolent : frrrt !
    spinesFly() { noise({ filter: 'highpass', f: 5000, f2: 2500, d: 0.35, v: 0.12 }); },
    // les feuilles de la couronne s'agitent : un gland tremble là-haut
    acornShake() { noise({ filter: 'bandpass', f: 2200, f2: 3400, d: 0.45, v: 0.08, q: 1.2, a: 0.05 }); },
    // il tombe : fffiiiou
    acornFall() { tone({ type: 'sine', f: 1500, f2: 600, d: 0.45, v: 0.04 }); },
    // il tombe par terre : toc ! (un petit gland se casse : crac !)
    acornLand(big) {
      tone({ type: 'triangle', f: big ? 520 : 760, f2: big ? 300 : 500, d: 0.09, v: 0.22 });
      if (!big) noise({ filter: 'highpass', f: 2500, d: 0.06, v: 0.15, delay: 0.03 });
    },
    // on renvoie un gland : pang ! (et il siffle en repartant)
    acornKick() {
      tone({ type: 'square', f: 300, f2: 900, d: 0.12, v: 0.08 });
      tone({ type: 'sine', f: 900, f2: 1600, d: 0.4, v: 0.05, delay: 0.08 });
    },
    // il touche le nez en nœud de bois : TOC ! (un bruit de bois creux, puis boing)
    noseToc() {
      tone({ type: 'triangle', f: 380, f2: 330, d: 0.12, v: 0.35 });
      tone({ type: 'sine', f: 760, f2: 700, d: 0.18, v: 0.12 });
      tone({ type: 'sine', f: 220, f2: 520, d: 0.3, v: 0.12, delay: 0.12, vib: 14, vibDepth: 30 });
    },
    // la terre se soulève (une racine arrive) : grondement
    rootRumble() { noise({ filter: 'lowpass', f: 220, f2: 140, d: 0.8, v: 0.3, a: 0.2 }); },
    // la racine sort du sol : CRAC !
    rootBurst() {
      noise({ filter: 'highpass', f: 1600, d: 0.08, v: 0.25 });
      noise({ f: 700, f2: 120, d: 0.35, v: 0.3, delay: 0.02 });
      tone({ type: 'sine', f: 180, f2: 70, d: 0.25, v: 0.3 });
    },
    // les fleurs poussent : des petites clochettes
    bloom(i) { tone({ type: 'sine', f: 1200 + (i % 6) * 160, d: 0.18, v: 0.05 }); },
    // Ronchon fait un câlin : mmmh ! (deux notes douces qui montent)
    hug() { arp([660, 880, 1320], { type: 'triangle', d: 0.25, v: 0.12, gap: 0.1 }); },

    // ---- Bourrasque, le nuage enrhumé, et sa toupie (le boss de la Vallée des Orages) ----
    // il ronfle, le nez bouché : rrrron… snif !
    gustSnore() {
      tone({ type: 'sawtooth', f: 95, f2: 82, d: 0.6, v: 0.04, vib: 22, vibDepth: 10, a: 0.2 });
      noise({ filter: 'bandpass', f: 1200, f2: 2600, d: 0.18, v: 0.07, q: 2, delay: 0.75 });
    },
    // snif !
    gustSniff() { noise({ filter: 'bandpass', f: 1400, f2: 3000, d: 0.16, v: 0.09, q: 2 }); },
    // il se mouche : POUÊÊÊT ! (comme une trompette enrouée)
    gustHonk() {
      tone({ type: 'sawtooth', f: 330, f2: 290, d: 0.55, v: 0.08, vib: 9, vibDepth: 14, a: 0.03 });
      tone({ type: 'square', f: 660, f2: 560, d: 0.45, v: 0.025, vib: 9, vibDepth: 20, a: 0.03 });
      noise({ filter: 'bandpass', f: 900, d: 0.5, v: 0.08, q: 1.5 });
    },
    // sa toupie arrive : fffffouuu (un tourbillon de vent)
    toupieWhirl() { noise({ filter: 'bandpass', f: 300, f2: 1400, d: 0.8, v: 0.16, q: 1.2, a: 0.2 }); },
    // elle aspire : un grand souffle qui monte
    toupieSuck() {
      noise({ filter: 'bandpass', f: 1800, f2: 400, d: 1.0, v: 0.14, q: 1.4, a: 0.3 });
      tone({ type: 'sine', f: 180, f2: 120, d: 0.9, v: 0.06, vib: 7, vibDepth: 18 });
    },
    // elle emporte Malice tout là-haut : wiiiii !
    toupieLift() {
      tone({ type: 'triangle', f: 320, f2: 1400, d: 0.9, v: 0.1, vib: 16, vibDepth: 40 });
      noise({ filter: 'bandpass', f: 500, f2: 2200, d: 0.9, v: 0.1, q: 1.5 });
    },
    // on saute sur le nuage : pouf ! (tout mou)
    cloudPouf() {
      noise({ filter: 'lowpass', f: 900, f2: 200, d: 0.3, v: 0.32 });
      tone({ type: 'sine', f: 260, f2: 520, d: 0.25, v: 0.16 });
    },
    // la toupie a des chatouilles : hi hi !
    giggle() { arp([1320, 1568, 1320, 1760], { type: 'triangle', d: 0.07, v: 0.07, gap: 0.075 }); },
    // elle éclate de rire : HA HA HA HA !
    laugh() {
      for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: 760 - i * 40, f2: 600 - i * 40, d: 0.12, v: 0.1, delay: i * 0.16, vib: 20, vibDepth: 30 });
    },
    // la grêle se forme dans un petit nuage : cric-crac
    hailForm() { for (let i = 0; i < 4; i++) noise({ filter: 'highpass', f: 4200, d: 0.03, v: 0.1, delay: i * 0.07 }); },
    // un grêlon rebondit par terre : tic !
    hailLand() {
      tone({ type: 'sine', f: 3100, f2: 2500, d: 0.07, v: 0.1 });
      noise({ filter: 'highpass', f: 6000, d: 0.04, v: 0.08 });
    },
    // une cloche sonne (i : laquelle des trois) : ding !
    bellDing(i) {
      const f = [784, 988, 1175][i % 3];
      tone({ type: 'sine', f, d: 1.4, v: 0.12 });
      tone({ type: 'sine', f: f * 2.76, d: 0.6, v: 0.04 });
      tone({ type: 'triangle', f: f * 0.5, d: 0.9, v: 0.05 });
    },
    // l'arc-en-ciel apparaît : un grand glissando de clochettes
    rainbow() { arp([523, 659, 784, 988, 1175, 1319, 1568, 2093], { type: 'sine', d: 0.35, v: 0.07, gap: 0.08 }); },
    // il pleure : une grosse averse
    downpour() { noise({ filter: 'lowpass', f: 2600, f2: 1800, d: 1.7, v: 0.12, a: 0.25 }); },
    // la petite brise qui s'envole : fffiou
    breeze() { noise({ filter: 'bandpass', f: 700, f2: 2400, d: 1.2, v: 0.08, q: 1.5, a: 0.2 }); },
    // il redevient gentil : un petit air tout content
    scareFriend() { arp([523, 659, 784, 1047, 784, 1047], { type: 'triangle', d: 0.14, v: 0.14, gap: 0.09 }); },

    // ---- Maman Aigle (le boss des Pentes du Volcan) ----
    // son grand cri avant de piquer : kiiiii ! (qui descend, en tremblant)
    eagleCry() {
      tone({ type: 'triangle', f: 2300, f2: 1500, d: 0.55, v: 0.1, vib: 28, vibDepth: 60, a: 0.02 });
      tone({ type: 'sine', f: 3400, f2: 2500, d: 0.4, v: 0.035, a: 0.02 });
    },
    // un grand coup d'ailes : fwoump
    eagleFlap() { noise({ filter: 'lowpass', f: 650, f2: 220, d: 0.2, v: 0.12 }); },
    // elle pique : un sifflement qui monte
    eagleDive() { noise({ filter: 'bandpass', f: 500, f2: 2600, d: 0.42, v: 0.14, q: 2 }); },
    // elle arrive en bas : pouf, de la poussière
    eagleThud() {
      noise({ f: 500, f2: 120, d: 0.3, v: 0.26 });
      tone({ type: 'triangle', f: 140, f2: 70, d: 0.2, v: 0.18 });
    },
    // le rase-mottes : un grand fffouuu
    eagleSwoop() { noise({ filter: 'bandpass', f: 1800, f2: 400, d: 0.9, v: 0.14, q: 1.2, a: 0.1 }); },
    // surprise ! hiii !
    eagleSurprise() { tone({ type: 'triangle', f: 900, f2: 2200, d: 0.3, v: 0.11, vib: 30, vibDepth: 50 }); },
    // elle bâille : ooouaaah…
    eagleYawn() { tone({ type: 'sawtooth', f: 520, f2: 240, d: 1.1, v: 0.04, vib: 5, vibDepth: 20, a: 0.25 }); },
    // des œufs qui roulent : toc toc toc
    eggRoll() { for (let i = 0; i < 6; i++) tone({ type: 'sine', f: 1300 - i * 70, d: 0.05, v: 0.07, delay: i * 0.12 }); },
    // on ramasse un œuf (ou un morceau du dessin)
    eggPick() { arp([660, 880], { type: 'triangle', d: 0.1, v: 0.1, gap: 0.07 }); },
    // il retourne dans le nid : un petit air content
    eggNest() { arp([523, 659, 784, 1047], { type: 'triangle', d: 0.14, v: 0.11, gap: 0.07 }); },
    // une brindille : crac
    twig() {
      noise({ filter: 'highpass', f: 2500, d: 0.05, v: 0.12 });
      tone({ type: 'triangle', f: 700, f2: 500, d: 0.06, v: 0.06 });
    },
    // une note de musique attrapée : do, ré, mi
    noteGet(i) {
      const f = [523, 587, 659][i % 3];
      tone({ type: 'sine', f, d: 0.7, v: 0.13 });
      tone({ type: 'sine', f: f * 2, d: 0.35, v: 0.04 });
    },
    // les coquilles qui craquent
    eggCrack() { for (let i = 0; i < 6; i++) noise({ filter: 'highpass', f: 3000, d: 0.05, v: 0.12, delay: i * 0.13 }); },
    // un aiglon : piou !
    peep() { tone({ type: 'sine', f: 1800, f2: 2700, d: 0.12, v: 0.09 }); },
    // un bisou : smack !
    kiss() {
      noise({ filter: 'bandpass', f: 2200, d: 0.06, v: 0.15, q: 3 });
      tone({ type: 'sine', f: 900, f2: 1400, d: 0.1, v: 0.08, delay: 0.03 });
    },
    // la plume dorée (et le dessin entier) : des clochettes
    goldFeather() { arp([1047, 1319, 1568, 2093, 2637], { type: 'sine', d: 0.4, v: 0.07, gap: 0.08 }); },
    // un grand coup de vent (le nid abîmé, le dessin qui s'envole)
    gust() { noise({ filter: 'bandpass', f: 400, f2: 1600, d: 1.2, v: 0.16, q: 0.8, a: 0.15 }); },

    // ---- Le Professeur Fumerolle (le boss du Cœur du Volcan) ----
    // un sifflet de locomotive : tchouuu ! (ses ailes se déplient, sa chaudière crache, la pince à vapeur arrive)
    fumeWhistle() {
      tone({ type: 'sine', f: 740, d: 0.55, v: 0.07, a: 0.04, vib: 7, vibDepth: 6 });
      tone({ type: 'sine', f: 932, d: 0.55, v: 0.05, a: 0.04, vib: 7, vibDepth: 6 });
      noise({ filter: 'highpass', f: 2400, d: 0.5, v: 0.06, a: 0.03 });
    },
    // du caramel dans son tuyau : kof ! kof ! (un tuyau qui tousse)
    fumeCough() {
      for (let i = 0; i < 2; i++) {
        noise({ filter: 'bandpass', f: 500, f2: 220, d: 0.16, v: 0.2, q: 1.2, delay: i * 0.24 });
        tone({ type: 'triangle', f: 160, f2: 90, d: 0.12, v: 0.1, delay: i * 0.24 });
      }
    },
    // ses robots sautent : boing ! (un ressort de métal)
    fumeBoing() { tone({ type: 'square', f: 300, f2: 700, d: 0.18, v: 0.05, vib: 30, vibDepth: 40 }); },
    // un robot tombe, ou la boule de robots : clang !
    fumeClang() {
      tone({ type: 'square', f: 880, f2: 820, d: 0.3, v: 0.05 });
      tone({ type: 'triangle', f: 1310, d: 0.25, v: 0.05 });
      noise({ filter: 'highpass', f: 3000, d: 0.12, v: 0.1 });
    },
    // ils s'emmêlent : bing, bang, boing, en tournant
    fumeTangle() {
      for (let i = 0; i < 6; i++) tone({ type: i % 2 ? 'square' : 'triangle', f: 400 + ((i * 3) % 5) * 120, f2: 300, d: 0.12, v: 0.05, delay: i * 0.18 });
    },
    // on tire la poignée de la cage : dring ! et la chaîne qui descend d'un cran : clac
    fumePull() {
      tone({ type: 'sine', f: 1760, d: 0.3, v: 0.07 });
      tone({ type: 'sine', f: 2217, d: 0.3, v: 0.05, delay: 0.05 });
      for (let i = 0; i < 4; i++) tone({ type: 'square', f: 220 - i * 15, d: 0.04, v: 0.05, delay: 0.15 + i * 0.07 });
    },
    // il remonte sa cage d'un cran : la manivelle
    fumeWinch() { for (let i = 0; i < 5; i++) tone({ type: 'square', f: 180 + i * 25, d: 0.04, v: 0.05, delay: i * 0.08 }); },
    // la cage se pose sur l'île : ding !
    fumeLand() {
      tone({ type: 'sine', f: 1047, d: 1.2, v: 0.1 });
      tone({ type: 'sine', f: 2093, d: 0.6, v: 0.04 });
      noise({ filter: 'lowpass', f: 500, d: 0.3, v: 0.2 });
    },
    // sa grande chaudière gronde (elle va cracher)
    fumeBoiler() {
      noise({ filter: 'lowpass', f: 260, f2: 160, d: 0.9, v: 0.22, a: 0.1 });
      tone({ type: 'sawtooth', f: 70, f2: 90, d: 0.8, v: 0.04, a: 0.1 });
    },
    // une boule de suie tombe : pouf !
    fumeSoot() { noise({ filter: 'lowpass', f: 900, f2: 200, d: 0.35, v: 0.24 }); },
    // il ouvre la cage : clic, et un petit air tout content
    fumeOpen() {
      tone({ type: 'square', f: 1500, d: 0.04, v: 0.06 });
      arp([523, 659, 784, 1047, 1319], { type: 'triangle', d: 0.16, v: 0.12, gap: 0.09 });
    },
    // le bébé oiseau, dans sa cage, chante un bout de sa chanson triste (le i-ième, sifflé ; k : de plus en plus fort, à
    // mesure que la cage descend) : les mêmes notes que le début de 'chanson-triste'
    fumeSadPhrase(i, k = 1) {
      const P = [[880, 1047, 988, 880, 659], [698, 659, 587, 523, 494], [880, 1047, 988, 880, 659, 698, 659], [587, 494, 523, 494, 440]][i % 4];
      P.forEach((f, j) => {
        const last = j === P.length - 1;
        tone({ type: 'sine', f, d: last ? 0.6 : 0.28, v: 0.075 * k, a: 0.03, vib: 6, vibDepth: last ? 8 : 4, delay: j * 0.3 });
      });
    },
    // les invités disent bravo : un petit « ta-da » chacun, de plus en plus haut
    fumeBravo(i) {
      const f = [523, 587, 659, 698, 784, 880, 988][i % 7];
      tone({ type: 'triangle', f, d: 0.18, v: 0.1 });
      tone({ type: 'triangle', f: f * 1.5, d: 0.3, v: 0.08, delay: 0.1 });
    },
  };

  // ---------- Instruments ----------
  // Chaque instrument : forme d'onde, enveloppe (a = attaque, d = déclin, s = niveau tenu, r = relâche),
  // p = harmoniques en plus [rapport, niveau, déclin], f = filtre, det = désaccord, vib = vibrato, trem = trémolo.
  const INST = {
    square: { w: 'square', a: 0.012, s: 1, r: 0.03 },
    triangle: { w: 'triangle', a: 0.012, s: 1, r: 0.03 },
    pulse: { w: 'pulse25', a: 0.004, d: 0.3, s: 0.7, r: 0.03 },
    tri: { w: 'triangle', a: 0.004, s: 1, r: 0.02 },
    steel: { w: 'sine', a: 0.003, d: 0.45, s: 0, ring: true, r: 0.08, p: [[2, 0.5, 0.3], [3.01, 0.32, 0.1], [4.16, 0.18, 0.05]] },
    marimba: { w: 'sine', a: 0.002, d: 0.3, s: 0, ring: true, p: [[4, 0.3, 0.04], [9.9, 0.08, 0.02]] },
    guitar: { w: 'triangle', a: 0.003, d: 0.35, s: 0, ring: true, f: 2200, p: [[2, 0.3, 0.12]] },
    pizz: { w: 'triangle', a: 0.003, d: 0.22, s: 0, ring: true, r: 0.05 },
    flute: { w: 'sine', a: 0.05, s: 0.9, r: 0.08, vib: [5.2, 12, 0.15], p: [[2, 0.18, 0], [3, 0.07, 0]] },
    harp: { w: 'triangle', a: 0.003, d: 0.6, s: 0, ring: true, f: 3000, p: [[2, 0.25, 0.3]] },
    reed: { w: 'reed', a: 0.035, s: 0.85, r: 0.06, f: 1600, vib: [5, 8, 0.2] },
    upright: { w: 'triangle', a: 0.004, d: 0.5, s: 0.25, r: 0.06, f: 900, p: [[2, 0.25, 0.08]] },
    vibes: { w: 'sine', a: 0.003, d: 0.9, s: 0, ring: true, trem: [5.5, 0.35], p: [[4, 0.2, 0.08]] },
    epiano: { w: 'sine', a: 0.004, d: 0.8, s: 0.25, r: 0.15, p: [[2, 0.2, 0.3], [7, 0.12, 0.05]] },
    saw: { w: 'sawtooth', a: 0.008, d: 0.2, s: 0.85, r: 0.05, det: 12, f: 2600 },
    pluck: { w: 'sawtooth', a: 0.002, d: 0.12, s: 0, ring: true, f: { f0: 3500, f1: 600, t: 0.12 } },
    synbass: { w: 'sawtooth', a: 0.004, d: 0.15, s: 0.6, r: 0.04, q: 4, f: { f0: 1400, f1: 400, t: 0.1 } },
    accordion: { w: 'sawtooth', a: 0.03, s: 0.9, r: 0.06, det: 14, f: 2200, vib: [6, 6, 0.1] },
    glock: { w: 'sine', a: 0.002, d: 0.5, s: 0, ring: true, p: [[2.76, 0.35, 0.08], [5.4, 0.15, 0.04]] },
    tuba: { w: 'sawtooth', a: 0.02, d: 0.2, s: 0.7, r: 0.06, f: 500 },
    brass: { w: 'sawtooth', a: 0.025, d: 0.25, s: 0.8, r: 0.06, det: 8, f: { f0: 500, f1: 2400, t: 0.06, sus: 1600 } },
    organ: { w: 'organ', a: 0.01, s: 1, r: 0.06 },
    strings: { w: 'sawtooth', a: 0.25, s: 0.9, r: 0.35, det: 16, f: 1700, vib: [5, 5, 0.3] },
    // piano : une corde frappée, qui sonne longtemps en s'éteignant (le Piano de Basalte)
    piano: { w: 'triangle', a: 0.002, d: 0.6, s: 0.15, r: 0.25, f: 2800, p: [[2, 0.4, 0.3], [3, 0.14, 0.1], [4, 0.07, 0.05]] },
    // célesta : petite cloche douce (la grotte)
    celesta: { w: 'sine', a: 0.002, d: 0.7, s: 0, ring: true, r: 0.1, p: [[2, 0.3, 0.15], [4, 0.12, 0.05]] },
    // flûte de pan : souffle doux avec un vibrato lent (les nuages)
    panflute: { w: 'sine', a: 0.06, s: 0.85, r: 0.12, vib: [4.5, 14, 0.2], p: [[2, 0.1, 0], [3, 0.04, 0]] },
    // orgue de barbarie (calliope) : tuyaux qui tremblent (les bonbons)
    calliope: { w: 'sine', a: 0.01, s: 0.9, r: 0.04, vib: [7, 18, 0.02], p: [[2, 0.5, 0], [3, 0.25, 0], [4, 0.12, 0]] },
    // sifflet d'oiseau : vibrato très rapide qui fait des trilles (la famille oiseau)
    whistle: { w: 'sine', a: 0.01, d: 0.12, s: 0.6, r: 0.04, vib: [17, 70, 0] },
  };

  const WAVES = {};
  function setWave(osc, name) {
    if (name === 'sine' || name === 'square' || name === 'sawtooth' || name === 'triangle') {
      osc.type = name;
      return;
    }
    if (!WAVES[name]) {
      const N = 40;
      const re = new Float32Array(N);
      const im = new Float32Array(N);
      if (name === 'pulse25') {
        for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25);
      } else if (name === 'organ') {
        [[1, 1], [2, 0.7], [3, 0.35], [4, 0.45], [6, 0.2], [8, 0.25]].forEach(([n, x]) => { im[n] = x; });
      } else {
        // anche (clarinette) : surtout les harmoniques impaires
        for (let n = 1; n < N; n += 2) im[n] = 1 / n;
        im[2] = 0.08;
      }
      WAVES[name] = ac.createPeriodicWave(re, im);
    }
    osc.setPeriodicWave(WAVES[name]);
  }

  function playInst(name, f, t, dur, v) {
    const P = INST[name] || INST.square;
    const a = P.a || 0.01;
    const r = P.r || 0.04;
    const s = P.s == null ? 1 : P.s;
    const end = t + Math.max(P.ring ? Math.max(dur, (P.d || 0.3) * 2.5) : dur, a + 0.01);
    const stop = end + r * 6;
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(v, t + a);
    if (s < 1) env.gain.setTargetAtTime(Math.max(v * s, 0.0001), t + a, P.d || 0.2);
    env.gain.setTargetAtTime(0.0001, end, r);
    let out = env;
    if (P.trem) {
      const tg = ac.createGain();
      tg.gain.value = 1 - P.trem[1] / 2;
      const lfo = ac.createOscillator();
      const lg = ac.createGain();
      lfo.frequency.value = P.trem[0];
      lg.gain.value = P.trem[1] / 2;
      lfo.connect(lg);
      lg.connect(tg.gain);
      lfo.start(t);
      lfo.stop(stop);
      env.connect(tg);
      out = tg;
    }
    out.connect(instBus);
    let input = env;
    if (P.f) {
      const fl = ac.createBiquadFilter();
      fl.type = 'lowpass';
      fl.Q.value = P.q || 0.7;
      if (typeof P.f === 'number') {
        fl.frequency.value = P.f;
      } else {
        fl.frequency.setValueAtTime(P.f.f0, t);
        fl.frequency.exponentialRampToValueAtTime(P.f.f1, t + P.f.t);
        if (P.f.sus) fl.frequency.setTargetAtTime(P.f.sus, t + P.f.t, 0.15);
      }
      fl.connect(env);
      input = fl;
    }
    const oscs = [];
    const dets = P.det ? [-P.det / 2, P.det / 2] : [0];
    dets.forEach((dt) => {
      const o = ac.createOscillator();
      setWave(o, P.w);
      o.frequency.value = f;
      o.detune.value = dt;
      const g = ac.createGain();
      g.gain.value = 1 / dets.length;
      o.connect(g);
      g.connect(input);
      oscs.push(o);
    });
    (P.p || []).forEach(([ratio, level, decay]) => {
      const o = ac.createOscillator();
      o.frequency.value = f * ratio;
      const g = ac.createGain();
      g.gain.setValueAtTime(level, t);
      if (decay) g.gain.setTargetAtTime(0.0001, t, decay);
      o.connect(g);
      g.connect(input);
      oscs.push(o);
    });
    if (P.vib) {
      const lfo = ac.createOscillator();
      const lg = ac.createGain();
      lfo.frequency.value = P.vib[0];
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * (Math.pow(2, P.vib[1] / 1200) - 1), t + P.vib[2] + 0.1);
      lfo.connect(lg);
      oscs.forEach((o) => lg.connect(o.frequency));
      lfo.start(t);
      lfo.stop(stop);
    }
    oscs.forEach((o) => {
      o.start(t);
      o.stop(stop);
    });
  }

  function noiseHit(t, type, freq, q, v, d, attack) {
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filt = ac.createBiquadFilter();
    filt.type = type;
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (attack || 0.002));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(filt);
    filt.connect(g);
    g.connect(musicBus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + d + 0.02);
    return filt;
  }

  function thump(t, f0, f1, d, v, type) {
    const osc = ac.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8);
    const g = ac.createGain();
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g);
    g.connect(musicBus);
    osc.start(t);
    osc.stop(t + d + 0.02);
  }

  // k grosse caisse, s caisse claire, h charleston, o charleston ouvert, r clave, x shaker, c cymbale,
  // y ride, m timbale, t tom, b balai, p claquement de mains, n tonnerre, d goutte d'eau, w wood-block,
  // g grillon
  function playDrum(k, t, v) {
    switch (k) {
      case 'g': [0, 0.035, 0.07].forEach((dt) => thump(t + dt, 4400, 4250, 0.025, 0.022 * v, 'square')); break;
      case 'd': thump(t, 1700, 520, 0.09, 0.14 * v); thump(t + 0.07, 2400, 1800, 0.05, 0.05 * v); break;
      case 'w': thump(t, 900, 850, 0.06, 0.25 * v, 'triangle'); noiseHit(t, 'bandpass', 1500, 4, 0.06 * v, 0.03); break;
      case 'k': thump(t, 150, 45, 0.14, 0.5 * v); break;
      case 's': noiseHit(t, 'bandpass', 1800, 1, 0.32 * v, 0.11); thump(t, 220, 160, 0.06, 0.12 * v, 'triangle'); break;
      case 'h': noiseHit(t, 'highpass', 7000, 1, 0.12 * v, 0.035); break;
      case 'o': noiseHit(t, 'highpass', 6500, 1, 0.1 * v, 0.25); break;
      case 'r': thump(t, 2500, 2400, 0.035, 0.12 * v); noiseHit(t, 'highpass', 4000, 1, 0.05 * v, 0.015); break;
      case 'x': noiseHit(t, 'highpass', 5500, 1, 0.07 * v, 0.06, 0.012); break;
      case 'c': noiseHit(t, 'highpass', 4500, 0.7, 0.12 * v, 1.2); break;
      case 'y': noiseHit(t, 'bandpass', 6500, 3, 0.1 * v, 0.3); thump(t, 4200, 4100, 0.12, 0.012 * v, 'square'); break;
      case 'm': thump(t, 95, 72, 0.7, 0.42 * v); noiseHit(t, 'lowpass', 300, 1, 0.08 * v, 0.25); break;
      case 't': thump(t, 170, 105, 0.22, 0.38 * v); break;
      case 'b': noiseHit(t, 'bandpass', 3000, 0.7, 0.14 * v, 0.18, 0.02); break;
      case 'p': [0, 0.012, 0.024].forEach((dt) => noiseHit(t + dt, 'bandpass', 1300, 1.5, 0.22 * v, 0.07)); break;
      case 'n': noiseHit(t, 'lowpass', 260, 0.8, 0.5 * v, 2.6, 0.06); thump(t, 70, 38, 1.8, 0.3 * v); break;
      default: break;
    }
  }

  // ---------- Musique ----------
  // Les morceaux des niveaux et de l'étoile sont fabriqués dans music.js (variations sur Super Mario Bros.).
  // Les petits morceaux ci-dessous sont écrits case par case (une case = une croche) :
  // "-" prolonge la note précédente, "." est un silence, "|" sépare les mesures (ignoré).
  const SONGS = {
    // la berceuse que Malice chante à Maman Aigle (avec les trois notes attrapées : do, ré, mi) : « Au clair de la
    // lune » (chanson traditionnelle), tout doucement, au célesta, avec la harpe en dessous
    berceuse: {
      bpm: 160, once: true,
      tracks: [
        { w: 'celesta', v: 0.2, n: 'C5 - C5 - C5 - D5 - | E5 - - - D5 - - - | C5 - E5 - D5 - D5 - | C5 - - - - - - -' },
        { w: 'harp', v: 0.09, n: 'C3 G3 E4 G3 C3 G3 E4 G3 | C3 G3 E4 G3 G2 D3 B3 D3 | C3 G3 E4 G3 G2 D3 B3 D3 | C3 G3 E4 G3 C4 - - -' },
      ],
    },
    // la chanson triste du bébé oiseau, dans sa cage, au bout du combat contre le Professeur Fumerolle : en la mineur,
    // tout doucement, sifflée (comme un oiseau), avec la harpe en dessous ; elle dit qu'il veut rentrer chez lui
    'chanson-triste': {
      bpm: 96, once: true,
      tracks: [
        { w: 'whistle', v: 0.1, n: 'A5 - C6 - B5 - A5 - | E5 - - - - - . . | F5 - E5 - D5 - C5 - | B4 - - - - - . . | A5 - C6 - B5 - A5 - | E5 - - - F5 - E5 - | D5 - B4 - C5 - B4 - | A4 - - - - - - -' },
        { w: 'harp', v: 0.08, n: 'A2 E3 A3 C4 A2 E3 A3 C4 | E2 B2 E3 G3 E2 B2 E3 G3 | D3 A3 D4 F4 D3 A3 D4 F4 | E2 B2 E3 G#3 E2 B2 E3 G#3 | A2 E3 A3 C4 A2 E3 A3 C4 | E2 B2 E3 G3 E2 B2 E3 G3 | D3 A3 D4 F4 E2 B2 E3 G#3 | A2 E3 A3 C4 A3 - - -' },
      ],
    },
    clear: {
      bpm: 160, once: true,
      tracks: [
        { w: 'square', v: 0.06, n: 'G4 C5 E5 G5 C6 E6 G6 - E6 - . . | Ab4 C5 Eb5 Ab5 C6 Eb6 Ab6 - Eb6 - . . | Bb4 D5 F5 Bb5 D6 F6 Bb6 - - - C7 - - - - -' },
        { w: 'triangle', v: 0.17, n: 'C3 - - - - - - - - - . . | Ab2 - - - - - - - - - . . | Bb2 - - - - - - - - - C3 - - - - -' },
      ],
    },
    badge: {
      bpm: 150, once: true,
      tracks: [
        { w: 'square', v: 0.06, n: 'C5 E5 G5 C6 - - E5 G5 C6 E6 - - G5 C6 E6 G6 - - - - - - . .' },
        { w: 'triangle', v: 0.17, n: 'C3 - - - - - A2 - - - - - F2 - - G2 - - C3 - - - - -' },
      ],
    },
    gameover: {
      bpm: 110, once: true,
      tracks: [
        { w: 'square', v: 0.06, n: 'C5 . G4 . E4 - A4 - B4 - A4 - G#4 - Bb4 - G#4 - G4 F4 G4 - - - - -' },
        { w: 'triangle', v: 0.17, n: 'C3 - - - . . A2 - - - . . G#2 - - - . . G2 - - - - -' },
      ],
    },
  };

  const NOTE_BASE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  function noteFreq(n) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    if (!m) return 0;
    const semis = NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) - 4) * 12;
    return 440 * Math.pow(2, semis / 12);
  }

  // Tout morceau devient une liste d'événements triés ; t et d sont en temps (noires).
  function compile(song) {
    if (song.events) return;
    const ev = [];
    if (song.tracks) {
      const tracks = song.tracks.map((tr) => ({ tr, toks: (tr.n || tr.d).split(/\s+/).filter((x) => x && x !== '|') }));
      const len = Math.max(...tracks.map((x) => x.toks.length));
      tracks.forEach(({ tr, toks }) => {
        // une piste plus courte que le morceau recommence (sauf pour les jingles)
        const reps = song.once ? 1 : Math.ceil(len / toks.length);
        for (let k = 0; k < reps; k++) {
          const off = k * toks.length;
          let cur = null;
          toks.forEach((tok, i) => {
            if (off + i >= len) return;
            const t = (off + i) / 2;
            if (tr.d) {
              if (tok !== '.') ev.push({ t, k: tok, v: tr.v });
            } else if (tok === '-') {
              if (cur) cur.d += 0.5 * 0.92;
            } else if (tok === '.') {
              cur = null;
            } else {
              cur = { t, d: 0.5 * 0.92, f: noteFreq(tok), inst: tr.w, v: tr.v };
              ev.push(cur);
            }
          });
        }
      });
      song.beats = len / 2;
    } else {
      song.voices.forEach((vo) => vo.notes.forEach(([t, d, m]) => {
        ev.push({ t, d, f: 440 * Math.pow(2, (m - 69) / 12), inst: vo.inst, v: vo.v });
      }));
      song.drums.forEach(([t, k, vel]) => ev.push({ t, k, v: (song.drumV || 0.55) * (vel == null ? 1 : vel) }));
    }
    ev.sort((x, y) => x.t - y.t);
    song.events = ev;
  }

  let wanted = null;
  let music = null;
  let timer = null;

  function scheduler() {
    if (!music || !ac) return;
    const now = ac.currentTime;
    const song = music.song;
    const beat = 60 / song.bpm;
    for (;;) {
      if (music.pos >= song.events.length) {
        if (song.once) {
          stopSong();
          return;
        }
        music.start += song.beats * beat;
        music.pos = 0;
      }
      const ev = song.events[music.pos];
      let t = music.start + ev.t * beat;
      if (t < now - 0.2) {
        // l'onglet était en pause : on repart d'ici
        music.start += now + 0.05 - t;
        t = now + 0.05;
      }
      if (t > now + 0.15) break;
      if (!muted && !musicOff) {
        if (ev.k) playDrum(ev.k, t, ev.v);
        else if (ev.f) playInst(ev.inst, ev.f, t, ev.d * beat, ev.v);
      }
      music.pos++;
    }
  }

  function startSong(name) {
    const song = SONGS[name];
    if (!song || !ac) return;
    compile(song);
    music = { name, song, pos: 0, start: ac.currentTime + 0.06 };
    if (!timer) timer = setInterval(scheduler, 25);
    scheduler();
  }

  function stopSong() {
    music = null;
  }

  function defineSong(name, song) {
    SONGS[name] = song;
  }

  function playMusic(name) {
    if (wanted === name && music && music.name === name) return;
    wanted = SONGS[name] && SONGS[name].once ? null : name;
    stopSong();
    if (ac) startSong(name);
  }

  function stopMusic() {
    wanted = null;
    stopSong();
  }

  function setMusicVolume(v) {
    musicVol = v;
    if (musicBus) musicBus.gain.setTargetAtTime(musicOff ? 0 : 0.55 * v, ac.currentTime, 0.05);
  }

  function setMusicOff(off) {
    musicOff = !!off;
    setMusicVolume(musicVol);
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.02);
  }

  return {
    unlock,
    sfx,
    playMusic,
    stopMusic,
    defineSong,
    setMusicVolume,
    setMuted,
    isMuted: () => muted,
    setMusicOff,
    isMusicOff: () => musicOff,
    currentSong: () => (music ? music.name : null),
  };
})();
