'use strict';

// =====================================================================
//  LE PROFESSEUR FUMEROLLE : le boss du Cœur du Volcan (tout au fond, dans la Chambre du Magma, au bout du 5-4)
//  Un petit savant tout couvert de suie, avec de grosses lunettes de laiton, une blouse blanche (enfin, grise), des
//  cheveux blancs en pétard et ses machines à vapeur partout. Il veut apprendre à voler : alors il a enfermé le bébé
//  oiseau dans une cage, suspendue au-dessus de l'île du lac de lave, pour l'étudier. Il n'est pas méchant : il a juste
//  tort. Il ne touche jamais Malice lui-même : ce sont ses machines (la vapeur, ses robots, sa chaudière). Il a trois
//  vies (trois petites icônes en haut de l'écran, une par manche : de gauche à droite, la cage, un robot et une aile à
//  vapeur ; c'est l'icône de la manche gagnée qui s'envole), et chaque manche se gagne d'une autre façon :
//   1. Les ailes à vapeur : il vole au-dessus du lac, avec ses ailes et sa petite chaudière sur le dos (son tuyau
//      fume tout le temps). Quand il descend regarder Malice de près (« Fascinant ! Comment fais-tu pour sauter si
//      haut ? »), elle saute et lui lance du caramel (il y en a toujours dans son pot, au bord de l'île) : il entre dans
//      le tuyau, qui tousse (« Kof ! »). Il en faut plusieurs (diff.fumeCaramel : 1 en Bébé… 4 en Difficile) : à chaque
//      fois, il vole un peu plus bas ; au dernier, ses ailes s'arrêtent, et il redescend en planant tout doucement
//      (« Je plane ! »). Les pouvoirs qui renversent, les tirs des pouvoirs et l'étoile bouchent aussi le tuyau. Les
//      chips, non : ça ne colle pas !
//      Son attaque : la douche de vapeur. Son manomètre siffle, des pointillés et un « ! » montrent où, puis il souffle
//      une colonne de vapeur pleine de suie (« Kof kof ! », OUCH.soot) jusqu'au sol.
//   2. Les robots à pistons : il siffle, et ses robots arrivent en marchant au pas (« Tchouf, tchouf ») sur l'île, où
//      sont trois touches de basalte (do, ré, mi). Malice y joue « Au clair de la lune », la berceuse qu'elle a chantée
//      à Maman Aigle (la partition gravée au-dessus de l'île s'allume ; diff.fumeAir : 3 notes en Bébé… l'air entier en
//      Classique et en Difficile). À chaque note juste, les robots font un pas de danse (ils ne font pas mal en
//      dansant) ; en Bébé et en Gentil (diff.fumeDanceAll), toutes les notes les font danser, mais un robot qui vient de
//      danser pour une fausse note (ou une note rejouée sur place) remarche un moment avant de redanser pour une autre.
//      En Classique et en Difficile, une fausse note ne les arrête pas (« Bip ? Ce n'est pas l'air ! »). L'air en
//      entier, ils dansent tant qu'ils s'emmêlent : une grosse boule de robots, qui roule au bout de l'île.
//      Toucher un robot qui marche : « Bong ! » (OUCH.ko). On leur saute dessus (boing : ils sont tout écrasés un
//      moment), le caramel les colle, les pouvoirs qui renversent les font tomber.
//   3. La cage : il ne lui reste que sa grande chaudière, sur la rive : elle crache des boules de suie (une ombre et un
//      « ! » montrent où elles tombent). Sous la cage pend une poignée : Malice saute pour la tirer, et la chaîne
//      descend d'un cran (diff.fumeCrans : 1 en Bébé… 4 en Difficile). À chaque cran, le bébé oiseau chante un bout de
//      sa chanson triste, de plus en plus fort ; mais le professeur tire sa chaîne (diff.fumeRelache, jamais en Bébé) :
//      « Hop ! Hors de portée ! », la poignée remonte tout en haut un moment, et sa chaudière crache aussitôt. Puis la
//      chanson le fait hésiter (« Snif… »), et la cage redescend, un cran plus bas qu'avant. Au dernier cran, elle se pose
//      sur l'île. Tout s'arrête, et dans le silence, le bébé oiseau chante toute sa chanson triste…
//  Ses renforts, selon la difficulté (voir DIFFS dans game.js ; jamais en Bébé) : il souffle dès qu'on ramasse son
//  caramel (« Pas dans mon tuyau ! ») ; en Classique et en Difficile, sa douche recommence aussitôt là où est Malice, sa
//  chaudière crache deux boules à la fois, et un coup fait s'envoler les trois dernières notes jouées, ou remonter la
//  cage d'un cran (le conseil de la manche le dit). Un coup ne jette jamais Malice dans la lave (elle retombe sur place,
//  ou vers la terre ferme) ; en Bébé, la lave de l'arène la fait même rebondir.
//  La fin, la grande fête : le professeur écoute la chanson, et comprend : le bébé oiseau veut rentrer chez lui. Il
//  ouvre la cage. Ses robots se démêlent et dansent, et tous les méchants devenus gentils arrivent pour dire bravo :
//  Bourrasque sur son nuage, avec l'Épouvantail et Ronchon sur le dos, Pépé Chêne sur la toupie, Maman Aigle et ses
//  trois aiglons, et, sur la plaque de basalte au-dessus de l'île, une ribambelle de petits anciens méchants (un
//  escargot, une taupe, un hérisson, un sanglier, une grenouille, un pingouin grincheux, un golem). Le bébé oiseau saute
//  sur la casquette de Malice (des confettis, la musique de la fête) ; puis Maman Aigle descend la chercher, et elles
//  s'envolent sous les bravos : c'est le départ pour le retour à la maison (Game.victory : le bébé oiseau est sauvé, le
//  monde 6 s'ouvre, et la cage ouverte se voit sur la grande carte : le cadeau « cage »).
// =====================================================================

// FUME (en pixels, depuis le sol de l'arène) : view : la caméra pendant le combat (le sol à 100 px du bas de l'écran) ;
// feet : de son milieu à ses pieds ; high : la hauteur de son milieu quand il vole (hors d'atteinte ; un peu plus bas à
// chaque caramel : drop) ; low : quand il descend regarder Malice (lowBebe : en Bébé, juste au-dessus de sa tête : on
// l'atteint sans sauter) ; side : à combien de pixels de Malice il la regarde ; douche (warn : combien de temps elle est
// annoncée, divisé par diff.bossK ; again : celle qui recommence aussitôt ; blow : combien de temps il souffle ; hurt :
// pendant combien de temps de ce souffle elle fait mal ; half : la moitié de sa largeur) ; gap : le temps entre deux
// attaques (sans diff.fumeGap ; divisé par bossK) ; suie : les boules de suie de sa chaudière (warn ; fly : le vol ;
// turn : la part du vol où elle monte tout en haut, au-dessus du « ! », avant de tomber tout droit dessus ; half : la
// moitié de la largeur du nuage de suie qui fait mal en tombant, high : sa hauteur) ; pull : la poignée de la cage
// (rope : sous la cage ; reach : jamais plus haut que ça au-dessus du sol ; reachBebe ; move : le temps d'un cran ; lift :
// de combien la cage monte au-dessus de sa place de départ quand il tire sa chaîne, diff.fumeRelache) ; lost : combien de
// notes de l'air s'envolent quand un coup la touche (diff.fumeDrop) ; bip : le temps entre deux « Ce n'est pas l'air ! » ;
// plaque : la hauteur du dessus de la plaque de basalte où dansent les petits, à la fête
const FUME = {
  view: 440, feet: 38, high: 300, drop: 26, low: 134, lowBebe: 96, side: 110,
  douche: { warn: 1.35, again: 1.05, blow: 0.65, hurt: 0.45, half: 34 },
  gap: 1.6,
  suie: { warn: 1.4, fly: 1.1, turn: 0.55, half: 38, high: 70 },
  pull: { rope: 44, reach: 220, reachBebe: 168, move: 0.75, lift: 18 },
  lost: 3, bip: 2.5, plaque: 212,
};

class ProfesseurFumerolle extends Boss {
  // x : le milieu de la case du &, y : le sol de l'arène
  constructor(world, x, y) {
    super(world, x - 24, y - 84, 48, 84, {
      name: 'Professeur\nFumerolle', song: 'boss-fumerolle', life: 3, intro: 5.6, introShort: 1.8,
    });
    this.groundY = y;
    this.px = x;
    this.py = y - FUME.feet;
    this.mvx = 0;
    this.facing = -1;
    // ce qu'il fait : study (il étudie le bébé oiseau, avant le réveil), fly (il vole tout haut), aim (sa douche est
    // annoncée), blow (il souffle), look (il descend regarder Malice), cough (du caramel dans le tuyau !), conduct (2e
    // manche : il dirige ses robots, au bout de l'île), dance (les robots dansent l'air), boiler (3e manche : il tire le
    // sifflet de sa chaudière), ouch (entre deux manches : cut), beaten (la fin)
    this.act = 'study';
    this.actT = 0;
    this.timer = 0;
    this.plan = 0;
    this.cut = null;
    this.hits = 0;
    this.mark = null;
    this.side = 1;
    this.lookX = x;
    // le dessin : ses ailes (wing : 0 repliées, 1 ouvertes ; flap : le battement), son humeur (mood), ses lunettes
    // (goggles : 0 sur les yeux, 1 relevées sur le front), sa bouche (talk), ses joues roses, ses larmes, la suie qu'il
    // tousse (puff), l'aiguille de son manomètre (gauge), penché (tilt), ses pas (walkPh)
    this.pose = 'study';
    this.wings = false;
    this.wing = 0;
    this.flapT = 0;
    this.flapV = 0;
    this.mood = 'study';
    this.goggles = 0;
    this.talk = 0;
    this.blush = 0;
    this.tears = 0;
    this.puffK = 0;
    this.gauge = 0.2;
    this.tilt = 0;
    this.walkPh = 0;
    this.smokeT = 0;
    this.mumbleT = 1.2;
    this.mumbles = 0;
    this.chatT = 10;
    this.chats = 0;
    this.hintT = 0;
    this.lastEnergy = null;
    // (2e manche : où en était l'air à l'image d'avant : une note est juste si elle le fait avancer ; bipT : le dernier
    // « Ce n'est pas l'air ! » ; wrong : une fausse note vient d'être jouée, pour le conseil)
    this.prog = 0;
    this.bipT = -9;
    this.wrong = false;
    // (3e manche : sniff, il renifle, la chanson le fait hésiter ; songT : le bébé oiseau chante un bout de sa chanson)
    this.sniff = 0;
    this.songT = 0;
    // ses robots (des ennemis à lui, voir FumeRobot), la boule de robots emmêlés (knot), les boules de suie (balls),
    // sa chaudière (boiler : sur la rive de droite), les petits textes qui viennent de sortir (pops)
    this.robots = [];
    this.knot = null;
    this.balls = [];
    this.boiler = null;
    this.pops = [];
    this.later = [];
    this.alarm = false;
    this.ouch = 'soot';
    // la fin : les invités (guests), le bébé oiseau qui s'envole (bird), la musique de la fête (outroSong)
    // (les petits anciens méchants : littles ; les bravos : cheers ; le départ sur le dos de Maman Aigle : ride)
    this.guests = null;
    this.littles = null;
    this.cheers = [];
    this.ride = null;
    this.bird = null;
    this.stand = null;
    this.walkTo = null;
    this.outroSong = null;
  }

  setup() {
    super.setup();
    const w = this.world;
    const A = this.arena;
    // (le sol de l'arène ; l'écran reste sur le lac, le sol à 100 px du bas ; Malice ne monte jamais plus haut que le haut
    // de l'écran)
    A.y1 = this.groundY;
    A.camY = this.groundY - FUME.view;
    A.y0 = A.camY + 6;
    // les sols de l'arène, de gauche à droite (la rive de gauche, l'île, la rive de droite) : entre eux, la lave
    const gr = Math.round(this.groundY / TILE);
    this.segs = [];
    let cur = null;
    for (let c = Math.floor(A.x0 / TILE); c * TILE < A.x1; c++) {
      if (isSolidCh(w.tileAt(c, gr))) {
        if (!cur) this.segs.push(cur = { x0: c * TILE, x1: (c + 1) * TILE });
        else cur.x1 = (c + 1) * TILE;
      } else cur = null;
    }
    // la cage du bébé oiseau (c'est lui qui la dessine : elle descend, elle s'ouvre)
    const C = w.cage || { x: (A.x0 + A.x1) / 2, y: this.groundY - 5.5 * TILE };
    w.cage = null;
    this.cage = { x: C.x, y0: C.y, y: C.y, from: C.y, to: C.y, moveT: 1, notch: 0, door: 0, bird: true, shake: 0, cool: 0, touch: false, swing: 0, away: 0, wind: 0 };
    this.island = this.segAt(C.x) || this.segs[Math.floor(this.segs.length / 2)] || { x0: A.x0, x1: A.x1 };
    // le piano de l'île : ses touches de basalte (do, ré, mi) ; l'air n'est demandé qu'à la 2e manche
    this.piano = w.pianos.find((pn) => pn.keys.length && pn.keys[0].x >= A.x0 && pn.keys[0].x < A.x1) || null;
    this.keyOn = this.piano ? this.piano.keys.map(() => false) : [];
    // sa grande chaudière, sur la rive de droite (et la place où il se tient, aux manches 2 et 3 : au bout de l'île)
    const right = this.segs[this.segs.length - 1];
    this.boiler = { x: right ? Math.min(right.x1 - 60, (right.x0 + right.x1) / 2 + 20) : A.x1 - 80, shake: 0, puff: 0 };
    // (pas tout au bout : sur un petit téléphone, le bout de l'île est sous les boutons)
    this.standX = this.island.x1 - 70;
    // le pot de caramel du professeur, au bout de l'île (son goûter) : il repousse quand on n'en a presque plus
    this.addSource('caramel', this.island.x0 + 26, this.groundY);
    this.lookX = this.px;
  }

  get cx() { return this.px; }

  // le sol (un des trois) sous x, ou null (la lave)
  segAt(x) {
    return this.segs.find((s) => x >= s.x0 && x < s.x1) || null;
  }

  // la place la plus proche de x sur la terre ferme, à au moins m pixels d'un bord de lave
  solidX(x, m) {
    let best = null;
    let bd = Infinity;
    for (const s of this.segs) {
      const mm = Math.min(m, (s.x1 - s.x0) / 2);
      const xx = clamp(x, s.x0 + mm, s.x1 - mm);
      if (Math.abs(xx - x) < bd) {
        bd = Math.abs(xx - x);
        best = xx;
      }
    }
    return best === null ? x : best;
  }

  caramelNeeded() { return this.world.diff.fumeCaramel || 2; }
  notchesNeeded() { return this.world.diff.fumeCrans || 2; }
  highY() { return this.groundY - FUME.high + this.hits * FUME.drop; }
  lowY() { return this.groundY - (this.k < 0.9 ? FUME.lowBebe : FUME.low); }

  // ---------- Avant et pendant le réveil ----------
  // Il étudie le bébé oiseau, le nez en l'air, et il note tout dans son carnet (« Hmm… trois battements d'ailes… »).
  asleep(dt) {
    const w = this.world;
    this.pose = 'study';
    this.mood = 'study';
    this.facing = Math.sign(this.cage.x - this.px) || -1;
    this.mumbleT -= dt;
    if (this.mumbleT > 0) return;
    this.mumbleT = 2.6;
    const L = ['Hmm… fascinant…', 'Trois battements d\'ailes…', 'Note : les plumes, c\'est léger.', 'Hmm… et si j\'essayais ?'];
    if (w.onScreen({ x: this.px - 60, y: this.py - 80, w: 120, h: 120 }, 40)) this.pop(this.px, this.py - 70, L[this.mumbles++ % L.length], '#e8e4f0', 15);
  }

  // Le réveil : il découvre Malice, se présente, et s'envole avec ses ailes à vapeur. Quand on revient après avoir perdu
  // une vie, c'est bien plus court.
  wake(dt, k) {
    const t = this.stateT;
    const w = this.world;
    if (this.short) {
      if (this.once('w-short')) {
        this.mood = 'happy';
        this.speak('Encore toi ? Regarde-moi voler !', 1.6);
        this.unfold();
      }
      if (t > 0.6) this.takeoff(dt);
    } else {
      if (t < 0.8) this.asleep(dt);
      if (t > 0.8 && this.once('w-see')) {
        this.mood = 'surprised';
        this.pose = 'stand';
        this.facing = -1;
        this.puffK = 1;
        w.popText(this.px, this.py - 90, '!', '#ffffff', 34);
        Sound.sfx.eagleSurprise();
      }
      if (t > 1.3 && this.once('w-hello')) {
        this.mood = 'happy';
        this.speak('Oh ! Une visiteuse ! Bonjour, je suis le Professeur Fumerolle !', 2);
      }
      if (t > 3.3 && this.once('w-fly')) {
        this.speak('J\'étudie ce petit oiseau pour apprendre à voler… Regarde mes ailes à vapeur !', 2.2);
        this.unfold();
      }
      if (t > 4.6) this.takeoff(dt);
    }
    if (k >= 1) {
      this.mood = 'happy';
      this.fly(1.2 / this.k);
      // (il commence par descendre regarder Malice : on peut tout de suite lui lancer du caramel)
      this.plan = 1;
    }
  }

  // ses ailes se déplient : tchou !
  unfold() {
    this.wings = true;
    Sound.sfx.fumeWhistle();
    this.world.puff(this.px - this.facing * 19, this.py - 84, '#ffffff');
  }

  takeoff(dt) {
    this.pose = 'fly';
    this.goTo(this.px - 60, this.highY(), 260, dt);
  }

  // ---------- Le combat ----------
  fight(dt) {
    const w = this.world;
    const p = w.player;
    this.actT += dt;
    this.hintT += dt;
    if (this.act === 'ouch') this.between(dt);
    else if (this.phase === 0) this.flying(dt);
    else if (this.phase === 1) this.robotsFight(dt);
    else this.cageFight(dt);
    this.updateBalls(dt);
    // Malice a mal (diff.fumeDrop : des notes de l'air s'envolent, la cage remonte d'un cran)
    const hurt = !p.dead && this.lastEnergy !== null && p.energy < this.lastEnergy;
    if (hurt && w.diff.fumeDrop) this.setback();
    this.lastEnergy = p.energy;
    this.prog = this.piano ? this.piano.progress : 0;
    this.edgeBrake(p);
    this.advise();
    this.chatter(dt);
  }

  // Une seule chose à la fois, et seulement quand Malice est par terre (ou presque) et peut voir venir.
  canAct() {
    const p = this.world.player;
    if (p.dead || p.carry || p.hurtT > 0 || p.tumbling() || this.grace > 0 || this.recover > 0) return false;
    return p.onGround || p.y + p.h > this.groundY - 3 * TILE;
  }

  // il remonte voler tout haut (et attaque dans timer secondes)
  fly(timer) {
    this.act = 'fly';
    this.actT = 0;
    this.timer = timer;
    this.pose = 'fly';
  }

  gapT() { return (this.world.diff.fumeGap || FUME.gap) / this.k; }

  // ---- 1re manche : il vole ----
  flying(dt) {
    const w = this.world;
    const p = w.player;
    const A = this.arena;
    switch (this.act) {
      case 'fly': {
        // il vole au-dessus de Malice, un peu à côté, en battant des ailes
        let x = p.cx + this.side * 170;
        if (x < A.x0 + 90 || x > A.x1 - 90) {
          this.side = -this.side;
          x = p.cx + this.side * 170;
        }
        this.goTo(clamp(x, A.x0 + 90, A.x1 - 90), this.highY() + Math.sin(this.t * 1.6) * 12, 230, dt);
        this.pose = 'fly';
        this.timer -= dt;
        // (diff.fumeAlarm : on vient de ramasser son caramel ! il souffle tout de suite)
        if (this.alarm && this.canAct()) {
          this.alarm = false;
          this.startDouche(false, 'Du caramel ? Pas dans mon tuyau !');
          break;
        }
        if (this.timer <= 0 && this.canAct()) {
          if (this.plan++ % 2 === 0) this.startDouche();
          else this.startLook();
        }
        break;
      }
      case 'aim': {
        // il se place au-dessus de la marque, son manomètre monte et siffle
        const m = this.mark;
        this.goTo(m.x, this.highY(), 520, dt);
        this.pose = 'aim';
        this.gauge = Math.min(1, this.actT / m.warn);
        if (this.actT >= m.warn) {
          this.act = 'blow';
          this.actT = 0;
          Sound.sfx.steamBlow();
          w.shake(2);
        }
        break;
      }
      case 'blow': {
        // pschhh ! la douche de vapeur, jusqu'au sol
        const m = this.mark;
        this.goTo(m.x, this.highY(), 200, dt);
        this.pose = 'blow';
        this.gauge = Math.max(0, 1 - this.actT / FUME.douche.blow);
        if (this.actT < FUME.douche.hurt) this.steamHits(m);
        if (Math.random() < dt * 30) w.spawn({ type: 'smoke', x: m.x + rand(-30, 30), y: m.g - rand(0, 16), vx: rand(-160, 160), vy: rand(-90, -20), life: 0.5, size: rand(8, 14), color: choose(['#ffffff', '#d8d4dc', '#9a94a0']) });
        if (this.actT >= FUME.douche.blow) {
          // (diff.fumeDouble : une seconde douche, tout de suite, là où est Malice ; une seule fois)
          if (w.diff.fumeDouble && !m.again && this.canAct()) {
            this.startDouche(true, 'Et encore une !');
            break;
          }
          this.mark = null;
          this.fly(this.gapT());
        }
        break;
      }
      case 'look': {
        // il descend tout près, pour regarder Malice sauter (on peut lui lancer du caramel dans le tuyau)
        const side = Math.sign(this.px - p.cx) || this.side;
        let x = p.cx + side * FUME.side;
        if (x < A.x0 + 60 || x > A.x1 - 60) x = p.cx - side * FUME.side;
        this.lookX = approach(this.lookX, clamp(x, A.x0 + 60, A.x1 - 60), 160 * dt);
        this.goTo(this.lookX, this.lowY() + Math.sin(this.t * 2.2) * 6, 260, dt);
        this.pose = 'look';
        this.facing = Math.sign(p.cx - this.px) || this.facing;
        this.timer -= dt;
        if (this.timer <= 0) {
          this.speak(choose(['Bon, assez regardé : à moi de voler !', 'Hop, je remonte !']), 1.4);
          this.fly(this.gapT() * 0.7);
        }
        break;
      }
      case 'cough': {
        // du caramel dans le tuyau : il tousse, ses ailes s'arrêtent un instant, il descend un peu
        this.pose = 'cough';
        this.py = approach(this.py, this.py + 30, 40 * dt);
        if (Math.random() < dt * 14) this.chimneyPuff('#8a5a2a');
        if (this.actT > 1.1) this.fly(this.gapT());
        break;
      }
      default:
        this.fly(0.5);
        break;
    }
  }

  // ---- La douche de vapeur ----
  // Son manomètre siffle, des pointillés et un « ! » montrent où (là où est Malice, sur la terre ferme)… puis il souffle.
  // (again : la seconde, juste après la première, diff.fumeDouble : annoncée un peu moins longtemps)
  startDouche(again, text) {
    const p = this.world.player;
    const x = this.solidX(p.cx, FUME.douche.half + 4);
    this.mark = { x, g: this.groundY, warn: (again ? FUME.douche.again : FUME.douche.warn) / this.k, again: !!again };
    this.act = 'aim';
    this.actT = 0;
    this.gauge = 0;
    Sound.sfx.steamWarn();
    this.pop(this.px, this.py - 96, text || choose(['Attention, la douche !', 'Pschhh… pour la science !', 'Un peu de vapeur ?']), '#e8f4ff', 17);
  }

  // la vapeur touche-t-elle Malice ? (une colonne, de lui jusqu'au sol)
  steamHits(m) {
    const p = this.world.player;
    const H = FUME.douche.half;
    const col = { x: m.x - H + 6, y: this.py + 20, w: 2 * H - 12, h: m.g - this.py - 20 };
    if (!p.dead && !p.carry && overlap(p, col) && p.hurt({ x: m.x - 1, y: m.g, w: 2, h: 2 }, 'soot')) this.safeToss(p);
  }

  // ---- Il descend regarder Malice ----
  startLook() {
    this.act = 'look';
    this.actT = 0;
    const p = this.world.player;
    this.lookX = this.px;
    this.timer = this.world.diff.forever ? Infinity : (this.world.diff.fumeLook || 4);
    this.chat(this.once('l-first') ? 'Fascinant ! Comment fais-tu pour sauter si haut ?' : choose(['Fascinant ! Saute encore !', 'Hmm… voyons voir…', 'Pour la science !']), 1.8);
    this.facing = Math.sign(p.cx - this.px) || this.facing;
  }

  // ---- Du caramel dans le tuyau ----
  // (how : 'caramel', ou 'bump' / 'star' : un pouvoir, l'étoile ; pas pendant qu'il tousse encore)
  caramelHit(how) {
    if (this.state !== 'fight' || this.phase !== 0 || this.act === 'ouch' || this.act === 'cough' || this.recover > 0) return false;
    const w = this.world;
    this.hits++;
    this.mark = null;
    this.chimneyPuff('#b07a3a');
    for (let i = 0; i < 8; i++) w.spawn({ type: 'dot', x: this.px - this.facing * 19, y: this.py - 84, vx: rand(-160, 160), vy: rand(-220, -60), g: 900, life: 0.6, size: rand(3, 6), color: '#d98a2e' });
    if (this.hits >= this.caramelNeeded()) {
      this.hitWith('caramel');
      return true;
    }
    this.act = 'cough';
    this.actT = 0;
    this.puffK = 1;
    Sound.sfx.fumeCough();
    const left = this.caramelNeeded() - this.hits;
    this.pop(this.px, this.py - 100, how === 'caramel' ? 'Kof ! Kof ! Du caramel dans mon tuyau !' : 'Kof ! Mon tuyau !', '#ffe0b0', 19);
    this.later.push({ t: 0.7, run: () => this.pop(this.px, this.py - 100, left > 1 ? `Encore ${left} !` : 'Encore une fois !', '#fff6c0', 22) });
    return true;
  }

  // ---- 2e manche : ses robots ----
  robotsFight(dt) {
    const w = this.world;
    // il se tient au bout de l'île, et dirige ses robots en sifflant
    this.stay(dt);
    this.facing = -1;
    // une note jouée sur une touche : juste (l'air avance), les robots font un pas de danse
    const pn = this.piano;
    if (pn) {
      pn.keys.forEach((k, i) => {
        if (k.on && !this.keyOn[i] && this.act === 'conduct') this.noteFor(pn.done || pn.progress > this.prog);
        this.keyOn[i] = k.on;
      });
    }
    switch (this.act) {
      case 'conduct':
        this.pose = 'conduct';
        if (this.piano && this.piano.done) {
          // l'air en entier : les robots dansent… dansent… et s'emmêlent !
          this.act = 'dance';
          this.actT = 0;
          this.balls = this.balls.filter((b) => b.st !== 'wait');
          this.robots.forEach((r) => r.party());
          this.speak('Hé ! Mais… ils dansent ? Mes robots n\'obéissent qu\'à mon sifflet !', 2);
          this.mood = 'surprised';
        }
        break;
      case 'dance':
        this.pose = 'stand';
        if (this.actT > 2.4 && this.once('r-tangle')) {
          const x = (this.island.x0 + this.island.x1) / 2;
          this.robots.forEach((r) => r.tangle(x));
          Sound.sfx.fumeTangle();
        }
        if (this.actT > 4.2 && !this.knot) {
          this.knot = { x: (this.island.x0 + this.island.x1) / 2, y: this.groundY, t: 0, st: 'pop', fx: 0, tx: 0, n: this.robots.length };
          this.robots.forEach((r) => r.hide());
          w.shake(5);
          Sound.sfx.fumeClang();
          this.pop(this.knot.x, this.groundY - 120, 'Tout emmêlés !', '#ffe0a0', 24);
          this.hitWith('air');
        }
        break;
      default:
        this.act = 'conduct';
        break;
    }
  }

  // Une note vient d'être jouée : juste (just : l'air avance), ses robots font un pas de danse. Fausse, ou rejouée sur
  // place : seulement avec diff.fumeDanceAll (Bébé, Gentil ; et pas un robot qui vient de danser pour une autre, voir
  // FumeRobot.step) ; sinon, ils continuent de marcher, et le premier dit que ce n'est pas l'air.
  noteFor(just) {
    const w = this.world;
    if (just || w.diff.fumeDanceAll) {
      this.robots.forEach((r) => r.step(just));
      return;
    }
    this.wrong = true;
    if (this.t - this.bipT < FUME.bip) return;
    const r = this.robots.find((q) => q.st === 'walk');
    if (!r) return;
    this.bipT = this.t;
    w.popText(r.cx, r.y - 20, 'Bip ? Ce n\'est pas l\'air !', '#a8f0ff', 18);
  }

  // il reste à sa place, au bout de l'île (il y revient en marchant s'il n'y est pas)
  stay(dt) {
    const y = this.groundY - FUME.feet;
    const d = this.standX - this.px;
    if (Math.abs(d) > 2) {
      this.px = approach(this.px, this.standX, 120 * dt);
      this.walkPh += dt * 10;
    }
    this.py = approach(this.py, y, 300 * dt);
  }

  // ---- 3e manche : la cage ----
  cageFight(dt) {
    const w = this.world;
    this.stay(dt);
    this.facing = -1;
    this.pose = this.cage.away > 0 && this.cage.moveT < 1 ? 'winch' : 'boiler';
    this.timer -= dt;
    if (this.timer <= 0 && !this.balls.length && this.canAct() && !this.cageDone()) {
      this.volley(w.diff.fumeSuie2 ? 2 : 1);
      this.timer = this.gapT() * 1.6;
    }
  }

  cageDone() { return this.cage.notch >= this.notchesNeeded(); }

  // La poignée de la cage : là où elle pend (sous la cage, jamais trop haut ; quand il a tiré sa chaîne, wind, la
  // corde est enroulée : la poignée est collée sous la cage, tout en haut), et la boîte où on l'attrape.
  handleY() {
    const C = this.cage;
    const reach = this.k < 0.9 ? FUME.pull.reachBebe : FUME.pull.reach;
    const hy = Math.max(C.y + FUME.pull.rope, this.groundY - reach);
    return lerp(hy, C.y + 12, C.wind);
  }

  handleBox() {
    const hy = this.handleY();
    return { x: this.cage.x - 18, y: hy - 20, w: 36, h: 40 };
  }

  // la poignée peut-elle être tirée ? (pas pendant que la cage bouge, ni quand il l'a remontée)
  canPull() {
    const C = this.cage;
    return C.cool <= 0 && C.moveT >= 1 && C.away <= 0 && C.wind < 0.2;
  }

  // Malice saute et tire la poignée : la chaîne descend d'un cran (au dernier, la cage se pose sur l'île). À chaque cran,
  // le bébé oiseau chante un bout de sa chanson triste. diff.fumeRelache : le professeur tire aussitôt sa chaîne (la
  // cage remonte tout en haut, la poignée hors d'atteinte), et sa chaudière crache une volée de suie ; quand la cage
  // redescend (voir updateCage), elle s'arrête un cran plus bas qu'avant.
  pull() {
    const w = this.world;
    const C = this.cage;
    const n = this.notchesNeeded();
    C.notch++;
    C.cool = 1;
    C.shake = 1;
    const left = n - C.notch;
    const away = left > 0 ? w.diff.fumeRelache || 0 : 0;
    this.moveCage(away ? C.y0 - FUME.pull.lift : this.cageAt(C.notch));
    Sound.sfx.fumePull();
    this.pop(C.x, this.handleY() + 40, left > 0 ? (left > 1 ? `Clac ! Encore ${left} !` : 'Clac ! Encore une fois !') : 'Clac !', '#fff6c0', 20);
    this.tip = null;
    if (left > 0) this.birdSings(C.notch);
    if (away) {
      C.away = away;
      Sound.sfx.fumeWinch();
      this.chat(this.once('p-first') ? 'Hé ! Ma cage ! Hop, hors de portée !' : choose(['Hop ! Hors de portée !', 'Ha ! Trop haut pour toi !', 'Hop ! Je la remonte !']), 1.6);
      // (et sa chaudière crache aussitôt, même si une volée tombe encore)
      this.volley(w.diff.fumeSuie2 ? 2 : 1);
      this.timer = this.gapT() * 1.6 + away;
    } else if (left > 0 && this.once('p-first')) this.chat('Hé ! Ma cage ! Ne tire pas là-dessus !', 1.8);
    if (left <= 0) {
      // (plus de boules de suie : la cage descend jusqu'en bas)
      this.balls = this.balls.filter((b) => b.st === 'puff');
      this.speak('Non, non, non ! Ma cage !', 1.4);
    }
    for (let i = 0; i < 6; i++) w.spawn({ type: 'spark', x: C.x + rand(-10, 10), y: this.handleY(), vx: rand(-120, 120), vy: rand(-160, -40), life: 0.4, size: rand(3, 5), color: '#ffe680' });
  }

  // Le bébé oiseau chante un bout de sa chanson triste (le i-ième ; de plus en plus fort à mesure que la cage descend) :
  // des notes bleues s'envolent de la cage.
  birdSings(i) {
    const n = Math.max(1, this.notchesNeeded() - 1);
    Sound.sfx.fumeSadPhrase(i - 1, 0.55 + 0.45 * Math.min(1, i / n));
    this.songT = 1.7;
  }

  // (diff.fumeRelache : il a remonté sa cage ; la chanson le fait hésiter, il renifle, et la laisse redescendre)
  letGo() {
    const C = this.cage;
    C.away = 0;
    this.moveCage(this.cageAt(C.notch));
    Sound.sfx.fumeWinch();
    this.sniff = 1.4;
    this.chat(choose(['Snif… Cette petite chanson…', 'Hmm… snif… Non, non : pour la science !', 'Snif… Il chante si bien…']), 1.6);
  }

  // la hauteur du fond de la cage, au cran i (le dernier : posée sur l'île)
  cageAt(i) {
    const C = this.cage;
    return lerp(C.y0, this.groundY, Math.min(1, i / this.notchesNeeded()));
  }

  moveCage(y) {
    const C = this.cage;
    C.from = C.y;
    C.to = y;
    C.moveT = 0;
  }

  // La cage descend (ou remonte) doucement ; la poignée ; au dernier cran, elle se pose : c'est gagné.
  updateCage(dt) {
    const w = this.world;
    const p = w.player;
    const C = this.cage;
    C.shake = Math.max(0, C.shake - dt * 2);
    C.swing = Math.sin(this.t * 0.9) * 0.025 * (C.y < this.groundY - 4 ? 1 : 0);
    if (C.moveT < 1) {
      const was = C.moveT;
      C.moveT = Math.min(1, C.moveT + dt / FUME.pull.move);
      const u = C.moveT;
      C.y = lerp(C.from, C.to, u * u * (3 - 2 * u));
      if (Math.random() < dt * 10) w.spawn({ type: 'spark', x: C.x + rand(-4, 4), y: w.cam.y + rand(10, 60), vx: rand(-30, 30), vy: rand(20, 80), life: 0.5, size: 3, color: '#ffd080' });
      if (was < 1 && C.moveT >= 1 && C.to >= this.groundY - 1) {
        // posée sur l'île : ding ! tout s'arrête
        Sound.sfx.fumeLand();
        w.shake(4);
        for (let i = 0; i < 10; i++) w.spawn({ type: 'dust', x: C.x + rand(-40, 40), y: this.groundY, vx: rand(-160, 160), vy: rand(-100, -10), life: 0.5, size: rand(5, 9) });
        if (this.state === 'fight' && this.phase === 2) this.hitWith('cage');
      }
    }
    if (C.cool > 0) C.cool -= dt;
    // (diff.fumeRelache : la cage remontée redescend au bout d'un moment ; la corde se déroule)
    const fighting = this.state === 'fight' && this.phase === 2 && this.act !== 'ouch';
    if (C.away > 0 && fighting && C.moveT >= 1) {
      C.away -= dt;
      if (C.away <= 0) this.letGo();
    }
    C.wind = approach(C.wind, C.away > 0 ? 1 : 0, dt * 3);
    // (le bébé oiseau chante : des notes bleues s'envolent de la cage)
    if (this.songT > 0) {
      this.songT -= dt;
      if (Math.random() < dt * 5) w.spawn({ type: 'note', text: choose(['♪', '♫']), x: C.x + rand(-14, 14), y: C.y - 60, vx: rand(-20, 20), vy: rand(-50, -30), life: 1.6, size: 20, color: '#8ab8ff' });
    }
    // la poignée : on la tire en la touchant (en sautant), une fois à chaque fois qu'on y revient
    if (fighting && !this.cageDone()) {
      const touch = !p.dead && !p.carry && overlap(p, this.handleBox());
      if (touch && !C.touch && this.canPull()) this.pull();
      C.touch = touch;
    }
  }

  // diff.fumeDrop : Malice a mal : les dernières notes jouées s'envolent (2e manche : on reprend l'air FUME.lost notes
  // plus tôt), ou il remonte sa cage d'un cran (3e manche)
  setback() {
    const C = this.cage;
    const pn = this.piano;
    if (this.phase === 1 && this.act === 'conduct' && pn && pn.air && pn.progress > 0 && !pn.done) {
      pn.progress = Math.max(0, pn.progress - FUME.lost);
      // (ce qu'elle a déjà joué, pour que la suite de l'air soit juste : voir Piano.listen)
      pn.heard = pn.air.slice(0, pn.progress).map((n) => n.midi);
      pn.missT = 0.8;
      Sound.sfx.melodyMiss();
      this.later.push({ t: 0.5, run: () => this.pop((this.island.x0 + this.island.x1) / 2, this.groundY - 230, 'Oh non, des notes se sont envolées !', '#ffe0e0', 19) });
    } else if (this.phase === 2 && C.notch > 0 && !this.cageDone() && (C.moveT >= 1 || C.away > 0)) {
      // (quand il l'a déjà remontée, elle redescendra un cran plus haut : voir letGo)
      C.notch--;
      if (C.away <= 0) this.moveCage(this.cageAt(C.notch));
      Sound.sfx.fumeWinch();
      this.later.push({ t: 0.4, run: () => this.speak('Hop ! Je remonte ma cage d\'un cran !', 1.4) });
    }
  }

  // ---- Les boules de suie de sa chaudière ----
  // La chaudière tremble et siffle ; une ombre et un « ! » montrent où chaque boule va tomber (là où est Malice ; la
  // seconde, un peu plus loin) ; puis tchou ! elle les crache, en arc.
  volley(n) {
    const p = this.world.player;
    const B = this.boiler;
    const half = FUME.suie.half + 6;
    const xs = [this.solidX(p.cx, half)];
    if (n > 1) {
      const s = this.segAt(xs[0]);
      let x2 = xs[0] + (p.facing || 1) * 140;
      if (!s || x2 < s.x0 + half || x2 > s.x1 - half) x2 = xs[0] - (p.facing || 1) * 140;
      xs.push(this.solidX(x2, half));
    }
    const warn = FUME.suie.warn / this.k;
    xs.forEach((x, i) => this.balls.push({ x, g: this.groundY, st: 'wait', t: -i * 0.25, warn, fx: B.x - 8, fy: this.groundY - 168, bx: B.x - 8, by: this.groundY - 168 }));
    B.shake = 1;
    Sound.sfx.fumeBoiler();
  }

  updateBalls(dt) {
    const w = this.world;
    const p = w.player;
    const B = this.boiler;
    B.shake = Math.max(0, B.shake - dt * 0.6);
    B.puff = Math.max(0, B.puff - dt * 2);
    for (const b of this.balls) {
      b.t += dt;
      if (b.st === 'wait' && b.t >= b.warn) {
        b.st = 'fly';
        b.t = 0;
        B.puff = 1;
        Sound.sfx.fumeWhistle();
      } else if (b.st === 'fly') {
        // (elle monte tout en haut de l'écran, s'arrête au-dessus du « ! », puis tombe tout droit dessus)
        const u = Math.min(1, b.t / FUME.suie.fly);
        const top = this.arena.camY + 150;
        const k = FUME.suie.turn;
        if (u < k) {
          const e = Math.sin((u / k) * Math.PI / 2);
          b.bx = lerp(b.fx, b.x, 1 - (1 - u / k) * (1 - u / k));
          b.by = lerp(b.fy, top, e);
        } else {
          const e = (u - k) / (1 - k);
          b.bx = b.x;
          b.by = lerp(top, b.g - 14, e * e);
          // (en tombant, elle peut toucher Malice : seulement au-dessus du « ! »)
          if (!p.dead && !p.carry && overlap(p, { x: b.bx - 13, y: b.by - 13, w: 26, h: 26 }) && p.hurt({ x: b.bx - 1, y: b.by, w: 2, h: 2 }, 'soot')) this.safeToss(p);
        }
        if (u >= 1) {
          b.st = 'puff';
          b.t = 0;
          Sound.sfx.fumeSoot();
          for (let i = 0; i < 12; i++) w.spawn({ type: 'smoke', x: b.x + rand(-30, 30), y: b.g - rand(0, 30), vx: rand(-140, 140), vy: rand(-120, -10), life: 0.7, size: rand(9, 16), color: choose(['#2a2630', '#4a4450', '#6a6470']) });
          this.pop(b.x, b.g - 90, 'Pouf !', '#d8d4dc', 18);
        }
      } else if (b.st === 'puff') {
        const H = FUME.suie.half;
        if (b.t < 0.25 && !p.dead && !p.carry && overlap(p, { x: b.x - H, y: b.g - FUME.suie.high, w: 2 * H, h: FUME.suie.high }) &&
          p.hurt({ x: b.x - 1, y: b.g, w: 2, h: 2 }, 'soot')) this.safeToss(p);
        if (b.t > 0.5) b.st = 'gone';
      }
    }
    this.balls = this.balls.filter((b) => b.st !== 'gone');
  }

  // ---------- Un coup ne jette jamais Malice dans la lave ----------
  // Elle retombe sur place si elle irait dans la lave ; au-dessus de la lave, elle repart vers la terre ferme la plus proche.
  safeToss(p) {
    if (p.dead || p.tumbling()) return;
    const air = (2 * Math.abs(p.vy)) / PHYS.gravity;
    const land = p.cx + p.vx * air;
    const here = this.segAt(p.cx);
    if (!here) {
      const x = this.solidX(p.cx, 30);
      p.vx = clamp((x - p.cx) / Math.max(0.3, air), -420, 420);
      p.vy = Math.min(p.vy, -560);
      return;
    }
    const there = this.segAt(land - Math.sign(p.vx) * 16);
    if (!there || there !== here) p.vx = 0;
  }

  // Un pouvoir qui fonce (la charge de la Licorne, la glissade du Pingouin, la petite voiture de Gizmo) freine au bord de
  // la lave de l'arène, quand on est par terre : l'île est petite, on n'y tombe pas sans le vouloir (on peut toujours
  // sauter par-dessus la lave).
  edgeBrake(p) {
    const pw = p.pw;
    if (!pw || !p.onGround || p.dead || !(pw.charge > 0 || pw.slide > 0 || pw.car > 0)) return;
    const s = this.segAt(p.cx);
    const d = Math.sign(p.vx);
    if (!s || !d) return;
    const A = this.arena;
    const lava = d > 0 ? s.x1 < A.x1 - 4 : s.x0 > A.x0 + 4;
    const room = d > 0 ? s.x1 - (p.x + p.w) : p.x - s.x0;
    if (lava && room < Math.abs(p.vx) * 0.05 + 8) {
      p.stopPower();
      p.vx = 0;
    }
  }

  // (les boss sont aussi des ennemis : pour les robots, voir FumeRobot.tossed)
  tossed(p) { this.safeToss(p); }

  // En Bébé, la lave de l'arène fait rebondir Malice pendant le combat (voir Player.lavaProof).
  lavaSafe() {
    return !!this.world.diff.fumeLavaSafe && this.fighting;
  }

  // ---------- Entre deux manches ----------
  between(dt) {
    const w = this.world;
    const p = w.player;
    const t = this.actT;
    switch (this.cut) {
      case 'r2': {
        // ses ailes s'arrêtent : il redescend en planant tout doucement, jusqu'au bout de l'île
        const G = this.glide;
        if (t < G.dur) {
          const u = t / G.dur;
          this.px = lerp(G.fx, this.standX, u);
          this.py = lerp(G.fy, this.groundY - FUME.feet, u * u * (3 - 2 * u)) + Math.sin(u * Math.PI * 3) * 10;
          this.mvx = (this.standX - G.fx) / G.dur;
          this.pose = 'glide';
          this.mood = 'happy';
          if (Math.random() < dt * 6) this.chimneyPuff('#8a5a2a');
          if (t > 0.5 && this.once('c2-glide')) this.speak('Oh ! Oh ! Je… je plane ! Comme une feuille !', 2.2);
        } else if (t < G.dur + 1.2) {
          if (this.once('c2-land')) {
            this.py = this.groundY - FUME.feet;
            this.pose = 'sit';
            this.mood = 'dizzy';
            this.wings = false;
            Sound.sfx.eagleThud();
            w.shake(3);
            for (let i = 0; i < 8; i++) w.spawn({ type: 'dust', x: this.px + rand(-30, 30), y: this.groundY, vx: rand(-140, 140), vy: rand(-90, -10), life: 0.45, size: rand(5, 9) });
            this.pop(this.px, this.py - 70, 'Pouf ! Mon derrière…', '#ffe0c0', 18);
          }
        } else {
          this.pose = 'stand';
          this.mood = 'angry';
          this.facing = -1;
          if (this.once('c2-robots')) {
            this.speak('Bon. Tu vas voir… À moi, mes robots à pistons !', 2);
            Sound.sfx.fumeWhistle();
            this.callRobots();
          }
          if (t > G.dur + 3.4) this.startRobots();
        }
        break;
      }
      case 'r3':
        // ses robots sont tout emmêlés ; la boule roule au bout de l'île. Il ne lui reste que sa grande chaudière !
        this.pose = 'stand';
        this.stay(dt);
        if (this.once('c3-sad')) {
          this.mood = 'sad';
          this.speak('Mes robots ! Ils sont tout emmêlés…', 1.8);
        }
        if (t > 2 && this.once('c3-boiler')) {
          this.mood = 'angry';
          this.speak('Il me reste ma grande chaudière ! Personne ne touche à ma cage !', 2.2);
          this.boiler.shake = 1;
          Sound.sfx.fumeBoiler();
        }
        if (t > 3.6) {
          this.act = 'boiler';
          this.actT = 0;
          this.timer = 1.2 / this.k;
        }
        break;
      default:
        this.fly(1);
        break;
    }
  }

  // Ses robots arrivent de la droite, en marchant au pas, et sautent sur l'île.
  callRobots() {
    const w = this.world;
    const n = clamp(w.diff.fumeRobots || 2, 1, 3);
    for (let i = 0; i < n; i++) {
      const r = new FumeRobot(w, this, i, this.arena.x1 + 40 + i * 70, this.groundY);
      this.robots.push(r);
      w.enemies.push(r);
    }
  }

  // La 2e manche commence : l'air à jouer s'affiche au-dessus de l'île (la partition gravée).
  startRobots() {
    this.act = 'conduct';
    this.actT = 0;
    this.timer = this.gapT() * 2;
    if (this.piano) {
      const air = (this.world.diff.fumeAir || 'do do do ré mi ré').split(/\s+/).filter(Boolean).map(parseNote);
      this.piano.air = air;
      this.piano.progress = 0;
      this.piano.heard = [];
      this.piano.done = false;
      this.piano.partition = { x: (this.island.x0 + this.island.x1) / 2, y: this.groundY - 206 };
      this.keyOn = this.piano.keys.map((k) => k.on);
    }
    this.robots.forEach((r) => r.march());
  }

  // ---------- Ce qui le touche ----------
  // 1re manche : le dernier caramel ; 2e : l'air joué en entier ; 3e : la cage posée sur l'île.
  takes(how) {
    switch (this.phase) {
      case 0: return how === 'caramel';
      case 1: return how === 'air';
      default: return how === 'cage';
    }
  }

  // le caramel (dans le tuyau) ; les chips : ça ne colle pas
  shot(kind) {
    if (this.phase !== 0) return;
    if (kind === 'caramel') this.caramelHit('caramel');
    else if (kind === 'chips' && this.once('h-chips')) this.pop(this.px, this.py - 96, 'Des chips ? Ça ne colle pas, ça ! Il faut du caramel !', '#fff0c0', 17);
  }

  // un pouvoir qui renverse, un tir de pouvoir, l'étoile : ça bouche aussi le tuyau (1re manche)
  kill(type) {
    if (this.state === 'fight' && this.phase === 0) return this.caramelHit(type === 'star' ? 'star' : 'bump');
    return false;
  }

  stomp() { this.onBounce(); }

  // sauté dessus : boing ! (ça ne compte pas)
  onBounce() {
    Sound.sfx.boing(false);
    if (this.state === 'fight' && this.once('b-head')) this.speak('Hé ! Pas sur ma tête !', 1.2);
  }

  // (le caramel et les tirs ne l'atteignent qu'à la 1re manche : ensuite, ils passent à travers lui, jusqu'aux robots)
  shotBox() {
    if (this.state === 'fight' && this.phase === 0) return { x: this.px - 46, y: this.py - 90, w: 92, h: 90 + FUME.feet };
    return { x: this.px, y: -9999, w: 0, h: 0 };
  }

  get passThrow() { return !(this.state === 'fight' && this.phase === 0); }
  set passThrow(v) {}

  onHit() {
    const w = this.world;
    const p = w.player;
    this.tip = null;
    this.mark = null;
    this.act = 'ouch';
    this.actT = 0;
    this.cut = ['', 'r2', 'r3'][this.phase];
    this.balls = this.balls.filter((b) => b.st === 'puff');
    w.shake(4);
    if (this.phase === 1) {
      // (il redescend en planant, de là où il est jusqu'au bout de l'île)
      this.glide = { fx: this.px, fy: this.py, dur: clamp(Math.abs(this.standX - this.px) / 140, 2.6, 4) };
      this.chimneyPuff('#8a5a2a');
      Sound.sfx.fumeCough();
      this.pop(this.px, this.py - 100, 'Kof ! Kof ! Mes ailes ! Elles s\'arrêtent !', '#ffe0b0', 19);
    } else if (this.phase === 2) {
      // la boule de robots roule jusqu'au bout gauche de l'île, entre le pot de caramel et « do » (pas sur la rive de
      // droite : sur un petit téléphone, elle serait sous les boutons) ; Malice, si elle y est, s'écarte
      const K = this.knot;
      if (K) {
        K.st = 'roll';
        K.t = 0;
        K.fx = K.x;
        K.tx = this.island.x0 + 60;
        this.later.push({ t: 0.1, run: () => { if (Math.abs(p.cx - K.tx) < 50 && this.segAt(p.cx) === this.island) p.vx = 220; } });
      }
      // (la partition s'efface : on n'a plus besoin de l'air)
      if (this.piano) this.piano.air = null;
    }
  }

  // Il ne fait jamais mal lui-même (ce sont ses machines).
  dangerous() { return false; }

  // (il vole : on ne se coince pas entre lui et un bord, voir Boss.keepOut)
  cornered() { return false; }

  // ---------- Les petits conseils ----------
  advise() {
    const w = this.world;
    const p = w.player;
    const D = w.diff;
    // (d'abord les dangers : même par-dessus un autre conseil)
    if (this.act === 'aim' && this.mark && this.mark.again && this.once('h-again')) {
      this.hint('Il recommence ! Regarde les pointillés, et écarte-toi encore !', 3);
      return;
    }
    if (this.act === 'aim' && this.once('h-douche')) {
      this.hint('Quand son manomètre siffle, il va souffler de la vapeur sur le « ! » : écarte-toi !', 3.5);
      return;
    }
    if (this.balls.some((b) => b.st === 'wait') && this.once('h-suie')) {
      this.hint('Sa chaudière va cracher de la suie sur le « ! » : écarte-toi !', 3);
      return;
    }
    if (this.tip && this.tip.t > 0) return;
    if (this.say && this.say.t > 0.2) return;
    const again = this.hintT > 15;
    const say = (key, text, dur) => {
      if (!this.once(key) && !again) return false;
      this.hintT = 0;
      this.hint(text, dur || 4);
      return true;
    };
    if (this.act === 'ouch' || this.act === 'aim' || this.act === 'blow' || this.act === 'dance') return;
    switch (this.phase) {
      case 0:
        if (w.game.caramel <= 0 && this.source && this.source.item && !this.source.item.dead) say('h-pot', 'Le pot de caramel du professeur, au bout de l\'île : prends-en !', 3.5);
        else if (this.act === 'look') say('h-look', D.fumeAlarm ? 'Il descend te regarder : saute et lance-lui du caramel ({CARAMEL}) dans le tuyau !' : 'Il descend te regarder : lance-lui du caramel ({CARAMEL}) dans le tuyau !', 4);
        break;
      case 1:
        // (une fausse note, quand seules les notes justes les font danser)
        if (this.act === 'conduct' && this.wrong && !D.fumeDanceAll) {
          this.wrong = false;
          if (say('h-wrong', 'Seules les notes justes de l\'air font danser ses robots : regarde bien la partition !', 3.5)) break;
        }
        if (this.act === 'conduct') say('h-air', D.fumeDrop ? 'Joue l\'air de la partition sur les touches de l\'île ! Si un robot te touche, des notes s\'envolent…' : 'Joue l\'air de la partition sur les touches de l\'île ! Saute par-dessus les robots…', 4.5);
        break;
      default:
        if (this.act === 'boiler' && this.cage.away > 0) say('h-away', 'Il a remonté sa cage ! Écarte-toi de la suie : elle va redescendre.', 3.5);
        else if (this.act === 'boiler') say('h-pull', D.fumeDrop ? 'Saute pour tirer la poignée sous la cage ! Si la suie te touche, il la remonte…' : 'Saute pour tirer la poignée sous la cage !', 4);
        break;
    }
  }

  // Ce qu'il dit en passant : dans sa bulle (même quand un petit conseil est affiché : le conseil se met au-dessus, voir
  // draw).
  chat(text, dur) {
    this.speak(text, dur);
  }

  // Il parle tout seul (quand on n'a rien d'autre à dire).
  chatter(dt) {
    this.chatT -= dt;
    if (this.chatT > 0 || (this.say && this.say.t > 0) || (this.tip && this.tip.t > 0) || (this.act !== 'fly' && this.act !== 'conduct' && this.act !== 'boiler')) return;
    this.chatT = 11;
    const L = this.phase === 0
      ? ['Un, deux, je bats des ailes… comme un oiseau !', 'Hihi ! Je vole ! Enfin… presque.', 'Note : voler, ça donne le vertige.']
      : this.phase === 1 ? ['Une-deux, une-deux ! Tchouf, tchouf !', 'Mes robots marchent au pas, eux !']
        : ['Ma chaudière est la plus grande du volcan !', 'Ce petit oiseau m\'apprendra à voler, tu verras !'];
    this.speak(L[this.chats++ % L.length], 2.2);
  }

  // Un petit texte qui s'envole (comme World.popText), jamais écrit sur un autre tout proche sorti il y a moins d'une
  // demi-seconde : il se met juste au-dessus.
  pop(x, y, text, color, size) {
    const now = this.t;
    const A = this.arena;
    const xx = A ? clamp(x, A.x0 + 130, A.x1 - 130) : x;
    this.pops = this.pops.filter((q) => now - q.t < 0.5);
    let yy = Math.max(y, this.world.cam.y + 140);
    for (let k = 0; k < 4; k++) {
      const hit = this.pops.find((q) => Math.abs(q.x - xx) < 120 && Math.abs(q.y - 60 * (now - q.t) - yy) < 24);
      if (!hit) break;
      yy = hit.y - 60 * (now - hit.t) - 26;
    }
    this.pops.push({ x: xx, y: yy, t: now });
    this.world.popText(xx, yy, text, color, size);
  }

  // une bouffée de son tuyau (sur son dos)
  chimneyPuff(color) {
    this.world.spawn({ type: 'smoke', x: this.px - this.facing * 19 + rand(-3, 3), y: this.py - 88, vx: rand(-30, 30) - this.mvx * 0.2, vy: rand(-90, -40), life: 0.7, size: rand(6, 11), color: color || '#e8e4ec' });
  }

  // ---------- La fin : la chanson triste, puis la grande fête ----------
  onBeaten() {
    const w = this.world;
    const p = w.player;
    this.act = 'beaten';
    this.mark = null;
    this.balls = [];
    this.say = null;
    this.later = [];
    this.pose = 'stand';
    this.mood = 'surprised';
    this.wings = false;
    // (le silence : le bébé oiseau chante sa chanson triste)
    this.song = 'chanson-triste';
    if (!(p.star > 0)) Sound.playMusic('chanson-triste');
    // Malice vient se mettre à gauche de la cage (en petit bond), tournée vers elle ; on ne la dirige plus jusqu'à la fin
    const x = this.cage.x - 52;
    this.stand = { fx: p.cx, fy: p.y + p.h, x, y: this.groundY, t: 0, dur: 0.6 };
    this.calm(p);
    p.carry = { move: (pl, dt2) => this.standMove(pl, dt2) };
    // lui, il vient tout près de la cage, de l'autre côté
    this.walkTo = { fx: this.px, x: this.cage.x + 62 };
  }

  // ce que Malice était en train de faire s'arrête (son pouvoir, sa boule, le grappin…)
  calm(p) {
    p.dropPuff();
    p.stopPower();
    p.grap = null;
    p.pound = 0;
    p.crouch = false;
    p.holding = null;
    if (p.ball && p.roomToStand()) p.standUp();
  }

  // Player.carry pendant la fin : son petit bond jusqu'à côté de la cage, puis elle reste là
  standMove(p, dt) {
    const S = this.stand;
    S.t += dt;
    const u = Math.min(1, S.t / S.dur);
    const feet = lerp(S.fy, S.y, u) - Math.sin(u * Math.PI) * Math.max(46, Math.abs(S.fy - S.y) * 0.5 + 30);
    p.x = lerp(S.fx, S.x, u) - p.w / 2;
    p.y = feet - p.h;
    p.vx = 0;
    p.vy = u >= 1 ? 0 : u < 0.5 ? -200 : 200;
    p.onGround = u >= 1;
    p.prevBottom = p.y + p.h;
    p.facing = S.face || (Math.sign(this.cage.x - p.cx) || 1);
  }

  // La fin (les temps sont dans ProfesseurFumerolle.END).
  outro(dt, t) {
    const w = this.world;
    const p = w.player;
    const T = ProfesseurFumerolle.END;
    const C = this.cage;
    // il marche jusqu'à la cage, et écoute
    if (this.walkTo) {
      const W = this.walkTo;
      const ox = this.px;
      this.px = approach(this.px, W.x, 70 * dt);
      this.mvx = (this.px - ox) / Math.max(dt, 1e-6);
      this.py = approach(this.py, this.groundY - FUME.feet, 300 * dt);
      const walking = Math.abs(this.px - W.x) > 1;
      if (walking) this.walkPh += dt * 9;
      this.pose = walking ? 'walk' : t > T.sad - 0.4 && t < T.open + 1 ? 'listen' : 'stand';
      this.facing = walking ? Math.sign(W.x - this.px) || -1 : -1;
    }
    // le bébé oiseau chante (des notes bleues, tristes, s'envolent de la cage)
    if (t < T.open && Math.random() < dt * 2.2) w.spawn({ type: 'note', text: choose(['♪', '♫']), x: C.x + rand(-14, 14), y: C.y - 60, vx: rand(-20, 20), vy: rand(-50, -30), life: 1.8, size: 20, color: '#8ab8ff' });
    if (t > T.sad && this.once('o-sad')) {
      this.mood = 'listen';
      this.goggles = 1;
      this.speak('Cette chanson… elle est si triste…', 2.2);
    }
    this.goggles = t > T.sad ? approach(this.goggles, 1, dt * 2) : this.goggles;
    if (t > T.home && this.once('o-home')) {
      this.mood = 'sad';
      this.speak('Il chante qu\'il veut rentrer chez lui… retrouver sa maman !', 2.4);
    }
    this.tears = t > T.home + 0.6 && t < T.open + 0.6 ? approach(this.tears, 1, dt * 2) : approach(this.tears, 0, dt);
    if (t > T.sorry && this.once('o-sorry')) {
      this.blush = 1;
      this.speak('Et moi qui voulais juste apprendre à voler… Pardon, petit oiseau !', 2.4);
    }
    if (t > T.open && this.once('o-open')) {
      // il ouvre la cage : le bébé oiseau sort, tout content
      this.mood = 'happy';
      Sound.sfx.fumeOpen();
      this.bird = { st: 'roof', t: 0, x: C.x, y: C.y - 92 };
      this.pop(C.x, C.y - 140, 'Piou ! Piou !', '#c8b8ff', 22);
      Sound.sfx.chirp();
    }
    if (t > T.open) C.door = Math.min(1, C.door + dt * 3);
    if (t > T.party && this.once('o-party')) {
      // la grande fête : la musique, les robots qui se démêlent, et tous les amis de Malice qui arrivent
      this.outroSong = 'fete';
      this.song = 'fete';
      if (!(p.star > 0)) Sound.playMusic('fete');
      this.startParty();
    }
    if (t > T.bravo && this.once('o-bravo')) this.bravos();
    if (t > T.cap && this.bird && this.bird.st === 'roof') {
      // le bébé oiseau s'envole sur la casquette de Malice
      this.bird.st = 'fly';
      this.bird.t = 0;
      this.bird.fx = this.bird.x;
      this.bird.fy = this.bird.y;
      Sound.sfx.chirp();
    }
    if (t > T.thanks && this.once('o-thanks')) this.speak('Ramène-le vite chez lui, Malice ! Bon voyage !', 2.2);
    // le départ : Maman Aigle descend chercher Malice (et le bébé oiseau sur sa casquette), et elles s'envolent
    if (t > T.call && this.once('o-call')) {
      const C = ProfesseurFumerolle.CALL;
      this.cheer(C.text, C.color, C.x, C.y, 2.6, 24);
      Sound.sfx.eagleCry();
    }
    if (t > T.swoop) this.updateRide(dt, t);
    if (t > T.go && w.game.state === 'play' && this.once('o-go')) {
      // (le cadeau : la cage ouverte, sur la grande carte)
      w.game.giveGift('cage');
      w.game.victory('rescue');
    }
    if (t > T.party) this.updateParty(dt);
    this.updateBird(dt);
    if (Math.random() < dt * (t > T.party ? 18 : 0)) {
      w.spawn({ type: 'confetti', x: w.cam.x + rand(0, VIEW_W), y: w.cam.y - 10, vx: rand(-40, 40), vy: rand(60, 200), g: 80, life: 4, size: rand(6, 10), color: `hsl(${randInt(0, 360)},90%,60%)` });
    }
    return false;
  }

  // Le bébé oiseau : sur le toit de la cage, puis il s'envole jusqu'à la casquette de Malice.
  updateBird(dt) {
    const B = this.bird;
    if (!B) return;
    const w = this.world;
    const p = w.player;
    B.t += dt;
    if (B.st === 'roof') {
      B.x = this.cage.x;
      B.y = this.cage.y - 92 - Math.abs(Math.sin(B.t * 6)) * 6;
    } else if (B.st === 'fly') {
      const u = Math.min(1, B.t / 0.9);
      const hx = p.cx - 2 * p.facing;
      const hy = p.y - 8;
      B.x = lerp(B.fx, hx, u);
      B.y = lerp(B.fy, hy, u) - Math.sin(u * Math.PI) * 70;
      if (u >= 1) {
        B.st = 'cap';
        p.hatBird = true;
        Sound.sfx.chirp();
        Sound.sfx.goldFeather();
        this.pop(p.cx, p.y - 70, 'Le bébé oiseau est sauvé !', '#ffe14d', 26);
        for (let i = 0; i < 40; i++) {
          w.spawn({ type: 'confetti', x: p.cx + rand(-30, 30), y: p.y - 20, vx: rand(-260, 260), vy: rand(-420, -120), g: 380, life: 2.4, size: rand(6, 10), color: `hsl(${randInt(0, 360)},90%,60%)` });
        }
        for (let i = 0; i < 6; i++) w.spawn({ type: 'heart', x: p.cx + rand(-30, 30), y: p.y - 10, vy: rand(-120, -60), life: 1.4, size: 1 });
      }
    }
  }

  // ---- La fête ----
  // Les invités arrivent par le haut de l'écran, chacun à sa place (en pixels de l'écran : tout reste au milieu, sous ce
  // qui est écrit en haut et loin des boutons d'une tablette, même sur un petit téléphone ; voir PARTY). Les petits
  // anciens méchants arrivent l'un après l'autre sur la plaque de basalte au-dessus de l'île (voir LITTLE).
  startParty() {
    const w = this.world;
    const P = ProfesseurFumerolle.PARTY;
    this.guests = P.map((g, i) => ({
      who: g.who, x: g.x, y: g.y, s: g.s, from: g.from, t: -i * 0.18, k: 0, ph: hash(i * 3.3) * 6,
    }));
    this.littles = ProfesseurFumerolle.LITTLE.map((g, i) => ({ who: g.who, x: g.x, s: g.s, dir: g.dir, t: -0.6 - i * 0.22, k: 0, ph: hash(i * 7.1) * 6 }));
    this.cheers = [];
    // ses robots se démêlent (« Pop ! ») et viennent danser sur l'île
    if (this.knot) {
      this.knot.st = 'pop';
      this.knot.t = 0;
      w.puff(this.knot.x, this.groundY - 30, '#ffffff');
      Sound.sfx.fumeClang();
    }
    const n = this.robots.length;
    this.robots.forEach((r, i) => r.dancer(w.cam.x + ProfesseurFumerolle.ROBOTS[i % 3], this.knot ? this.knot.x : this.island.x1, this.groundY));
    if (n === 0 && this.knot) this.knot = null;
  }

  updateParty(dt) {
    if (!this.guests) return;
    for (const g of this.guests) {
      g.t += dt;
      g.k = clamp(g.t / 1.4, 0, 1);
    }
    for (const g of this.littles) {
      g.t += dt;
      g.k = clamp(g.t / 0.7, 0, 1);
    }
    for (const c of this.cheers) c.t += dt;
    this.cheers = this.cheers.filter((c) => c.t < c.life);
    if (this.knot && this.knot.st === 'pop') this.knot = null;
  }

  // Un « Bravo » bien lisible, même sur un petit téléphone : en gros, avec un contour sombre, qui reste un moment (en
  // pixels de l'écran, à une place libre, voir BRAVO).
  cheer(text, color, x, y, life, size) {
    if (!this.cheers) this.cheers = [];
    this.cheers.push({ text, color, x, y, t: 0, life: life || 2.2, size: size || 26 });
  }

  // chacun dit bravo à son tour
  bravos() {
    ProfesseurFumerolle.BRAVO.forEach((b, i) => {
      this.later.push({
        t: i * 0.5,
        run: () => {
          this.cheer(b.text, b.color, b.x, b.y, 2.2, b.size);
          if (b.who === 'aigle' || b.who === 'aiglons') Sound.sfx.peep();
          else Sound.sfx.fumeBravo(i);
        },
      });
    });
    this.later.push({ t: ProfesseurFumerolle.BRAVO.length * 0.5, run: () => this.speak('Bravo, Malice ! Et merci !', 1.8) });
  }

  // ---- Le départ ----
  // Maman Aigle quitte sa place (en haut à droite), grandit en descendant (elle vient tout devant), et s'arrête juste
  // au-dessus de Malice ; Malice saute sur son dos (Player.carry), et elles s'envolent en haut à droite, sous les bravos.
  updateRide(dt, t) {
    const w = this.world;
    const p = w.player;
    const T = ProfesseurFumerolle.END;
    const cam = w.cam;
    if (!this.ride) {
      const g = ProfesseurFumerolle.PARTY.find((q) => q.who === 'aigle');
      this.ride = { st: 'swoop', x: cam.x + g.x, y: cam.y + g.y, fx: cam.x + g.x, fy: cam.y + g.y, s: g.s, face: -1, wing: 0.55 };
      Sound.sfx.gust();
    }
    const R = this.ride;
    // (au-dessus de Malice : son dos à la hauteur de la tête de Malice, un petit bond plus haut)
    const S = 0.75;
    const hx = p.cx + 4;
    const hy = this.groundY - 86;
    if (t < T.board) {
      const u = clamp((t - T.swoop) / (T.board - T.swoop - 0.15), 0, 1);
      const e = u * u * (3 - 2 * u);
      R.x = lerp(R.fx, hx, e);
      R.y = lerp(R.fy, hy, e) - Math.sin(u * Math.PI) * 30;
      R.s = lerp(0.5, S, e);
      R.face = u < 1 ? -1 : 1;
      R.wing = 0.6;
    } else if (t < T.lift) {
      R.x = hx;
      R.y = hy + Math.sin(this.t * 5) * 3;
      R.s = S;
      R.face = 1;
      if (this.once('o-board')) {
        // Malice saute sur son dos
        R.st = 'board';
        R.bt = 0;
        R.bfx = p.cx;
        R.bfy = p.y + p.h;
        this.calm(p);
        p.carry = { move: (pl, dt2) => this.rideMove(pl, dt2) };
        Sound.sfx.jump();
      }
    } else {
      if (this.once('o-lift')) {
        // et c'est parti ! (l'arène s'ouvre en haut : rien ne retient Malice)
        this.arena.y0 = -4000;
        R.lx = R.x;
        R.ly = R.y;
        this.cheer('Wouhouuu !', '#fff6a0', 520, 250, 1.6, 30);
        Sound.sfx.eagleCry();
        ProfesseurFumerolle.BYE.forEach((b, i) => this.later.push({ t: 0.25 + i * 0.3, run: () => { this.cheer(b.text, b.color, b.x, b.y, 1.8, 24); Sound.sfx.fumeBravo(i + 2); } }));
      }
      const u = clamp((t - T.lift) / (T.go - T.lift), 0, 1);
      R.x = lerp(R.lx, cam.x + VIEW_W + 160, u * u);
      R.y = lerp(R.ly, cam.y - 140, 1 - (1 - u) * (1 - u));
      R.face = 1;
      if (Math.random() < dt * 20) w.spawn({ type: 'spark', x: R.x - 60 * R.s, y: R.y + rand(-10, 20), vx: -rand(40, 120), vy: rand(-20, 30), life: 0.6, size: rand(3, 5), color: '#fff3a0' });
    }
  }

  // Player.carry : Malice sur le dos de Maman Aigle (elle y saute d'abord, en petit bond)
  rideMove(p, dt) {
    const R = this.ride;
    R.bt += dt;
    const backX = R.x - R.face * 6 * R.s;
    const backY = R.y - 32 * R.s;
    if (R.st === 'board') {
      const u = Math.min(1, R.bt / 0.45);
      p.x = lerp(R.bfx, backX, u) - p.w / 2;
      p.y = lerp(R.bfy, backY, u) - Math.sin(u * Math.PI) * 50 - p.h;
      if (u >= 1) R.st = 'ride';
    } else {
      p.x = backX - p.w / 2;
      p.y = backY - p.h;
    }
    p.vx = 0;
    p.vy = 0;
    p.onGround = R.st === 'ride';
    p.prevBottom = p.y + p.h;
    p.facing = R.face;
  }

  // ---------- Ce qui bouge tout le temps ----------
  update(dt) {
    const hud = this.hudK;
    super.update(dt);
    // (quand il ouvre la cage, ses vies s'en vont du haut de l'écran : on y voit la fête)
    if (this.state === 'beaten' && this.flags['o-open']) this.hudK = approach(hud, 0, dt * 2.5);
    this.updateCage(dt);
    this.updateKnot(dt);
    this.animate(dt);
    for (const L of this.later) {
      L.t -= dt;
      if (L.t <= 0) L.run();
    }
    this.later = this.later.filter((L) => L.t > 0);
    // (diff.fumeAlarm : on ramasse son caramel pendant qu'il vole : il le voit !)
    const S = this.source;
    if (S && S.item && S.item.dead && !S.seen) {
      S.seen = true;
      if (this.state === 'fight' && this.phase === 0 && this.world.diff.fumeAlarm && this.act === 'fly') this.alarm = true;
    }
    if (S && S.item && !S.item.dead) S.seen = false;
  }

  // la boule de robots emmêlés : elle roule jusqu'au bout de l'île (et y reste, les yeux qui tournent)
  updateKnot(dt) {
    const K = this.knot;
    if (!K) return;
    K.t += dt;
    if (K.st === 'roll') {
      const u = Math.min(1, K.t / 1.6);
      K.x = lerp(K.fx, K.tx, u);
      K.y = this.groundY - Math.abs(Math.sin(u * Math.PI)) * 110;
      if (u >= 1) {
        K.st = 'rest';
        K.y = this.groundY;
        Sound.sfx.eagleThud();
      }
    }
  }

  // (sa musique pendant la fin, même après une pause : voir Game.levelMusic)
  get quiet() { return this.state === 'beaten' && !this.outroSong; }

  // il vole vers (x, y), en ralentissant en arrivant
  goTo(x, y, sp, dt) {
    const dx = x - this.px;
    const ox = this.px;
    this.px = approach(this.px, x, sp * dt * clamp(Math.abs(dx) / 90, 0.25, 1));
    this.py = approach(this.py, y, sp * 0.8 * dt * clamp(Math.abs(y - this.py) / 60, 0.3, 1));
    this.mvx = dt > 0 ? (this.px - ox) / dt : 0;
  }

  // Ce qui change son dessin : ses ailes, son tuyau qui fume, son humeur…
  animate(dt) {
    const p = this.world.player;
    const P = this.state === 'sleep' ? 'study' : this.pose;
    const flying = this.wings && (P === 'fly' || P === 'aim' || P === 'blow' || P === 'look' || P === 'cough');
    const wing = !this.wings ? 0 : P === 'glide' ? 1 : flying ? 0.75 : 0.25;
    this.wing = approach(this.wing, wing, dt * 3);
    this.flapV = approach(this.flapV, flying ? (P === 'cough' ? 3 : 11) : 0, dt * 20);
    this.flapT += dt * this.flapV;
    this.tilt = approach(this.tilt, P === 'glide' ? 0.12 : flying ? clamp(this.mvx / 1200, -0.2, 0.2) * this.facing : 0, dt * 3);
    // de quel côté il regarde : vers où il vole, sinon vers Malice
    if (this.state === 'fight' && (P === 'fly' || P === 'aim')) {
      if (Math.abs(this.mvx) > 40) this.facing = Math.sign(this.mvx);
      else this.facing = Math.sign(p.cx - this.px) || this.facing;
    }
    if (this.state === 'fight' && this.act !== 'ouch' && this.phase === 0) this.mood = this.act === 'look' ? 'study' : this.act === 'cough' ? 'cough' : this.act === 'aim' || this.act === 'blow' ? 'angry' : 'happy';
    if (this.state === 'fight' && this.act === 'conduct') this.mood = 'angry';
    // (3e manche : content de lui quand il a remonté sa cage ; tout triste quand la chanson le fait renifler)
    if (this.state === 'fight' && this.act === 'boiler') this.mood = this.sniff > 0 ? 'sad' : this.cage.away > 0 ? 'happy' : this.cage.moveT < 1 ? 'surprised' : 'angry';
    this.sniff = Math.max(0, this.sniff - dt);
    if (this.state === 'fight') this.tears = approach(this.tears, this.sniff > 0.3 ? 0.6 : 0, dt * 3);
    this.talk = approach(this.talk, this.say && this.say.t > 0.2 ? 0.5 + Math.sin(this.t * 14) * 0.5 : 0, dt * 8);
    this.puffK = approach(this.puffK, 0, dt * 1.2);
    if (this.act !== 'aim' && this.act !== 'blow') this.gauge = approach(this.gauge, 0.2 + Math.sin(this.t * 1.3) * 0.08, dt);
    // son tuyau fume (plus fort quand il vole)
    this.smokeT -= dt;
    if (this.wings && this.smokeT <= 0 && this.state !== 'sleep') {
      this.smokeT = flying ? 0.16 : 0.5;
      if (this.world.onScreen({ x: this.px - 30, y: this.py - 90, w: 60, h: 60 }, 40)) this.chimneyPuff(this.hits > 0 && this.phase === 0 ? choose(['#e8e4ec', '#a07040']) : '#e8e4ec');
    }
    if (this.state === 'beaten' || this.state === 'friend') this.blush = approach(this.blush, 1, dt);
  }

  // ---------- Sa boîte ----------
  // (pour les sauts et les pouvoirs : son corps ; il ne fait jamais mal)
  box() {
    const A = this.arena;
    const b = this.body();
    this.x = clamp(b.x, A ? A.x0 : b.x, A ? Math.min(A.x1, this.world.width) - b.w : b.x);
    this.y = b.y;
    this.w = b.w;
    this.h = b.h;
    this.stompDepth = 22;
  }

  body() {
    return { x: this.px - 22, y: this.py - 50, w: 44, h: 50 + FUME.feet };
  }

  // Sa bulle : au-dessus de lui, ou sous lui quand il vole tout en haut (sinon elle passerait sous ses vies).
  sayAt() {
    if (this.py < this.groundY - 230) return { x: this.px, y: this.py + 50, below: true };
    return { x: this.px, y: this.py - 82 };
  }

  // ---------- Les bulles ----------
  // Sa bulle et le petit conseil ne se cachent jamais l'un l'autre, et ni l'un ni l'autre ne cache un « ! » (la douche,
  // les boules de suie, et une boule qui tombe), la poignée de la cage, ni Malice : chacun va juste au-dessus (ou juste
  // en dessous) de ce qu'il cacherait. Le conseil passe en dernier : au-dessus de Malice, ou plus haut.
  draw(ctx) {
    const w = this.world;
    this.drawBody(ctx);
    const marks = this.alertBoxes();
    let said = null;
    if (this.say && this.say.t > 0) {
      let at = this.sayAt();
      if (!at.below) at = this.clearOf(at, this.say.text, marks);
      said = this.bubbleBox(at, this.say.text);
      w.bubble(at.x, at.y, this.say.text, Boss.fade(this.say), at.below);
    }
    if (this.tip && this.tip.t > 0 && this.state === 'fight') {
      const at = this.clearOf(this.tipAt(), this.tip.text, said ? marks.concat([said]) : marks);
      w.bubble(at.x, at.y, this.tip.text, Boss.fade(this.tip), at.below);
    }
  }

  // la place des « ! » à l'écran (et des boules de suie qui tombent, la poignée de la cage à la 3e manche, et Malice
  // elle-même)
  alertBoxes() {
    const out = [];
    const p = this.world.player;
    if (!p.dead) out.push({ x: p.x - 4, y: p.y - 6, w: p.w + 8, h: p.h + 6 });
    if (this.phase >= 2 && this.state === 'fight' && !this.cageDone()) {
      const h = this.handleBox();
      out.push({ x: h.x - 4, y: h.y - 4, w: h.w + 8, h: h.h + 8 });
    }
    const mark = (x, g) => out.push({ x: x - 28, y: g - 122, w: 56, h: 52 });
    if (this.mark && this.act === 'aim') mark(this.mark.x, this.mark.g);
    for (const b of this.balls) {
      if (b.st === 'wait') mark(b.x, b.g);
      else if (b.st === 'fly') out.push({ x: b.bx - 22, y: b.by - 22, w: 44, h: 44 });
    }
    return out;
  }

  // la taille d'une bulle (comme World.drawBubbles la dessinera), et sa boîte quand elle est dite en at (avec sa pointe)
  bubbleSize(text) {
    const m = FumeArt.measure();
    m.font = '600 17px Fredoka, "Arial Rounded MT Bold", sans-serif';
    const lines = wrapText(m, text, 230);
    return { w: Math.max(...lines.map((l) => m.measureText(l).width)) + 26, h: lines.length * 21 + 16 };
  }

  bubbleBox(at, text, size) {
    const w = this.world;
    const S = size || this.bubbleSize(text);
    const x = clamp(at.x - S.w / 2, w.cam.x + 6, w.cam.x + VIEW_W - S.w - 6);
    if (at.below) return { x, y: at.y, w: S.w, h: S.h + 10 };
    return { x, y: Math.max(w.cam.y + 6, at.y - S.h), w: S.w, h: S.h + 10 };
  }

  // at, ou la place la plus proche (plutôt plus haut ou plus bas : juste au-dessus ou juste en dessous de ce qu'elle
  // cacherait ; sinon un peu de côté) où la bulle ne cache rien de boxes, et reste dans l'écran
  clearOf(at, text, boxes) {
    const w = this.world;
    const S = this.bubbleSize(text);
    const fits = (a) => {
      if (a.y - S.h < w.cam.y + 6 || a.y + 10 > w.cam.y + VIEW_H - 6) return false;
      const r = this.bubbleBox(a, text, S);
      return !boxes.some((o) => overlap(r, o));
    };
    if (fits(at)) return at;
    const ys = [at.y];
    for (const o of boxes) ys.push(o.y - 12, o.y + o.h + 2 + S.h);
    let best = null;
    let bd = Infinity;
    for (const dx of [0, -150, 150, -280, 280]) {
      for (const y of ys) {
        const a = { x: at.x + dx, y };
        const d = Math.abs(y - at.y) + Math.abs(dx) * 1.5;
        if (d < bd && fits(a)) {
          bd = d;
          best = a;
        }
      }
    }
    return best || at;
  }

  // ---------- Dessin ----------
  // à gauche, un rideau de vapeur (on ne repart pas par où l'on est arrivé)
  drawWall(ctx, x, k, side) {
    if (side < 0) FumeArt.steamWall(ctx, x, this.arena.camY, this.groundY, k, this.t);
  }

  // Sa chaudière, la cage (et sa chaîne, sa poignée), la boule de robots, les ombres des douches et des boules de suie.
  drawDecor(ctx) {
    const w = this.world;
    const B = this.boiler;
    FumeArt.boiler(ctx, B.x, this.groundY, { t: this.t, shake: B.shake, puff: B.puff, gauge: 0.4 + B.shake * 0.5 });
    const C = this.cage;
    const handle = this.phase >= 2 && this.state === 'fight' && !this.cageDone() ? this.handleY() : null;
    FumeArt.cage(ctx, C.x, C.y, {
      t: this.t, camY: w.cam.y, door: C.door, bird: !this.bird, sad: this.state === 'beaten' && !this.bird, swing: C.swing, shake: C.shake,
      handle, pulled: C.cool > 0 ? C.cool : 0, grounded: C.y >= this.groundY - 1,
    });
    if (this.knot && this.knot.st !== 'pop') FumeArt.knot(ctx, this.knot.x, this.knot.y, this.knot.n, this.t);
    // l'ombre de la douche (le « ! » est dessiné par-dessus Malice, voir drawWarning)
    const m = this.mark;
    if (m && (this.act === 'aim' || this.act === 'blow')) {
      const k = this.act === 'aim' ? Math.min(1, this.actT / m.warn) : 1;
      ctx.fillStyle = `rgba(40,30,50,${0.18 + 0.3 * k})`;
      ellipsePath(ctx, m.x, m.g - 2, 20 + 18 * k, 4 + 3 * k);
      ctx.fill();
    }
    for (const b of this.balls) {
      if (b.st !== 'wait' && b.st !== 'fly') continue;
      const k = b.st === 'wait' ? clamp(b.t / b.warn, 0, 1) * 0.6 : 0.6 + 0.4 * Math.min(1, b.t / FUME.suie.fly);
      ctx.fillStyle = `rgba(20,16,24,${0.15 + 0.35 * k})`;
      ellipsePath(ctx, b.x, b.g - 2, 14 + 26 * k, 4 + 3 * k);
      ctx.fill();
    }
  }

  drawBody(ctx) {
    // (le départ : Maman Aigle, dessinée avant Malice, qui est sur son dos)
    const R = this.ride;
    if (R) {
      ctx.save();
      ctx.translate(R.x, R.y);
      ctx.scale(R.s, R.s);
      AigleArt.eagle(ctx, 0, 0, { t: this.t, facing: R.face, wing: R.wing, flap: Math.sin(this.t * 8), droop: 0, tilt: 0, mood: 'happy', beak: 0.4, blush: 1, puff: 0, tears: 0, legs: 0 });
      ctx.restore();
    }
    FumeArt.professor(ctx, this.px, this.py + FUME.feet, {
      t: this.t, facing: this.facing, pose: this.state === 'sleep' ? 'study' : this.pose, wings: this.wings, wing: this.wing,
      flap: this.flapV > 0.5 ? Math.sin(this.flapT) : 0, tilt: this.tilt, mood: this.mood, goggles: this.goggles,
      talk: this.talk, blush: this.blush, tears: this.tears, puff: this.puffK, gauge: this.gauge, walk: this.walkPh,
    });
  }

  // par-dessus Malice : la douche (ses pointillés, sa vapeur), les « ! », les boules de suie, et la fête
  drawWarning(ctx) {
    const m = this.mark;
    if (m && this.act === 'aim') {
      FumeArt.dots(ctx, m.x, this.py + 30, m.g, this.actT, FUME.douche.half);
      AigleArt.alert(ctx, m.x, m.g - 92, this.actT, m.warn);
    }
    if (m && this.act === 'blow') FumeArt.douche(ctx, m.x, this.py + 26, m.g, this.actT / FUME.douche.blow, this.t, FUME.douche.half);
    for (const b of this.balls) {
      if (b.st === 'wait') AigleArt.alert(ctx, b.x, b.g - 92, b.t, b.warn);
      if (b.st === 'fly') FumeArt.sootBall(ctx, b.bx, b.by, this.t, 15);
    }
    if (this.guests) this.drawParty(ctx);
    const B = this.bird;
    if (B && B.st !== 'cap') {
      ctx.save();
      ctx.translate(B.x, B.y + 20);
      Art.babyBird(ctx, 0, 0, this.t, { noNest: true, happy: true, chirp: Math.floor(this.t * 6) % 2 === 0 });
      ctx.restore();
    }
  }

  // Les invités de la fête (en pixels de l'écran, chacun à sa place ; ils arrivent du haut, en se balançant), les petits
  // anciens méchants qui sautillent sur la plaque de basalte au-dessus de l'île, et les bravos.
  drawParty(ctx) {
    const w = this.world;
    const t = this.t;
    ctx.save();
    ctx.translate(w.cam.x, w.cam.y);
    for (const g of this.guests) {
      if (g.t <= 0 || (g.who === 'aigle' && this.ride)) continue;
      const e = 1 - (1 - g.k) * (1 - g.k) * (1 - g.k);
      const x = lerp(g.from[0], g.x, e);
      const y = lerp(g.from[1], g.y, e) + Math.sin(t * 2.2 + g.ph) * 4 * g.k;
      FumeArt.guest(ctx, g.who, x, y, g.s, t + g.ph);
    }
    // la plaque (là où était la partition), et la ribambelle des petits : ils tombent du haut, puis sautillent
    const L = ProfesseurFumerolle.LITTLE;
    const top = this.groundY - FUME.plaque - w.cam.y;
    const x0 = Math.min(...L.map((g) => g.x)) - 34;
    const x1 = Math.max(...L.map((g) => g.x)) + 34;
    const pk = clamp((this.littles[0].t + 0.6) / 0.4, 0, 1);
    FumeArt.plaque(ctx, x0, x1, top, pk);
    for (const g of this.littles) {
      if (g.t <= 0) continue;
      const e = 1 - (1 - g.k) * (1 - g.k);
      const hop = g.k >= 1 ? Math.abs(Math.sin(t * 4.2 + g.ph)) * 7 : 0;
      FumeArt.little(ctx, g.who, g.x, lerp(-60, top, e) - hop, g.s, t + g.ph, g.dir);
    }
    ctx.restore();
    for (const c of this.cheers || []) FumeArt.cheer(ctx, w.cam.x + c.x, w.cam.y + c.y - c.t * 8, c.text, c.color, c.size, clamp(Math.min(c.t * 6, (c.life - c.t) * 3), 0, 1));
  }

  // (la vie i est pleine tant que i < life, et c'est la plus à droite qui s'en va : l'aile, la manche gagnée en premier,
  // est donc tout à droite, et la cage, la dernière manche, tout à gauche)
  drawLife(ctx, x, y, full, t, i) {
    FumeArt.life(ctx, x, y, full, this.lifeMax - 1 - (i || 0));
  }
}

// la fin, en secondes : la chanson triste (il écoute : sad), il comprend (home), pardon (sorry), il ouvre la cage (open),
// la fête commence (party), chacun dit bravo (bravo), le bébé oiseau s'envole sur la casquette (cap), « Bon voyage ! »
// (thanks), Maman Aigle appelle Malice (call), descend la chercher (swoop), Malice monte sur son dos (board), elles
// s'envolent (lift), et c'est le départ (go : Game.victory)
ProfesseurFumerolle.END = { sad: 2.2, home: 4.6, sorry: 7.2, open: 9.4, party: 10.2, bravo: 11.8, cap: 15.6, thanks: 17, call: 18.4, swoop: 19, board: 20.2, lift: 20.9, go: 22.6 };
// Les invités, en pixels de l'écran : leur place (x, y : leurs pieds), leur taille (s), et d'où ils arrivent (from).
// Tout reste entre les boutons d'une tablette (en bas à gauche et à droite) et sous ce qui est écrit en haut, et à côté
// de la plaque des petits (voir LITTLE).
ProfesseurFumerolle.PARTY = [
  { who: 'toupie', x: 160, y: 288, s: 0.5, from: [-120, 240] },
  { who: 'chene', x: 160, y: 226, s: 0.4, from: [-120, 178] },
  { who: 'nuage', x: 290, y: 214, s: 0.56, from: [290, -120] },
  { who: 'epouvantail', x: 270, y: 180, s: 0.4, from: [270, -154] },
  { who: 'ronchon', x: 320, y: 180, s: 0.55, from: [320, -154] },
  { who: 'aigle', x: 770, y: 150, s: 0.5, from: [1100, 60] },
  { who: 'aiglons', x: 650, y: 180, s: 0.75, from: [1060, 120] },
];
// Les petits anciens méchants, devenus gentils, sur la plaque de basalte au-dessus de l'île (FUME.plaque), de gauche à
// droite : x en pixels de l'écran (au-dessus de l'île, entre les boutons d'un petit téléphone), leur taille, leur sens.
ProfesseurFumerolle.LITTLE = [
  { who: 'escargot', x: 386, s: 0.6, dir: 1 },
  { who: 'taupe', x: 426, s: 0.56, dir: 1 },
  { who: 'herisson', x: 466, s: 0.6, dir: 1 },
  { who: 'golem', x: 510, s: 0.5, dir: 1 },
  { who: 'sanglier', x: 558, s: 0.5, dir: -1 },
  { who: 'grenouille', x: 598, s: 0.6, dir: -1 },
  { who: 'pingouin', x: 632, s: 0.56, dir: -1 },
];
// (où dansent ses robots, en pixels de l'écran : sur l'île, à gauche de Malice)
ProfesseurFumerolle.ROBOTS = [336, 372, 408];
// qui dit bravo, dans l'ordre, et où (en pixels de l'écran : à côté de lui, jamais sur un invité ni sous ce qui est
// écrit en haut ; en gros, pour qu'on les lise sur un téléphone)
ProfesseurFumerolle.BRAVO = [
  { who: 'epouvantail', text: 'Bravo !', color: '#ffd27a', x: 340, y: 92 },
  { who: 'chene', text: 'Bravo, petite ! Rrr…', color: '#c8f0a0', x: 205, y: 312, size: 22 },
  { who: 'ronchon', text: 'Grmbl… bravo.', color: '#e0c8a8', x: 470, y: 124, size: 22 },
  { who: 'nuage', text: 'Bra… bra… BRAVO !', color: '#e8e8ff', x: 370, y: 284, size: 22 },
  { who: 'aigle', text: 'Bravo, Malice !', color: '#ffe0f0', x: 690, y: 88, size: 24 },
  { who: 'aiglons', text: 'Piou ! Piou !', color: '#fff6d0', x: 640, y: 126, size: 22 },
  { who: 'petits', text: 'Hourra !', color: '#ffb0e0', x: 510, y: 172 },
];
// au départ, ce qu'ils crient (pareil), et ce que dit Maman Aigle
ProfesseurFumerolle.BYE = [
  { text: 'Au revoir !', color: '#c8f0a0', x: 230, y: 312 },
  { text: 'Bon voyage !', color: '#ffd27a', x: 360, y: 104 },
  { text: 'Piou ! Piou !', color: '#fff6d0', x: 640, y: 126 },
];
ProfesseurFumerolle.CALL = { text: 'Monte sur mon dos, Malice !', color: '#ffe0f0', x: 590, y: 96 };

// ======================= SES ROBOTS À PISTONS =======================
// Des petits robots de cuivre, avec un gros œil qui s'allume, des bras à pistons et une antenne. Ils arrivent de la
// droite en marchant au pas, sautent sur l'île, et y marchent d'un bout à l'autre (jamais dans la lave ; ils font
// demi-tour avant le professeur). À chaque note juste jouée sur une touche de l'île (avec diff.fumeDanceAll : à chaque
// note, voir step), ils font un pas de danse (diff.fumeDance secondes : ils ne font pas mal en dansant).
// Sautés dessus : boing ! tout écrasés un moment ; un pouvoir qui renverse : ils tombent à la renverse ; le caramel les
// colle, les chips les font trébucher. L'air en entier : ils dansent, puis s'emmêlent (la boule de robots, voir le boss).
// À la fin, ils dansent pour la fête.
class FumeRobot extends Enemy {
  constructor(world, boss, i, x, y) {
    super(world, x - 20, y - 72, 40, 72);
    this.boss = boss;
    this.i = i;
    this.groundY = y;
    this.px = x;
    this.dir = -1;
    // st : enter (ils arrivent), hop (ils sautent sur l'île), wait (en place), walk, dance (un pas de danse), squash
    // (écrasé), tipped (à la renverse), glued (collé), party (ils dansent l'air), tangle (ils s'emmêlent), hidden (dans la
    // boule), fete (ils dansent pour la fête)
    this.st = 'enter';
    this.stT = 0;
    this.ph = 0;
    this.spin = 0;
    this.hop = null;
    this.target = null;
    this.ouch = 'ko';
    this.passThrow = false;
    // (après une danse pour une note qui n'est pas la bonne : combien de temps avant d'en redanser une, voir step)
    this.cool = 0;
    this.cheap = false;
  }

  speed() { return this.world.diff.fumeRobotSpeed || 75; }

  set(st) {
    this.st = st;
    this.stT = 0;
  }

  // la boss l'appelle : ils commencent à marcher sur l'île
  march() {
    if (this.st === 'wait' || this.st === 'hop' || this.st === 'enter') this.ready = true;
  }

  // une note jouée : un pas de danse (just : une note juste de l'air. Sinon, avec diff.fumeDanceAll : une fausse note,
  // ou rejouée sur place, ne fait pas redanser un robot qui danse déjà, ni celui qui vient de danser pour une autre :
  // il remarche d'abord diff.fumeDanceCool secondes, cool)
  step(just) {
    if (this.st !== 'walk' && this.st !== 'dance') return;
    if (!just && (this.st === 'dance' || this.cool > 0)) return;
    this.set('dance');
    this.danceT = this.world.diff.fumeDance || 1.4;
    this.cheap = !just;
    if (this.i === 0) this.world.popText(this.cx, this.y - 20, choose(['Tchic !', 'Bip !', 'Tchac !']), '#a8f0ff', 18);
  }

  party() { if (this.st !== 'hidden') this.set('party'); }

  tangle(x) {
    this.target = x + (this.i - 1) * 10;
    this.set('tangle');
  }

  hide() { this.set('hidden'); }

  // (la fête : ils sortent de la boule, et viennent danser à leur place)
  dancer(x, fromX, g) {
    this.hop = { fx: fromX, fy: g, x, t: 0, dur: 0.9 };
    this.px = fromX;
    this.set('fete');
  }

  leave() {}

  update(dt) {
    const w = this.world;
    const B = this.boss;
    const I = B.island;
    this.t += dt;
    this.stT += dt;
    if (this.st !== 'dance') this.cool = Math.max(0, this.cool - dt);
    // (ils font demi-tour avant le professeur, au bout de l'île : sur un petit téléphone, le bout de l'île est sous les
    // boutons)
    const lo = I.x0 + 22;
    const hi = I.x1 - 80;
    let y = this.groundY;
    switch (this.st) {
      case 'enter': {
        // ils arrivent de la droite, au pas, jusqu'au bord de la rive
        const right = B.segs[B.segs.length - 1];
        const edge = right ? right.x0 + 30 + this.i * 34 : hi;
        this.px = approach(this.px, edge, 110 * dt);
        this.dir = -1;
        this.ph += dt * 9;
        if (Math.abs(this.px - edge) < 1 && this.stT > 0.4 + this.i * 0.5) {
          this.hop = { fx: this.px, fy: this.groundY, x: hi - 10 - this.i * 58, t: 0, dur: 0.7 };
          this.set('hop');
          Sound.sfx.fumeBoing();
        }
        break;
      }
      case 'hop': {
        const H = this.hop;
        H.t += dt;
        const u = Math.min(1, H.t / H.dur);
        this.px = lerp(H.fx, H.x, u);
        y = this.groundY - Math.sin(u * Math.PI) * 130;
        if (u >= 1) this.set(this.ready ? 'walk' : 'wait');
        break;
      }
      case 'wait':
        if (this.ready) this.set('walk');
        break;
      case 'walk':
        this.px += this.dir * this.speed() * dt;
        this.ph += dt * this.speed() * 0.12;
        if (this.px < lo) {
          this.px = lo;
          this.dir = 1;
        } else if (this.px > hi) {
          this.px = hi;
          this.dir = -1;
        }
        if (Math.random() < dt * 3 && w.onScreen(this, 0)) w.spawn({ type: 'smoke', x: this.px - this.dir * 14, y: this.groundY - 50, vx: -this.dir * 30, vy: -50, life: 0.4, size: 5, color: '#f0f0f0' });
        break;
      case 'dance':
        this.spin += dt * 9;
        y = this.groundY - Math.abs(Math.sin(this.stT * 7)) * 8;
        if (this.stT > this.danceT) {
          this.spin = 0;
          if (this.cheap) this.cool = w.diff.fumeDanceCool || 0;
          this.cheap = false;
          this.set('walk');
        }
        break;
      case 'squash':
        if (this.stT > 0.9) this.set('walk');
        break;
      case 'tipped':
        if (this.stT > 1.6) this.set('walk');
        break;
      case 'glued':
        if (this.stT > 4) this.set('walk');
        break;
      case 'party':
        this.spin += dt * 12;
        y = this.groundY - Math.abs(Math.sin(this.stT * 8)) * 16;
        break;
      case 'tangle':
        this.spin += dt * 18;
        this.px = approach(this.px, this.target, 140 * dt);
        y = this.groundY - Math.abs(Math.sin(this.stT * 10)) * 10;
        break;
      case 'fete': {
        const H = this.hop;
        if (H) {
          H.t += dt;
          const u = Math.min(1, H.t / H.dur);
          this.px = lerp(H.fx, H.x, u);
          y = this.groundY - Math.sin(u * Math.PI) * 150;
          if (u >= 1) this.hop = null;
        } else {
          this.spin += dt * 6;
          y = this.groundY - Math.abs(Math.sin(this.t * 5 + this.i)) * 14;
        }
        break;
      }
      default:
        break;
    }
    this.footY = y;
    this.x = this.px - this.w / 2;
    this.y = this.st === 'hidden' || this.st === 'fete' || this.st === 'enter' ? -9999 : y - this.h;
  }

  // il ne fait mal qu'en marchant (et seulement pendant le combat)
  harmful() {
    return this.st === 'walk' && this.boss.state === 'fight';
  }

  // sauté dessus : boing ! tout écrasé un moment
  stomp() {
    if (this.st === 'walk' || this.st === 'dance' || this.st === 'tipped' || this.st === 'glued') {
      this.set('squash');
      Sound.sfx.fumeBoing();
      this.world.popText(this.cx, this.y - 10, 'Boing !', '#ffffff', 20);
    }
  }

  // un pouvoir qui renverse, l'étoile : il tombe à la renverse (« Bip ?! »)
  kill() {
    if (this.st !== 'walk' && this.st !== 'dance' && this.st !== 'squash' && this.st !== 'glued') return false;
    this.set('tipped');
    Sound.sfx.fumeClang();
    return true;
  }

  // le caramel le colle (un moment) ; les chips le font trébucher
  hitBy(kind) {
    if (this.st !== 'walk' && this.st !== 'dance' && this.st !== 'squash') return;
    if (kind === 'caramel') {
      this.set('glued');
      this.world.popText(this.cx, this.y - 10, 'Bip… collé !', '#ffd08a', 18);
    } else this.kill();
  }

  // après avoir fait mal : il fait demi-tour (et ne jette jamais Malice dans la lave)
  tossed(p) {
    this.dir = Math.sign(this.px - p.cx) || -this.dir;
    this.boss.safeToss(p);
  }

  draw(ctx) {
    if (this.st === 'hidden') return;
    const tipped = this.st === 'tipped' ? Math.min(1, this.stT * 5) * (1 - clamp((this.stT - 1.3) * 3, 0, 1)) : 0;
    FumeArt.robot(ctx, this.px, this.footY === undefined ? this.groundY : this.footY, {
      t: this.t, dir: this.dir, ph: this.ph, spin: this.spin, tip: tipped * 1.4 * -this.dir,
      squash: this.st === 'squash' ? Math.max(0, 1 - this.stT * 1.4) : 0, glue: this.st === 'glued',
      eye: this.st === 'party' || this.st === 'fete' ? 'heart' : this.st === 'tangle' ? 'spin' : this.st === 'tipped' || this.st === 'squash' ? 'x' : 'on',
      walking: this.st === 'walk' || this.st === 'enter', dancing: this.st === 'dance' || this.st === 'party' || this.st === 'fete',
    });
  }
}

// ======================= LES DESSINS =======================
const FumeArt = (() => {
  const TAU = Math.PI * 2;
  const paint = (ctx, fill, stroke, lw) => Art.paint(ctx, fill, stroke, lw);
  // les couleurs du professeur
  const C = {
    skin: '#f3c9a8', skinDark: '#c98f6e', coat: '#e8e4dc', coatDark: '#a8a296', soot: 'rgba(40,34,40,0.55)',
    hair: '#f4f4f8', hairDark: '#b8b8c8', pants: '#5a4a4a', shoe: '#2a2228', brass: '#d8a040', brassDark: '#7a5214',
    copper: '#c8743a', copperDark: '#6a3412', lens: '#8fd8ff', canvas: '#f0e2c0', canvasDark: '#b8a070',
  };

  // une petite tache de suie (une ellipse grise)
  function soot(ctx, x, y, rx, ry, a) {
    ctx.fillStyle = C.soot;
    ellipsePath(ctx, x, y, rx, ry, a || 0);
    ctx.fill();
  }

  // ---------- Le professeur ----------
  // Les pieds en (x, y). o : t, facing, pose (study, stand, walk, fly, aim, blow, look, cough, glide, sit, conduct, boiler,
  // listen), wings (ses ailes à vapeur sur le dos), wing (0 repliées, 1 grandes ouvertes), flap, tilt, mood (study,
  // happy, surprised, angry, cough, dizzy, sad, listen), goggles (0 sur les yeux, 1 relevées), talk, blush, tears, puff,
  // gauge (l'aiguille de son manomètre), walk (ses pas)
  function professor(ctx, x, y, o) {
    const t = o.t || 0;
    const f = o.facing || 1;
    const P = o.pose || 'stand';
    ctx.save();
    ctx.translate(x, y);
    const air = P === 'fly' || P === 'aim' || P === 'blow' || P === 'look' || P === 'cough' || P === 'glide';
    if (!air) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ellipsePath(ctx, 0, 1, 22, 4.5);
      ctx.fill();
    }
    ctx.scale(f, 1);
    ctx.rotate(o.tilt || 0);
    const sit = P === 'sit';
    const bob = P === 'walk' ? Math.abs(Math.sin(o.walk || 0)) * 2 : P === 'conduct' ? Math.abs(Math.sin(t * 5)) * 2 : 0;
    ctx.translate(0, (sit ? 14 : 0) - bob);
    // la petite chaudière sur son dos, et ses ailes
    if (o.wings) pack(ctx, o, t);
    // ses jambes
    legs(ctx, P, o, t, air, sit);
    // sa blouse (toute grise de suie)
    ctx.beginPath();
    ctx.moveTo(-15, -14);
    ctx.quadraticCurveTo(-19, -40, -10, -50);
    ctx.lineTo(10, -50);
    ctx.quadraticCurveTo(19, -40, 15, -14);
    ctx.quadraticCurveTo(0, -9, -15, -14);
    ctx.closePath();
    paint(ctx, C.coat, '#5a544c', 1.6);
    soot(ctx, -7, -26, 5, 3.5, 0.4);
    soot(ctx, 8, -19, 4, 2.6, -0.3);
    // les boutons, et la poche avec ses crayons
    ctx.fillStyle = '#8a7a6a';
    for (const by of [-42, -34, -26]) {
      circlePath(ctx, 1, by, 1.5);
      ctx.fill();
    }
    ctx.fillStyle = '#b8b0a4';
    ctx.fillRect(4, -40, 8, 7);
    ctx.fillStyle = '#ff6a6a';
    ctx.fillRect(6, -44, 1.6, 5);
    ctx.fillStyle = '#5ab8ff';
    ctx.fillRect(9, -45, 1.6, 6);
    // ses bras
    arms(ctx, P, o, t);
    // sa tête
    head(ctx, o, t);
    ctx.restore();
  }

  function legs(ctx, P, o, t, air, sit) {
    const ph = o.walk || 0;
    for (const s of [-1, 1]) {
      let a = 0;
      if (P === 'walk') a = Math.sin(ph + (s > 0 ? Math.PI : 0)) * 0.5;
      else if (air) a = 0.25 + s * 0.15 + Math.sin(t * 6 + s) * 0.1;
      else if (sit) a = -1.3;
      ctx.save();
      ctx.translate(s * 6, -14);
      ctx.rotate(a);
      ctx.fillStyle = C.pants;
      roundRectPath(ctx, -4, 0, 8, 12, 3);
      ctx.fill();
      ellipsePath(ctx, 3, 13, 7, 4);
      paint(ctx, C.shoe, '#000', 1);
      ctx.restore();
    }
  }

  function arms(ctx, P, o, t) {
    // (le bras de derrière, puis celui de devant)
    const pose = {
      study: [-0.6, -1.2], stand: [0.2, -0.2], walk: [Math.sin(o.walk || 0) * 0.5, -Math.sin(o.walk || 0) * 0.5],
      fly: [-1.9, -1.9], aim: [-2.3, -2.3], blow: [-2.4, -2.4], look: [-0.5, -1.5], cough: [0.4, -2.6],
      glide: [-1.6, -1.6], sit: [0.6, 0.4], conduct: [-0.3, -2.2 + Math.sin(t * 5) * 0.6], boiler: [-0.2, -2.0],
      listen: [0.3, -2.6], winch: [-2.7 + Math.sin(t * 14) * 0.25, -2.9 - Math.sin(t * 14) * 0.25],
    }[P] || [0.1, -0.2];
    const mood = o.mood;
    if (mood === 'surprised') pose[1] = -2.6;
    pose.forEach((a, k) => {
      ctx.save();
      ctx.translate(k ? 9 : -9, -44);
      ctx.rotate(a);
      ctx.fillStyle = k ? C.coat : C.coatDark;
      roundRectPath(ctx, -3.5, 0, 7, 17, 3);
      ctx.fill();
      ctx.strokeStyle = '#5a544c';
      ctx.lineWidth = 1;
      ctx.stroke();
      circlePath(ctx, 0, 19, 3.6);
      paint(ctx, C.skin, C.skinDark, 1);
      // (dans la main de devant : son carnet, son sifflet, ou sa cuillère de caramel… selon la pose)
      if (k === 1 && (P === 'study' || P === 'look')) {
        ctx.fillStyle = '#fff8e0';
        ctx.fillRect(-2, 16, 12, 9);
        ctx.strokeStyle = '#8a7a5a';
        ctx.strokeRect(-2, 16, 12, 9);
        ctx.beginPath();
        ctx.moveTo(1, 19);
        ctx.lineTo(8, 19);
        ctx.moveTo(1, 22);
        ctx.lineTo(7, 22);
        ctx.stroke();
      }
      if (k === 1 && P === 'conduct') {
        ctx.fillStyle = C.brass;
        roundRectPath(ctx, -2, 20, 10, 4, 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function head(ctx, o, t) {
    const mood = o.mood || 'happy';
    ctx.save();
    ctx.translate(0, -58);
    if (mood === 'cough' || o.puff > 0.3) ctx.rotate(Math.sin(t * 30) * 0.05);
    // ses cheveux blancs en pétard (dressés quand il a peur)
    const up = mood === 'surprised' ? 1 : (o.puff || 0);
    ctx.fillStyle = C.hair;
    ctx.strokeStyle = C.hairDark;
    ctx.lineWidth = 1;
    for (const [hx, hy, r] of [[-13, -2, 6], [-12, -9 - up * 4, 5], [12, -3, 6], [12, -10 - up * 4, 5], [-6, -13 - up * 5, 4], [6, -13 - up * 5, 4]]) {
      circlePath(ctx, hx, hy, r);
      ctx.fill();
      ctx.stroke();
    }
    // la tête (un peu de suie sur le front et le nez)
    ellipsePath(ctx, 0, 0, 12, 12.5);
    paint(ctx, C.skin, C.skinDark, 1.5);
    soot(ctx, -5, -7, 4, 2, 0.3);
    soot(ctx, 7, 5, 3, 2, 0);
    // ses grosses lunettes de laiton (sur les yeux, ou relevées sur le front)
    const gy = lerp(-1, -11, o.goggles || 0);
    if ((o.goggles || 0) > 0.3) eyes(ctx, mood, o, t);
    ctx.strokeStyle = '#4a3a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, gy);
    ctx.lineTo(12, gy);
    ctx.stroke();
    for (const s of [-1, 1]) {
      circlePath(ctx, s * 5.5, gy, 5.2);
      paint(ctx, C.brass, C.brassDark, 1.6);
      circlePath(ctx, s * 5.5, gy, 3.6);
      ctx.fillStyle = (o.goggles || 0) > 0.3 ? '#9adfff' : 'rgba(150,220,255,0.85)';
      ctx.fill();
      // (ses yeux derrière les lunettes)
      if ((o.goggles || 0) <= 0.3) lensEye(ctx, s * 5.5, gy, mood, t, s);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      circlePath(ctx, s * 5.5 - 1.4, gy - 1.4, 1.1);
      ctx.fill();
    }
    // son nez rose, sa moustache blanche
    ellipsePath(ctx, 3, 4, 3.4, 2.6);
    paint(ctx, '#f09a8a', C.skinDark, 1);
    ctx.fillStyle = C.hair;
    ctx.strokeStyle = C.hairDark;
    for (const s of [-1, 1]) {
      ellipsePath(ctx, 2 + s * 5, 7.5, 5.5, 2.4, s * 0.25);
      ctx.fill();
      ctx.stroke();
    }
    // sa bouche
    const open = Math.max(o.talk || 0, mood === 'surprised' || mood === 'cough' ? 0.8 : 0);
    if (open > 0.1) {
      ellipsePath(ctx, 2, 11, 3, 1 + open * 2.2);
      paint(ctx, '#6a2a2a', '#3a1010', 1);
    } else if (mood === 'sad' || mood === 'angry') {
      ctx.strokeStyle = '#6a3a2a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2, 13.5, 3, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#6a3a2a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2, 9.5, 3, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // ses joues roses
    if ((o.blush || 0) > 0.05) {
      ctx.fillStyle = `rgba(255,120,150,${0.45 * o.blush})`;
      ellipsePath(ctx, -7, 5, 3.5, 2);
      ctx.fill();
      ellipsePath(ctx, 10, 5, 3.5, 2);
      ctx.fill();
    }
    // une grosse larme
    if ((o.tears || 0) > 0.05) {
      ctx.fillStyle = `rgba(120,200,255,${0.85 * o.tears})`;
      const ty = 2 + ((t * 30) % 12);
      ellipsePath(ctx, -6, ty, 1.8, 2.6);
      ctx.fill();
      ellipsePath(ctx, 9, ty + 4, 1.8, 2.6);
      ctx.fill();
    }
    // la petite toux de suie
    if ((o.puff || 0) > 0.05) {
      ctx.fillStyle = `rgba(60,50,60,${0.5 * o.puff})`;
      circlePath(ctx, 12 + (1 - o.puff) * 14, 10 - (1 - o.puff) * 10, 4 + (1 - o.puff) * 5);
      ctx.fill();
    }
    ctx.restore();
  }

  // ses yeux derrière les verres de ses lunettes
  function lensEye(ctx, x, y, mood, t, s) {
    ctx.fillStyle = '#1a1a2a';
    if (mood === 'dizzy') {
      ctx.strokeStyle = '#1a1a2a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, t * 8, t * 8 + 4.5);
      ctx.stroke();
      return;
    }
    if (mood === 'happy' || mood === 'listen') {
      ctx.strokeStyle = '#1a1a2a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(x, y + 0.8, 2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      return;
    }
    const r = mood === 'surprised' ? 2.2 : 1.6;
    circlePath(ctx, x + 0.6, y + (mood === 'study' ? -1 : 0), r);
    ctx.fill();
    if (mood === 'angry') {
      ctx.strokeStyle = '#4a3a2a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 4 * s, y - 7);
      ctx.lineTo(x + 3 * s, y - 5);
      ctx.stroke();
    }
  }

  // ses yeux quand les lunettes sont relevées (sur le front)
  function eyes(ctx, mood, o, t) {
    for (const s of [-1, 1]) {
      ellipsePath(ctx, s * 5.5, -1, 2.6, 3);
      paint(ctx, '#ffffff', '#6a5a4a', 0.8);
      ctx.fillStyle = '#2a1a1a';
      circlePath(ctx, s * 5.5 + 0.8, -0.4, 1.5);
      ctx.fill();
      if (mood === 'sad' || mood === 'listen') {
        ctx.strokeStyle = '#a0a0b0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s * 5.5 - 3, -5 + s * 1);
        ctx.lineTo(s * 5.5 + 3, -5 - s * 1);
        ctx.stroke();
      }
    }
  }

  // la petite chaudière de cuivre sur son dos, son tuyau qui fume, son manomètre, et ses ailes à vapeur
  function pack(ctx, o, t) {
    // les ailes (derrière lui, accrochées à la chaudière) : des baleines de laiton et de la toile, comme une chauve-souris
    // (repliées le long du dos ; ouvertes, elles montent en V, et battent)
    const wk = o.wing || 0;
    const fl = (o.flap || 0) * 0.45;
    for (const far of [true, false]) {
      ctx.save();
      ctx.translate(-16, -40);
      ctx.rotate(lerp(-1.35, far ? -2.35 : -0.55, wk) + fl * (far ? -1 : 1));
      wingShape(ctx, 0.35 + wk * 0.65, far);
      ctx.restore();
    }
    // la chaudière
    roundRectPath(ctx, -26, -48, 16, 30, 6);
    const g = ctx.createLinearGradient(-26, 0, -10, 0);
    g.addColorStop(0, C.copperDark);
    g.addColorStop(0.45, C.copper);
    g.addColorStop(1, C.copperDark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#3a1a08';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // son tuyau (là où l'on lance le caramel !) : il dépasse bien au-dessus de sa tête
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(-23, -80, 8, 34);
    ctx.beginPath();
    ctx.moveTo(-26, -84);
    ctx.lineTo(-12, -84);
    ctx.lineTo(-15, -78);
    ctx.lineTo(-23, -78);
    ctx.closePath();
    paint(ctx, C.brass, C.brassDark, 1.2);
    // le manomètre
    Art.gauge(ctx, -18, -30, 5, o.gauge || 0, (o.gauge || 0) > 0.8 ? Math.sin(t * 40) * 0.05 : 0);
  }

  // Une aile à vapeur, la racine en (0, 0), son bord d'attaque (une baleine de laiton) vers la droite (+x) ; la toile pend
  // en dessous, festonnée entre les baleines. k : de 0 (petite, repliée) à 1 (grande ouverte).
  function wingShape(ctx, k, far) {
    const L = 34 + k * 40;
    const ribs = [[1, 0.06], [0.78, 0.34], [0.55, 0.42], [0.3, 0.38]];
    ctx.fillStyle = far ? '#cdbb92' : C.canvas;
    ctx.strokeStyle = C.brassDark;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(L, -2);
    let px = L;
    let py = -2;
    ribs.forEach(([fx, fy], i) => {
      const x = L * fx;
      const y = L * fy;
      if (i > 0) ctx.quadraticCurveTo((px + x) / 2, (py + y) / 2 - L * 0.08, x, y);
      else ctx.lineTo(x, y);
      px = x;
      py = y;
    });
    ctx.quadraticCurveTo(L * 0.12, L * 0.2, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // une petite tache de suie sur la toile
    ctx.fillStyle = 'rgba(40,34,40,0.25)';
    ellipsePath(ctx, L * 0.6, L * 0.18, L * 0.1, L * 0.05, 0.3);
    ctx.fill();
    // les baleines de laiton (le bord d'attaque, plus épais)
    ctx.strokeStyle = far ? '#a87a30' : C.brass;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(L, -2);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    for (const [fx, fy] of ribs.slice(1)) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(L * fx, L * fy);
      ctx.stroke();
    }
  }

  // ---------- Ses robots à pistons ----------
  // Les pieds en (x, y). o : t, dir, ph (ses pas), spin (il tourne en dansant), tip (à la renverse : l'angle),
  // squash (écrasé), glue (collé par le caramel), eye ('on', 'x', 'heart', 'spin'), walking, dancing
  function robot(ctx, x, y, o) {
    const t = o.t || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ellipsePath(ctx, 0, 1, 20, 4);
    ctx.fill();
    if (o.tip) ctx.rotate(o.tip);
    const sq = o.squash || 0;
    // (en dansant, il tourne un peu sur lui-même : jamais trop fin, pour qu'on le voie bien sur un téléphone)
    ctx.scale((o.dir || 1) * (1 + sq * 0.35) * (o.dancing ? Math.cos(o.spin || 0) * 0.15 + 0.85 : 1), 1 - sq * 0.45);
    const step = o.walking ? Math.sin(o.ph || 0) : 0;
    // ses jambes à pistons
    ctx.strokeStyle = '#3a3440';
    ctx.lineWidth = 5;
    for (const s of [-1, 1]) {
      const lift = Math.max(0, step * s) * 5;
      ctx.beginPath();
      ctx.moveTo(s * 8, -18);
      ctx.lineTo(s * 10, -3 - lift);
      ctx.stroke();
      roundRectPath(ctx, s * 10 - 7, -6 - lift, 14, 6, 2);
      paint(ctx, '#56505e', '#1e1a24', 1);
    }
    // le corps de cuivre
    roundRectPath(ctx, -17, -48, 34, 32, 6);
    const g = ctx.createLinearGradient(-17, 0, 17, 0);
    g.addColorStop(0, '#7a4a22');
    g.addColorStop(0.4, '#d8904a');
    g.addColorStop(1, '#6a3a16');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#2e1a0c';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffe0a8';
    for (const rx of [-12, 12]) {
      circlePath(ctx, rx, -44, 1.6);
      ctx.fill();
    }
    // son petit manomètre sur le ventre
    Art.gauge(ctx, 0, -32, 7, 0.5 + Math.sin(t * 3) * 0.2, 0);
    // ses bras à pistons (en l'air quand il danse)
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 18, -42);
      const a = o.dancing ? -2.4 + Math.sin(t * 12 + s) * 0.5 : o.walking ? Math.sin((o.ph || 0) + (s > 0 ? Math.PI : 0)) * 0.4 : 0.1;
      ctx.rotate(s * -a * 0.5 + (o.dancing ? s * 0.6 : 0));
      ctx.fillStyle = '#b8b0c0';
      ctx.fillRect(-2.5, 0, 5, 12);
      ctx.fillStyle = '#56505e';
      ctx.fillRect(-4, 10, 8, 12 + (o.walking ? Math.abs(Math.sin((o.ph || 0) * 2)) * 4 : 0));
      circlePath(ctx, 0, 25, 4.5);
      paint(ctx, '#d8904a', '#2e1a0c', 1);
      ctx.restore();
    }
    // la tête, et son gros œil
    roundRectPath(ctx, -12, -68, 24, 20, 5);
    paint(ctx, '#e0a058', '#2e1a0c', 1.6);
    circlePath(ctx, 0, -58, 6.5);
    paint(ctx, '#2a2a34', '#1a1820', 1.2);
    const eye = o.eye || 'on';
    if (eye === 'on') {
      ctx.fillStyle = '#7affe0';
      circlePath(ctx, 1.5, -58, 3.4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      circlePath(ctx, 2.6, -59.5, 1.2);
      ctx.fill();
    } else if (eye === 'heart') {
      Art.heart(ctx, 0, -58, 0.55, '#ff6aa8', '#a02060');
    } else if (eye === 'x') {
      ctx.strokeStyle = '#ffd060';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-3, -61);
      ctx.lineTo(3, -55);
      ctx.moveTo(3, -61);
      ctx.lineTo(-3, -55);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#7affe0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -58, 3, t * 10, t * 10 + 4.6);
      ctx.stroke();
    }
    // l'antenne, avec sa petite boule qui clignote
    ctx.strokeStyle = '#2e1a0c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(3, -78);
    ctx.stroke();
    circlePath(ctx, 3, -80, 3);
    paint(ctx, Math.floor(t * 3) % 2 ? '#ff5a5a' : '#ffb0a0', '#2e1a0c', 1);
    // collé par le caramel
    if (o.glue) Art.caramelGoo(ctx, 0, 1, 40, 18, t, 1);
    ctx.restore();
  }

  // La boule de robots emmêlés : des bras, des jambes et des antennes qui dépassent, et des yeux qui tournent.
  function knot(ctx, x, y, n, t) {
    ctx.save();
    ctx.translate(x, y - 34);
    ctx.rotate(Math.sin(t * 2) * 0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ellipsePath(ctx, 0, 34, 40, 6);
    ctx.fill();
    // ce qui dépasse
    ctx.strokeStyle = '#56505e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * 42 + Math.sin(t * 3 + i) * 3, Math.sin(a) * 36);
      ctx.stroke();
    }
    circlePath(ctx, 0, 0, 34);
    const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, 34);
    g.addColorStop(0, '#f0b070');
    g.addColorStop(1, '#7a4a22');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#2e1a0c';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < Math.max(1, n); i++) {
      const a = (i / Math.max(1, n)) * TAU + 1;
      const ex = Math.cos(a) * 15;
      const ey = Math.sin(a) * 12;
      circlePath(ctx, ex, ey, 6);
      paint(ctx, '#2a2a34', '#1a1820', 1);
      ctx.strokeStyle = '#7affe0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 3, t * 9 + i, t * 9 + i + 4.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Sa grande chaudière (sur la rive) ----------
  // Le bas en (x, y). o : t, shake (elle tremble : elle va cracher), puff (elle vient de cracher), gauge
  function boiler(ctx, x, y, o) {
    const t = o.t || 0;
    const sh = (o.shake || 0) > 0.05 ? Math.sin(t * 50) * 2 * o.shake : 0;
    ctx.save();
    ctx.translate(x + sh, y);
    // la cheminée (d'où sortent les boules de suie)
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(-14, -168, 16, 70);
    roundRectPath(ctx, -18, -172, 24, 8, 2);
    paint(ctx, C.brass, C.brassDark, 1.2);
    // le gros ventre de cuivre
    roundRectPath(ctx, -40, -104, 80, 104, 16);
    const g = ctx.createLinearGradient(-40, 0, 40, 0);
    g.addColorStop(0, '#4a2a1a');
    g.addColorStop(0.35, '#b8703e');
    g.addColorStop(1, '#3a1e10');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#1e0e06';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd8a0';
    for (let i = 0; i < 4; i++) {
      for (const sx of [-32, 32]) {
        circlePath(ctx, sx, -90 + i * 24, 1.8);
        ctx.fill();
      }
    }
    // la porte du foyer, et le feu
    const fl = 0.6 + 0.4 * Math.sin(t * 7);
    roundRectPath(ctx, -17, -38, 34, 26, 4);
    paint(ctx, '#2a1408', '#120804', 1.5);
    ctx.fillStyle = `rgba(255,${120 + Math.floor(fl * 80)},40,${0.6 + 0.3 * fl})`;
    for (let i = 0; i < 4; i++) ctx.fillRect(-13 + i * 7.5, -34, 4, 18);
    Art.gauge(ctx, 0, -70, 14, clamp(o.gauge || 0.4, 0, 1), (o.shake || 0) > 0.3 ? Math.sin(t * 40) * 0.05 : 0);
    // son sifflet
    ctx.fillStyle = C.brass;
    ctx.fillRect(14, -118, 6, 14);
    if ((o.shake || 0) > 0.2 || (o.puff || 0) > 0.1) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      circlePath(ctx, 17 + Math.sin(t * 20) * 2, -126 - ((t * 60) % 20), 5);
      ctx.fill();
    }
    if ((o.puff || 0) > 0.05) {
      ctx.fillStyle = `rgba(40,34,44,${0.6 * o.puff})`;
      circlePath(ctx, -6, -184 - (1 - o.puff) * 30, 10 + (1 - o.puff) * 14);
      ctx.fill();
    }
    ctx.restore();
  }

  // Une boule de suie : une petite boule noire toute duveteuse, avec deux yeux ronds.
  function sootBall(ctx, x, y, t, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 4);
    ctx.fillStyle = '#1a161e';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      circlePath(ctx, Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.42);
      ctx.fill();
    }
    circlePath(ctx, 0, 0, r * 0.85);
    ctx.fill();
    ctx.restore();
    for (const s of [-1, 1]) {
      circlePath(ctx, x + s * r * 0.32, y - r * 0.1, r * 0.26);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      circlePath(ctx, x + s * r * 0.32 + 0.6, y - r * 0.06, r * 0.12);
      ctx.fillStyle = '#000';
      ctx.fill();
    }
  }

  // ---------- La douche de vapeur ----------
  // les pointillés de l'annonce (de lui jusqu'au sol), de plus en plus nets
  function dots(ctx, x, top, bottom, t, half) {
    const a = 0.35 + 0.35 * Math.abs(Math.sin(t * 8));
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 9]);
    ctx.lineDashOffset = -t * 60;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + s * half, top);
      ctx.lineTo(x + s * half, bottom);
      ctx.stroke();
    }
    ctx.restore();
  }

  // la colonne de vapeur pleine de suie (u : de 0 à 1, le souffle)
  function douche(ctx, x, top, bottom, u, t, half) {
    const a = clamp(Math.min(u * 6, (1 - u) * 3), 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
    g.addColorStop(0, 'rgba(230,226,236,0.2)');
    g.addColorStop(0.5, 'rgba(250,248,255,0.85)');
    g.addColorStop(1, 'rgba(230,226,236,0.2)');
    ctx.fillStyle = g;
    ctx.fillRect(x - half, top, half * 2, bottom - top);
    for (let i = 0; i < 9; i++) {
      const yy = top + (((i / 9) + t * 2.4) % 1) * (bottom - top);
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(90,84,96,0.55)';
      circlePath(ctx, x + Math.sin(i * 2.3 + t * 9) * half * 0.5, yy, half * (0.45 + (i % 3) * 0.12));
      ctx.fill();
    }
    ctx.restore();
  }

  // à gauche de l'arène : un rideau de vapeur qui monte d'un gros tuyau (k : de 0, caché, à 1, fermé)
  function steamWall(ctx, x, top, bottom, k, t) {
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = '#6a4416';
    ctx.fillRect(x - 22, bottom - 12, 44, 12);
    for (let i = 0; i < 12; i++) {
      const u = ((i / 12) + t * 0.5) % 1;
      const yy = bottom - 10 - u * (bottom - top) * k;
      ctx.fillStyle = `rgba(245,242,250,${0.55 * (1 - u * 0.6)})`;
      circlePath(ctx, x + Math.sin(i * 1.7 + t * 2) * 10, yy, 18 + u * 14);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- La cage du bébé oiseau ----------
  // Son fond en (x, y), suspendue à sa chaîne jusqu'en haut de l'écran (camY). o : t, camY, door (0 fermée, 1 ouverte),
  // bird (le bébé oiseau dedans), sad (il chante sa chanson triste), swing, shake, handle (la hauteur de la poignée, ou
  // null), pulled (on vient de la tirer), grounded (posée par terre : plus de balancement)
  function cage(ctx, x, y, o) {
    const t = o.t || 0;
    ctx.save();
    const top = Math.min(y - 90, (o.camY || 0) - 20);
    // la chaîne
    ctx.strokeStyle = '#8a8070';
    ctx.lineWidth = 2.5;
    for (let cy = top; cy < y - 92; cy += 10) {
      const k = Math.round((cy - top) / 10) % 2;
      ellipsePath(ctx, x + (k ? 0 : 0.5), cy + 5, k ? 2 : 4, 5);
      ctx.stroke();
    }
    ctx.translate(x + (o.shake > 0 ? Math.sin(t * 60) * 2 * o.shake : 0), y);
    ctx.rotate(o.swing || 0);
    // la poignée qui pend sous la cage (une corde, et une poignée rouge et blanche)
    if (o.handle != null) {
      const hy = o.handle - y;
      const jig = (o.pulled || 0) > 0 ? -Math.sin(o.pulled * Math.PI) * 8 : Math.sin(t * 3) * 1.5;
      ctx.strokeStyle = '#c8a870';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, hy - 10 + jig);
      ctx.stroke();
      roundRectPath(ctx, -9, hy - 10 + jig, 18, 20, 7);
      paint(ctx, '#ff5a6a', '#7a1020', 1.6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9, hy - 3 + jig, 18, 5);
      // (elle brille un peu : on la voit bien)
      ctx.fillStyle = `rgba(255,240,160,${0.25 + 0.2 * Math.sin(t * 5)})`;
      circlePath(ctx, 0, hy + jig, 16);
      ctx.fill();
    }
    // l'anneau, le fond sombre, le perchoir et le bébé oiseau
    ctx.strokeStyle = '#c9973a';
    ctx.lineWidth = 3;
    circlePath(ctx, 0, -86, 6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,20,10,0.25)';
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-30, -48);
    ctx.quadraticCurveTo(-30, -80, 0, -80);
    ctx.quadraticCurveTo(30, -80, 30, -48);
    ctx.lineTo(30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -20);
    ctx.lineTo(22, -20);
    ctx.stroke();
    if (o.bird) {
      const sing = o.sad ? true : (t % 2.4) < 1.2;
      Art.babyBird(ctx, 0, -20, t, { noNest: true, chirp: sing && Math.floor(t * (o.sad ? 3 : 6)) % 2 === 0 });
      if (!o.sad && sing) {
        const u = (t % 1.2) / 1.2;
        ctx.globalAlpha = 1 - u;
        ctx.font = '700 16px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe9a0';
        ctx.fillText(Math.floor(t / 2.4) % 2 ? '♫' : '♪', 14 + u * 18, -50 - u * 40);
        ctx.globalAlpha = 1;
      }
    }
    // les barreaux dorés (la porte, à droite, s'ouvre vers l'extérieur)
    ctx.strokeStyle = '#e0b04a';
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 6; i++) {
      const bx = -30 + i * 10;
      if (i >= 4 && (o.door || 0) > 0.02) continue;
      const k = 1 - Math.pow(Math.abs(bx) / 30, 2);
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx, -48 - 28 * Math.sqrt(Math.max(0, k)));
      ctx.stroke();
    }
    if ((o.door || 0) > 0.02) {
      // la porte ouverte : un petit cadre de barreaux, qui pivote vers la droite
      ctx.save();
      ctx.translate(30, 0);
      ctx.scale(Math.cos(o.door * 1.9), 1);
      ctx.strokeStyle = '#e0b04a';
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        ctx.moveTo(-i * 9, 0);
        ctx.lineTo(-i * 9, -46);
      }
      ctx.moveTo(0, -46);
      ctx.lineTo(-27, -46);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-30, -48);
    ctx.quadraticCurveTo(-30, -80, 0, -80);
    ctx.quadraticCurveTo(30, -80, 30, -48);
    ctx.stroke();
    roundRectPath(ctx, -34, -4, 68, 8, 3);
    paint(ctx, '#c9973a', '#5a3a12', 1.5);
    ctx.restore();
  }

  // ---------- La pince à vapeur (au bout du 5-1, elle emporte le bébé oiseau) ----------
  // Le bas de la pince en (x, y), pendue à un tuyau qui monte jusqu'en haut de l'écran (top). open : de 0 (fermée) à 1.
  function claw(ctx, x, y, top, open, t) {
    ctx.save();
    // le tuyau articulé
    const g = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
    g.addColorStop(0, '#6a4416');
    g.addColorStop(0.4, '#f0c070');
    g.addColorStop(1, '#4a2e0c');
    ctx.fillStyle = g;
    ctx.fillRect(x - 6, top, 12, y - 40 - top);
    for (let yy = top + 30; yy < y - 50; yy += 46) {
      roundRectPath(ctx, x - 9, yy, 18, 6, 2);
      paint(ctx, '#8a5a1c', '#3e2608', 1);
    }
    // la tête de la pince, avec son petit manomètre
    roundRectPath(ctx, x - 16, y - 48, 32, 18, 5);
    paint(ctx, '#c8743a', '#3a1a08', 1.6);
    Art.gauge(ctx, x, y - 39, 6, 0.5 + Math.sin(t * 9) * 0.3, 0);
    // les deux doigts
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(x + s * 10, y - 30);
      ctx.rotate(s * (0.15 + open * 0.55));
      ctx.strokeStyle = '#4a3a30';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 12, 16, s * 2, 30);
      ctx.stroke();
      ctx.strokeStyle = '#8a7a6a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- La roue à aubes (la Chambre du Magma : le moulin à vent du Moulin, en fer, voir Windmill) ----------
  // Une grande roue de fer sur un chevalet riveté (son axe en (x, y), r : le rayon où pendent les aubes, a : de combien
  // elle a tourné) ; tout en bas, un tuyau de laiton souffle de la vapeur sur ses aubes : c'est ce qui la fait tourner.
  // Sous la roue, de la lave : le chevalet descend jusqu'au sol (ground), ou jusqu'à la lave.
  function paddleWheel(ctx, x, y, ground, a, r, t) {
    ctx.save();
    const foot = Math.min(ground, y + r + 4 * TILE);
    // le chevalet : deux jambes de fer, rivetées, et une traverse
    ctx.lineCap = 'round';
    for (const [lw, col] of [[14, '#1e1a20'], [9, '#5a5662']]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - 70, foot);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 70, foot);
      ctx.moveTo(x - 44, y + (foot - y) * 0.62);
      ctx.lineTo(x + 44, y + (foot - y) * 0.62);
      ctx.stroke();
    }
    ctx.fillStyle = C.brass;
    for (let k = 1; k <= 4; k++) {
      const u = k / 5;
      circlePath(ctx, x - 70 * u, y + (foot - y) * u, 2.5);
      ctx.fill();
      circlePath(ctx, x + 70 * u, y + (foot - y) * u, 2.5);
      ctx.fill();
    }
    // le tuyau de vapeur, qui monte à côté du chevalet et souffle sur les aubes du bas
    const px = x - r * 0.62;
    const py = y + r + 18;
    const g = ctx.createLinearGradient(px - 9, 0, px + 9, 0);
    g.addColorStop(0, C.brassDark);
    g.addColorStop(0.45, '#f6d090');
    g.addColorStop(1, '#5a3a0c');
    ctx.fillStyle = g;
    ctx.fillRect(px - 8, py, 16, foot - py);
    roundRectPath(ctx, px - 13, py - 6, 26, 12, 4);
    paint(ctx, C.copper, C.copperDark, 1.6);
    // (la vapeur, en petites bouffées qui montent vers les aubes, et s'effilochent)
    for (let i = 0; i < 6; i++) {
      const u = (t * 1.6 + i / 6) % 1;
      const bx = px + 8 + u * r * 0.45 + Math.sin(t * 3 + i) * 4;
      const by = py - 8 - u * r * 0.55;
      ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
      circlePath(ctx, bx, by, 7 + u * 14);
      ctx.fill();
    }
    // la roue : la jante, ses rayons (un par aube, et d'autres entre), le moyeu
    ctx.translate(x, y);
    ctx.rotate(a);
    const rim = r * 0.86;
    ctx.strokeStyle = '#1e1a20';
    ctx.lineWidth = 9;
    circlePath(ctx, 0, 0, rim);
    ctx.stroke();
    ctx.strokeStyle = '#6a6672';
    ctx.lineWidth = 5;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const an = (i * TAU) / 8;
      const long = i % 2 === 0;
      const L = long ? r : rim;
      for (const [lw, col] of [[long ? 9 : 6, '#1e1a20'], [long ? 5 : 3, long ? C.brass : '#6a6672']]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(Math.cos(an) * 12, Math.sin(an) * 12);
        ctx.lineTo(Math.cos(an) * L, Math.sin(an) * L);
        ctx.stroke();
      }
      // (des rivets sur la jante)
      ctx.fillStyle = C.brass;
      circlePath(ctx, Math.cos(an + TAU / 16) * rim, Math.sin(an + TAU / 16) * rim, 2.6);
      ctx.fill();
    }
    circlePath(ctx, 0, 0, 16);
    paint(ctx, C.copper, C.copperDark, 2);
    circlePath(ctx, 0, 0, 6);
    paint(ctx, C.brass, C.brassDark, 1.4);
    ctx.restore();
  }

  // Une aube de la roue (voir MillPlank) : une plaque de fer rivetée, toujours à plat, son dessus en (x, y), pendue au
  // bout du rayon (tx, ty) par un étrier de laiton.
  function paddle(ctx, x, y, w, h, tx, ty) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const [lw, col] of [[7, '#3e2608'], [3.5, C.brass]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 3);
      ctx.lineTo(tx, ty);
      ctx.lineTo(x + w - 12, y + 3);
      ctx.stroke();
    }
    circlePath(ctx, tx, ty, 6);
    paint(ctx, C.copper, C.copperDark, 1.4);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#8a8694');
    g.addColorStop(0.5, '#5a5662');
    g.addColorStop(1, '#2e2a34');
    ctx.fillStyle = g;
    roundRectPath(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.strokeStyle = '#1e1a20';
    ctx.lineWidth = 2;
    ctx.stroke();
    // (le bord du dessus, en laiton, et des rivets)
    ctx.fillStyle = C.brass;
    ctx.fillRect(x + 3, y + 1, w - 6, 3);
    for (let i = 10; i < w - 6; i += 18) {
      circlePath(ctx, x + i, y + h - 5, 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Sur la grande carte : la cage, au bout du monde 5 ----------
  // (open : la cage ouverte et vide, quand le bébé oiseau est sauvé)
  // (posée sur un rocher : son fond en (x, y), sans chaîne)
  function mapCage(ctx, x, y, t, open) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.55, 0.55);
    cage(ctx, 0, 0, { t, camY: 200, door: open ? 1 : 0, bird: !open });
    ctx.restore();
  }

  // ---------- Ses vies, en haut de l'écran ----------
  // i : 0 une aile à vapeur (1re manche), 1 un robot (2e), 2 la cage (3e)
  function life(ctx, x, y, full, i) {
    ctx.save();
    ctx.translate(x, y);
    if (!full) ctx.globalAlpha = 0.3;
    if (i === 0) {
      ctx.scale(0.42, 0.42);
      ctx.translate(26, 10);
      ctx.rotate(-0.5);
      wingShape(ctx, 0.6, false);
    } else if (i === 1) {
      ctx.scale(0.42, 0.42);
      ctx.translate(0, 34);
      robot(ctx, 0, 0, { t: 0, dir: 1, eye: 'on' });
    } else {
      ctx.scale(0.36, 0.36);
      ctx.translate(0, 44);
      cage(ctx, 0, 0, { t: 0, camY: 0, bird: true, door: 0 });
    }
    ctx.restore();
  }

  // ---------- Les invités de la fête ----------
  // Chacun, avec les dessins de son propre boss, en petit (s), ses pieds (ou son milieu, pour ceux qui volent) en (x, y).
  function guest(ctx, who, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    switch (who) {
      case 'epouvantail':
        ScareArt.scarecrow(ctx, 0, 0, { t, dir: 1, eyes: 0, back: -2.2 + Math.sin(t * 5) * 0.4, front: -2.4 - Math.sin(t * 5) * 0.4, head: 1, hat: true, wear: 0 });
        break;
      case 'chene':
        CheneArt.king(ctx, 0, 0, { t, eyes: 1, arm: -1.2 + Math.sin(t * 3) * 0.3, armBack: -1, nose: 0.2, happy: 1, crown: 0, mouth: 0.4, look: 0.3, lookY: 0.4, flowers: 1 });
        break;
      case 'ronchon':
        CheneArt.ronchon(ctx, 0, 0, { t, dir: 1, curl: 0, spines: 1, blush: 1, flowers: 1, moving: true, phase: t * 6, hug: 0 });
        break;
      case 'nuage':
        BourrasqueArt.cloud(ctx, 0, 0, { t, tint: 1, nose: 0.3, happy: 1, eyes: 'happy', look: 0, lookY: 0.3, mouth: 0.3 });
        break;
      case 'toupie':
        BourrasqueArt.toupie(ctx, 0, 0, { t, size: 1, lie: 0, state: 'roam' });
        break;
      case 'aigle':
        AigleArt.eagle(ctx, 0, 0, { t, facing: -1, wing: 0.55, flap: Math.sin(t * 7), droop: 0, tilt: 0, mood: 'happy', beak: 0.5, blush: 1, puff: 0, tears: 0, legs: 0 });
        break;
      case 'aiglons':
        for (let i = 0; i < 3; i++) AigleArt.chick(ctx, (i - 1) * 34, Math.sin(t * 6 + i * 2) * 6 - (i % 2) * 14, t + i, 0, 1);
        break;
      default:
        break;
    }
    ctx.restore();
  }

  // ---------- La fête : la plaque de basalte, les petits anciens méchants, les bravos ----------
  // La plaque de basalte (là où était la partition), de x0 à x1, son dessus en y ; k : elle apparaît (de 0 à 1).
  function plaque(ctx, x0, x1, y, k) {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha = k;
    roundRectPath(ctx, x0, y, x1 - x0, 16, 6);
    paint(ctx, '#2e2a38', '#0e0c14', 2);
    ctx.strokeStyle = 'rgba(255,150,70,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0 + 6, y + 3);
    ctx.lineTo(x1 - 6, y + 3);
    ctx.stroke();
    // (une guirlande de petits fanions dessous)
    const n = Math.max(2, Math.round((x1 - x0) / 22));
    for (let i = 0; i < n; i++) {
      const fx = x0 + 10 + ((x1 - x0 - 20) * i) / (n - 1);
      ctx.fillStyle = `hsl(${(i * 47) % 360},85%,62%)`;
      ctx.beginPath();
      ctx.moveTo(fx - 6, y + 16);
      ctx.lineTo(fx + 6, y + 16);
      ctx.lineTo(fx, y + 27);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Un petit ancien méchant, devenu gentil, les pieds en (x, y), en petit (s), avec le dessin de son propre niveau.
  function little(ctx, who, x, y, s, t, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    switch (who) {
      case 'escargot':
        Art.snail(ctx, 0, 0, { dir, t, hue: 330, look: { x: 0.3 * dir, y: -0.4 }, phase: t * 4, moving: true });
        break;
      case 'taupe':
        Art.mole(ctx, 0, 0, { dir, t, popping: true });
        break;
      case 'herisson':
        Art.hedgehog(ctx, 0, 0, { dir, t, phase: t * 6, moving: true, curl: 0 });
        break;
      case 'golem':
        Art.golem(ctx, 0, 0, { dir, t, state: 'nice', k: 1 });
        break;
      case 'sanglier':
        Art.boar(ctx, 0, 0, { dir, t, phase: t * 6, moving: true, kind: true });
        break;
      case 'grenouille':
        Art.frog(ctx, 0, 0, { dir, t, sac: Math.max(0, Math.sin(t * 4)) });
        break;
      case 'pingouin':
        Art.grumpyPenguin(ctx, 0, 0, { dir, t, state: 'walk', nice: true, flap: Math.sin(t * 9) * 0.5 + 0.5, phase: t * 6 });
        break;
      default:
        break;
    }
    ctx.restore();
  }

  // Un bravo bien lisible : en gros, avec un contour sombre (son milieu en (x, y)) ; a : sa transparence.
  function cheer(ctx, x, y, text, color, size, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `700 ${size}px Fredoka, "Arial Rounded MT Bold", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, size * 0.24);
    ctx.strokeStyle = 'rgba(30,16,40,0.9)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // (un petit canevas pour mesurer les bulles, voir ProfesseurFumerolle.bubbleBox)
  let meter = null;
  function measure() {
    if (!meter) meter = document.createElement('canvas').getContext('2d');
    return meter;
  }

  return { professor, robot, knot, boiler, sootBall, dots, douche, steamWall, cage, claw, mapCage, life, guest, plaque, little, cheer, measure, paddleWheel, paddle };
})();

BOSSES.fumerolle = ProfesseurFumerolle;
