#!/usr/bin/env node
// Vérifie qu'un niveau est franchissable :
//   node outils/franchissable.js <numéro du niveau dans LEVELS> [easy|full|kid] [première colonne, dernière colonne]
//                                [from=colonne,rangée] [goal=colonne,rangée] [mill=secondes] [path=fichier]
//                                [bulle | bulle=secondes] [sansbulle] [autres]
//
// Il simule les sauts de Malice (en marchant, sans courir) depuis chaque endroit où elle peut se tenir, et dit :
// si l'arrivée est atteinte, quels objets sont hors d'atteinte, et s'il y a des culs-de-sac (des endroits d'où l'on
// ne peut plus rejoindre l'arrivée). Il signale aussi ce qui devrait être posé par terre et ne l'est pas, les
// pissenlits plantés trop loin du bord (on retombe sur la branche dès qu'on les prend, et ils éclatent), et les
// fleurs T qui n'ont pas leur phrase.
//
//   easy (par défaut) : elle saute un peu moins bien qu'en vrai, pour garder de la marge ;
//   full : comme en vrai ;
//   kid : comme une enfant qui débute (un saut de 2,3 cases de haut, un trou de 3,4 cases) : pour voir si le chemin
//         obligé reste facile.
//   Deux nombres : affiche ce bout de carte (une virgule là où elle peut se tenir, un x pour un cul-de-sac) ; dans un
//         niveau où l'on grimpe ("grimpe"), ce sont deux rangées.
//   from=colonne,rangée : part d'ailleurs ; goal=colonne,rangée : vise une autre arrivée (pour vérifier un morceau) ;
//   mill=secondes : le temps d'un tour de moulin (7 par défaut, comme en Gentil : voir millTurn dans DIFFS) ;
//   path=fichier : écrit le chemin trouvé (pour le rejouer dans le vrai jeu).
//   bulle : Malice a la Bulle de Savon (son badge ; c'est déjà le cas dans son stage, le Défi de la Bulle) ; bulle=secondes :
//         combien de temps dure la bulle (3,2 par défaut, comme en Difficile : la plus courte, pour garder de la marge ;
//         voir bulleTime dans DIFFS) ; sansbulle : pas de bulle, même dans son stage ;
//   autres : comme les autres personnages (sans badge) : avec les cases en plus de "sansBadges", et sans bulle.
//
// CE QU'IL CONNAÎT
//   le sol, les briques, les blocs lutins, les plateformes - = z, la lave, les ronces, l'eau, les nénuphars ;
//   les pissenlits * et les courants d'air ("updrafts") ;
//   les champignons M : on y rebondit (plus haut en gardant le saut), on ne s'y tient pas ;
//   les plateformes qui bougent H et I, et les planches des moulins x : chaque endroit où elles passent est un
//     endroit où se tenir, et l'on s'y laisse emporter. Depuis le sol, on suppose qu'on attend le bon moment pour
//     sauter dessus ; d'une planche à une autre du même rythme (deux plateformes, ou deux planches de moulin), on
//     suit leur mouvement pendant le saut ;
//   les lianes J : on les attrape en sautant, on s'y balance (aussi longtemps qu'on veut, en partant de la liane au
//     repos), on se lance ou on se laisse tomber, de liane en liane ;
//   la glace + : on y saute avec un peu plus d'élan, qu'on garde en l'air ; en s'y posant avec de l'élan, on dérape
//     en freinant (jusqu'au bord, parfois : on tombe alors avec ce qui reste d'élan) ;
//   les éboulis > ("glissades") : on glisse jusqu'en bas sans pouvoir s'arrêter (plus ou moins vite), on saute en
//     gardant son élan, un rocher arrête, un trou fait tomber ;
//   la Mine d'Obsidienne : les rails : (comme une planche), l'obsidienne 8 (solide) et les faux murs 7 (on passe à
//     travers), les poissons de lave 2 (comptés comme de la lave), les radeaux de pierre 6 (comme une planche, mais on
//     en saute un peu plus bas : ils se sont enfoncés ; on ne s'y pose pas tout au bord), et les wagonnets 5 : on n'y
//     monte qu'à leur gare (en tombant dedans), on s'y laisse emporter jusqu'au butoir (et de là, il nous ramène à la
//     gare), et on en saute à leur vitesse, en gardant son élan en l'air : le wagonnet la lance haut (CART.hop, un saut
//     toujours entier, même pour une enfant qui lâche le bouton tout de suite) ; juste avant les traverses jaunes, on
//     ne saute pas (le jeu garde le saut pour elles, voir Wagon.jumpCheck) ;
//   le Piano de Basalte : les touches de basalte 9 (chacune est une planche qui bouge : on se laisse emporter, on en
//     saute, on y retombe, et ses côtés sont des murs). En « vague », toutes les touches d'un piano vont au même rythme
//     (on suit leur mouvement pendant le saut, comme les planches) ; depuis le sol, on attend le bon moment. Une touche
//     qui dort n'est là où elle monte qu'une fois réveillée par une note atteinte (« monte » : la touche d'avant ;
//     « écho » : une voix de la même note ; le pont de l'« accord » : les trois touches de l'accord, sans vérifier qu'on
//     les joue assez vite), et elle ne bouge pas pendant un saut (elle attend keyUp secondes). L'« ascenseur » monte
//     avec Malice dessus, et on ne s'y pose que tout en bas. Celles qui restent en bas (la première de « monte », les
//     voix, l'accord, « fixe ») sont du sol. Les portes de basalte / sont des murs, jusqu'à ce que toutes les notes de
//     l'air de leur piano soient atteintes (il ne vérifie pas qu'on peut les jouer dans l'ordre : outils/rejoue.js joue
//     l'air dans le vrai jeu) ; le compte rendu dit, pour chacune, si elle s'ouvre.
//   la Bulle de Savon (avec « bulle », ou dans son stage) : depuis chaque endroit où elle se tient, elle fait une bulle,
//     qui monte de BULLE.lift et qu'elle pousse vers une colonne (jusqu'à 10 de chaque côté) ; arrivée au-dessus de
//     cette colonne (ou bien, encore au-dessus, quand la bulle ne monte plus), elle la fait éclater (B) ou en saute ; ou
//     elle attend qu'elle éclate toute seule. Dedans, la lave ne brûle pas ; les ronces, l'eau et la vapeur la font
//     éclater (un chemin qui y passe ne compte pas). Seulement depuis le sol (pas en l'air, ni d'une planche qui bouge) ;
//   la Chambre du Magma : les tuyaux de vapeur $ (le tuyau est solide) : la vapeur d'un tuyau du sol porte Malice jusqu'à
//     son nuage, en haut du jet, où l'on se tient comme sur une planche. On suppose qu'on attend qu'il souffle : on y
//     monte depuis le tuyau, ou en sautant (ou en tombant) dans sa vapeur, n'importe où, et on en saute, ou on en descend
//     par un bord. Les vannes ? sont solides ; un tuyau qu'une vanne ouvre (« vanne : ouvre ») ne souffle qu'une fois la
//     vanne atteinte (on se tient dessus) ; celui qu'une vanne ferme, on suppose qu'on s'en sert avant. Les tuyaux du
//     plafond qui soufflent sans s'arrêter (« toujours ») poussent Malice vers le bas, comme Player.update, jusqu'à ce que
//     la vanne qui les ferme soit atteinte. Un bassin de lave que des vannes vident (« vidange ») est de la lave jusqu'à
//     ce que toutes ses vannes soient atteintes (il ne vérifie pas l'ordre ; le chemin écrit passe par elles dans
//     l'ordre). Les roues à aubes sont des moulins.
//   Ces modèles ont été comparés au vrai moteur, saut par saut (mode full, difficulté Gentil) : ils tombent juste,
//   sauf quand ça se joue à un pixel près (le bord d'un champignon ou d'une plaque de glace).
//
// CE QU'IL NE CONNAÎT PAS (il le rappelle à chaque fois, sur la ligne « non modélisé dans ce niveau »)
//   les ennemis (ni pour se faire mal, ni pour rebondir dessus ; les braises qui sautillent ; aussi), les stalactites,
//     les boss ;
//   tout ce qui dépend du moment : les éclairs ("storms"), le vent ("winds"), l'eau qui monte ("crue"), les pierres de
//     lave ("volcan"), les paratonnerres z qui grésillent, les nénuphars c qui coulent (comptés comme solides), les
//     tuyaux de vapeur du plafond qui soufflent à leur rythme (comptés comme éteints : on attend qu'ils se taisent) ;
//   les badges et les pouvoirs (la course, le super saut, la roulade, la moustache-grappin @, les bouchons %), sauf la
//     bulle de savon ;
//   la bave des escargots, la boue et le chocolat où l'on s'enfonce (comptés comme de la lave) ;
//   après un rebond ou une liane, le rythme des planches qui bougent (on suppose de nouveau qu'elles sont là où il
//     faut) ; les lianes qui se balancent un peu toutes seules (en easy, on compte qu'elles penchent du mauvais côté) ;
//   les objets : il les compte attrapés quand le milieu de Malice passe dans leur case (à quelques pixels près, il
//     peut se tromper dans les deux sens).
//   « ATTEINTE » veut donc dire : le décor laisse passer. « PAS ATTEINTE » : presque sûrement un vrai défaut… ou un
//   passage qui demande quelque chose de cette liste.
'use strict';

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------
//  Ce qu'on a demandé
// ---------------------------------------------------------------------
const args = process.argv.slice(2);
const option = (name) => { const a = args.find((s) => s.startsWith(name + '=')); return a ? a.slice(name.length + 1) : null; };
const pair = (name) => { const v = option(name); return v ? v.split(',').map(Number) : null; };
const plain = args.filter((s) => !s.includes('='));
const levelIndex = +plain[0];
const others = plain.includes('autres');
const mode = ['easy', 'full', 'kid'].find((m) => plain.includes(m)) || 'easy';
const [show0, show1] = plain.slice(1).filter((s) => /^\d+$/.test(s)).map(Number);

const { LEVELS, WORLDS } = new Function(fs.readFileSync(path.join(__dirname, '..', 'js', 'levels.js'), 'utf8') + ';return { LEVELS, WORLDS }')();
const lv = LEVELS[levelIndex];
if (!lv) {
  console.log(`usage : node outils/franchissable.js <0..${LEVELS.length - 1}> [easy|full|kid] [c0 c1] [from=c,r] [goal=c,r] [mill=s] [path=f.json]`);
  process.exit(1);
}

// ---------------------------------------------------------------------
//  La physique (les mêmes nombres que PHYS, SLIDE, ICE_PHYS, VINE, MILL dans js/entities.js)
// ---------------------------------------------------------------------
const T = 48, W = 28, H = 56; // une case ; Malice
const DT = 1 / 120;
// jump, run : ce qu'elle garde de son saut et de sa vitesse ; spring : du rebond d'un champignon ; glide : de sa
// vitesse en pissenlit ; lift : de combien le pissenlit la soulève quand elle l'attrape (pixels) ; reach : à combien
// de pixels elle attrape une liane (vineReach : 40 en Gentil, 34 en Difficile) ; sway : 1 = la liane, qui se balance
// un peu toute seule, est du mauvais côté quand elle arrive (0 : elle pend tout droit) ; push : ce qu'elle garde de
// sa poussée sur la liane ; brake : de son freinage sur la glace
const MODES = {
  kid: { jump: 0.76, run: 0.93, spring: 0.95, glide: 0.85, lift: 6, reach: 34, sway: 1, push: 0.9, brake: 0.8 },
  easy: { jump: 0.95, run: 0.93, spring: 0.95, glide: 0.85, lift: 6, reach: 34, sway: 1, push: 0.9, brake: 0.8 },
  full: { jump: 1, run: 1, spring: 1, glide: 1, lift: 14, reach: 40, sway: 0, push: 1, brake: 1 },
};
const K = MODES[mode];
const G = 2300, MAXF = 1000, CUT = 520, ACC = 1600, DEC = 900;
const REAL_RUN = 285;
const RUN = REAL_RUN * K.run, JUMP = 950 * K.jump, RUN_JUMP = 1010 * K.jump;
const SPRINGS = [1150 * K.spring, 1380 * K.spring]; // le rebond d'un champignon, et en gardant le saut appuyé
const SLIDE = { speed: 370, grade: 0.7, fast: 1.4, slow: 0.62, acc: 900, air: 320, stick: 18 };
const GROUND = { acc: 2300, dec: 2700 };
const ICE = { acc: 650, dec: 300, turn: 760 * K.brake, top: 1.1, airAcc: 1100, airDec: 150 };
const VINE = { min: 40, push: 720 * K.push, damp: 0.2, max: 1.15, jump: 900 * K.jump, wait: 0.5, hold: 0.14 };
const MILL = { r: 160, hang: 10, plankW: 96, turn: +(option('mill') || 7), steps: 40 };
const PLATFORM = { w: 3 * T, range: 3 * T, period: 4.6, steps: 7 };
// la Mine d'Obsidienne : les wagonnets (comme CART dans js/entities.js) ; un radeau de pierre s'enfonce quand on est
// dessus (sink : de combien plus bas on compte qu'elle saute ; en vrai, de 0 à 16 pixels, selon le temps qu'elle y passe)
const CART = { w: 64, speed: 600, acc: 1000, bed: 16, air: 320, hop: 1200, zone: 110 };
CART.hopT = (2 * CART.hop) / G;
const RAFT_SINK = { kid: 12, easy: 10, full: 4 }[mode];
// le Piano de Basalte : une touche plus haute que ses pieds de moins de step pixels, on y monte en marchant (comme KEY
// dans js/entities.js)
const KEY = { step: 8 };

// la Bulle de Savon (comme BULLE dans js/entities.js) ; dur : combien de temps elle dure (bulle=secondes)
// (calm : B ne la fait pas éclater pendant ses calm premières secondes)
const BULLE = { rise: 130, ease: 30, lift: 240, speed: 140 * K.run, acc: 420, dec: 260, climb: 520, reach: 10, top: 24, calm: 0.4 };
const bulleOpt = plain.includes('bulle') ? '3.2' : option('bulle');
const BUL = !others && !plain.includes('sansbulle') && (lv.badge === 'bulle' || bulleOpt !== null) ? { dur: +(bulleOpt || 3.2) } : null;
const approach = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------------
//  La carte
// ---------------------------------------------------------------------
const rows = lv.map.length, cols = lv.map[0].length;
const errs = [];
lv.map.forEach((row, r) => { if (row.length !== cols) errs.push(`ligne ${r} : ${row.length} colonnes au lieu de ${cols}`); });
const grid = lv.map.map((row) => row.split(''));
// (les autres personnages : les cases en plus de "sansBadges", comme World)
if (others && lv.sansBadges) for (const [r, c, str] of lv.sansBadges.add || []) for (let i = 0; i < str.length; i++) grid[r][c + i] = str[i];
// (la Mine d'Obsidienne : un poisson de lave nage dans la lave ; un wagonnet est sur ses rails, la case du dessous)
const carts = [];
grid.forEach((row, r) => row.forEach((ch, c) => {
  if (ch === '2') row[c] = '~';
  if (ch === '5') { row[c] = '.'; carts.push({ c, r: r + 1 }); }
}));
// (le Piano de Basalte : chaque suite de 9 les uns sous les autres est le chemin du dessus d'une touche ; côte à côte, avec
// le même chemin, c'est la même touche ; comme World.findKeys)
const keyRuns = [];
for (let c = 0; c < cols; c++) {
  for (let r = 0; r < rows; r++) {
    if (grid[r][c] !== '9' || (r > 0 && grid[r - 1][c] === '9')) continue;
    let r1 = r;
    while (r1 + 1 < rows && grid[r1 + 1][c] === '9') r1++;
    const prev = keyRuns.find((q) => q.c1 === c - 1 && q.r0 === r && q.r1 === r1);
    if (prev) prev.c1 = c; else keyRuns.push({ c0: c, c1: c, r0: r, r1 });
  }
}
grid.forEach((row) => row.forEach((ch, c) => { if (ch === '9') row[c] = '.'; }));
const NOTE_PC = { do: 0, re: 2, 'ré': 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
const noteOf = (s) => (NOTE_PC[s.toLowerCase()] || 0) + (s !== s.toLowerCase() ? 12 : 0);
// (kind : sa façon de jouer, comme Piano dans js/entities.js ; still : combien de premières touches restent en bas)
const pianoKind = (d) => (d.monte ? 'monte' : d.echo ? 'echo' : d.accord ? 'accord' : d.ascenseur ? 'ascenseur' : d.fixe ? 'fixe' : 'vague');
const pianos = (lv.pianos || []).map((d, g) => ({
  g, c0: d.c0, c1: d.c1, periode: d.periode || 4, decalage: d.decalage === undefined ? 0.5 : d.decalage, kind: pianoKind(d),
  still: { monte: 1, echo: d.echo || 0, accord: 3, fixe: Infinity }[pianoKind(d)] || 0,
  notes: (d.notes || 'do ré mi fa sol la si DO RÉ MI FA SOL LA SI').split(/\s+/).filter(Boolean).map(noteOf),
  air: d.air ? d.air.split(/\s+/).filter(Boolean).map(noteOf) : null, keys: [],
}));
keyRuns.sort((a, b) => a.c0 - b.c0).forEach((q) => {
  let pn = pianos.find((p) => q.c0 >= p.c0 && q.c0 <= p.c1);
  if (!pn) {
    pn = pianos.find((p) => p.other);
    if (!pn) pianos.push(pn = { g: pianos.length, other: true, periode: 4, decalage: 0.5, kind: 'vague', still: 0, notes: [0, 2, 4, 5, 7, 9, 11, 12], air: null, keys: [] });
  }
  q.piano = pn;
  q.i = pn.keys.length;
  q.note = pn.notes[q.i % pn.notes.length];
  // (wave : elle fait la vague ; fixed : elle reste en bas, comme du sol ; lift : l'ascenseur ; sleeper : elle dort, et
  // une note la fait monter)
  q.wave = pn.kind === 'vague';
  q.fixed = !q.wave && q.i < pn.still;
  q.lift = pn.kind === 'ascenseur';
  q.sleeper = !q.wave && !q.fixed && !q.lift;
  pn.keys.push(q);
});
// (les pianos qui ont un air et une porte qui chante : voir le compte rendu)
for (const pn of pianos) pn.door = !!pn.air && grid.some((row) => row.slice(Math.max(0, pn.c0), pn.c1 + 1).includes('/'));
// (hors de la carte : des murs sur les côtés, du ciel au-dessus, et en dessous le vide, ou la terre d'un terrier)
const at = (c, r) => (r < 0 ? '.' : r >= rows ? (lv.terrier ? '#' : ' ') : c < 0 || c >= cols ? '#' : grid[r][c] || '.');
// (8 : l'obsidienne du labyrinthe, solide ; 7 : un faux mur, on passe à travers ; : les rails et 6 un radeau de pierre,
// sur lesquels on se tient comme sur une planche)
// (/ : une porte de basalte, fermée ; $ : un tuyau de vapeur ; ? : une vanne)
const SOLID = '#BMLFKCSu+8/$?';
const LUTIN = 'LKFCS';
const solid = (c, r) => SOLID.includes(at(c, r));
const ledge = (c, r) => '-=ncz:6'.includes(at(c, r));
const floor = (c, r) => solid(c, r) || ledge(c, r);
const id = (c, r) => r * cols + c;
// La Chambre du Magma : chaque suite de $ les uns sous les autres est un jet de vapeur (côte à côte, avec le même chemin :
// un seul jet, plus large), comme World.findJets. Le tuyau (le $ posé sur la roche, ou accroché au plafond) reste solide ;
// le chemin de la vapeur est du vide. Les jets qui montent : { x0, x1, topY (le dessus de leur nuage), pipeY (le dessus du
// tuyau), group } ; leur groupe (le tableau, "vapeurs") : open (ils soufflent ; « vanne : ouvre » : pas encore), valves.
const STEAM_EDGE = 10, STEAM_PUSH = 620, STEAM_PUSH_ACC = 7000;
// (closed : la vanne qui les ferme est atteinte)
const steamGroups = (lv.vapeurs || []).map((d) => ({ c0: d.c0, c1: d.c1, vanne: d.vanne || null, toujours: !!d.toujours, open: d.vanne !== 'ouvre', closed: false, valves: [] }));
const steamOther = { c0: 0, c1: cols - 1, vanne: null, open: true, valves: [] };
const steamGroup = (c) => steamGroups.find((g) => c >= g.c0 && c <= g.c1) || steamOther;
// (les bassins de lave que des vannes vident, comme Drain : vides quand toutes leurs vannes sont atteintes)
const drains = (lv.vidanges || []).map((d) => ({ bassin: d.bassin, vannes: d.vannes, empty: false }));
const drainValve = (c, r) => drains.some((d) => d.vannes.some(([vc, vr]) => vc === c && vr === r));
const jets = [];
const downJets = [];
{
  const runs = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (grid[r][c] !== '$' || (r > 0 && grid[r - 1][c] === '$')) continue;
      let r1 = r;
      while (r1 + 1 < rows && grid[r1 + 1][c] === '$') r1++;
      const prev = runs.find((q) => q.c1 === c - 1 && q.r0 === r && q.r1 === r1);
      if (prev) prev.c1 = c;
      else runs.push({ c0: c, c1: c, r0: r, r1, up: solid(c, r1 + 1) || !solid(c, r - 1) });
    }
  }
  for (const q of runs) {
    const pipe = q.up ? q.r1 : q.r0;
    for (let c = q.c0; c <= q.c1; c++) for (let r = q.r0; r <= q.r1; r++) if (r !== pipe) grid[r][c] = '.';
    if (q.up) jets.push({ c0: q.c0, c1: q.c1, x0: q.c0 * T, x1: (q.c1 + 1) * T, topY: q.r0 * T, pipeY: q.r1 * T, pipeR: q.r1, group: steamGroup(q.c0) });
    else downJets.push({ c0: q.c0, c1: q.c1, x0: q.c0 * T, x1: (q.c1 + 1) * T, pipeY: (q.r0 + 1) * T, botY: (q.r1 + 1) * T, group: steamGroup(q.c0) });
  }
  grid.forEach((row, r) => row.forEach((ch, c) => { if (ch === '?' && !drainValve(c, r)) steamGroup(c).valves.push([c, r]); }));
}
// Un radeau de pierre (les 6 côte à côte) est un peu moins large que ses cases (3 pixels de chaque côté), et on ne s'y
// pose qu'en le chevauchant d'au moins 3 pixels (comme Player.checkPlatforms) : 6 pixels depuis le bord de ses cases.
function raftOk(x, c, r) {
  if (at(c, r) !== '6') return true;
  let a = c, b = c;
  while (at(a - 1, r) === '6') a--;
  while (at(b + 1, r) === '6') b++;
  return x + W > a * T + 6 && x < (b + 1) * T - 6;
}
const boxSolid = (x, y) => {
  for (let r = Math.floor(y / T); r <= Math.floor((y + H - 0.01) / T); r++) {
    for (let c = Math.floor(x / T); c <= Math.floor((x + W - 0.01) / T); c++) if (solid(c, r)) return true;
  }
  return false;
};

// Un danger touche-t-il la boîte de Malice (son coin en haut à gauche en x, y) ?
function hurt(x, y) {
  if (y > rows * T + 20) return true;
  const c0 = Math.floor((x + 3) / T), c1 = Math.floor((x + W - 3) / T);
  const r0 = Math.floor(y / T), r1 = Math.floor((y + H - 0.01) / T);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const ch = at(c, r);
      // (à côté d'un radeau, sous son dessus : la lave)
      if ((ch === '~' || ch === '6') && y + H > r * T + (at(c, r - 1) === '~' ? 0 : 20)) return true;
      if (ch === '_' && y + H > r * T + 14) return true;
      if (ch === '^' && y + H > r * T + 16) return true;
      if (ch === 'v' && y < r * T + 34) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------
//  Les éboulis (comme World.findScree, screeY, underScree, screeWall dans js/world.js)
//  Chaque glissade est une pente toute droite ; lines[c] : les pentes qui passent dans la colonne c ; fill : la
//  terre sous les éboulis (on ne s'y pose pas, on ne s'y cogne pas : on est sur la pente, au-dessus).
// ---------------------------------------------------------------------
const scree = (() => {
  if (!lv.glissades || !lv.glissades.length) return null;
  const lines = Array.from({ length: cols }, () => []);
  const all = lv.glissades.map(([c0, r0, c1, r1], i) => ({ i, c0, c1, x0: c0 * T, y0: r0 * T, k: (r1 + 1 - r0) / (c1 + 1 - c0) }));
  for (const L of all) for (let c = Math.max(0, L.c0); c <= Math.min(cols - 1, L.c1); c++) lines[c].push(L);
  return { lines, all, fill: new Uint8Array(rows * cols) };
})();
const lineY = (L, x) => L.y0 + L.k * (x - L.x0);
if (scree) {
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows - 1; r++) {
      // (un hérisson de roche posé sur la pente : sa case est aussi une case d'éboulis)
      const passes = scree.lines[c].some((L) => lineY(L, (c + 1) * T) > r * T + 0.5 && lineY(L, c * T) < (r + 1) * T - 0.5);
      if (grid[r][c] === '0' && passes) grid[r][c] = '>';
      if (grid[r][c] !== '>') continue;
      for (let rr = r + 1; rr < rows && solid(c, rr); rr++) scree.fill[id(c, rr)] = 1;
    }
  }
}
// Les éboulis à x (la pente la plus proche de la hauteur near) : { y, L }, ou null (pas de pente, un rocher, un trou).
function screeAt(x, near, only) {
  const c = Math.floor(x / T);
  if (!scree || c < 0 || c >= cols) return null;
  let best = null;
  for (const L of scree.lines[c]) {
    if (only && L !== only) continue;
    const y = lineY(L, x);
    if (at(c, Math.floor((y - 1) / T)) !== '>' && at(c, Math.floor((y + 1) / T)) !== '>') continue;
    if (!best || Math.abs(y - near) < Math.abs(best.y - near)) best = { y, L };
  }
  return best;
}
const underScree = (x, y, c, r) => {
  if (!scree || !scree.fill[id(c, r)]) return false;
  const s = screeAt(x + W / 2, y + H);
  return !!s && r * T < s.y + T;
};
// (tombée dans une crevasse, sous la pente : le bord d'en face est un mur)
const screeWall = (y, c, r0, r1, edgeX) => {
  let found = false;
  for (let r = r0; r <= r1 && !found; r++) found = at(c, r) === '>';
  if (!found) return false;
  const s = screeAt(edgeX, y + H);
  return !!s && y + H > s.y + SLIDE.stick;
};
const slideSpeed = (k, dir) => SLIDE.speed * (SLIDE.grade + k) * (dir > 0 ? SLIDE.fast : dir < 0 ? SLIDE.slow : 1);

// ---------------------------------------------------------------------
//  Là où elle peut se tenir. Un noeud « case » (c, r) est la case de ses pieds : le sol est en (c, r + 1).
//  Pas sur un champignon (on y rebondit), ni dans une case d'éboulis (on y glisse).
// ---------------------------------------------------------------------
const stand = (c, r) => c >= 0 && c < cols && r >= 0 && r < rows && floor(c, r + 1) && at(c, r + 1) !== 'M' && at(c, r) !== '>' &&
  !solid(c, r) && !solid(c, r - 1) && !hurt(c * T + 10, (r + 1) * T - H);
// Un champignon sous ses pieds (comme Player.springTile) ?
const springUnder = (x, r) => {
  for (let c = Math.floor((x + 2) / T); c <= Math.floor((x + W - 2) / T); c++) if (at(c, r) === 'M') return true;
  return false;
};
// De la glace sous ses pieds (comme World.iceUnder) ?
const iceUnder = (x, r) => {
  const mid = Math.floor((x + W / 2) / T);
  if (at(mid, r) === '+') return true;
  if (floor(mid, r)) return false;
  return at(Math.floor((x + 3) / T), r) === '+' || at(Math.floor((x + W - 3) / T), r) === '+';
};
// La case où elle se retrouve, posée en x sur le sol de la rangée r (son milieu, ou sinon le pied qui porte).
function restCell(x, r, t) {
  const c0 = Math.floor((x + 0.01) / T), c1 = Math.floor((x + W - 0.01) / T);
  let c = Math.floor((x + W / 2) / T);
  if (!floor(c, r)) c = floor(c0, r) ? c0 : c1;
  return stand(c, r - 1) ? { c, r: r - 1, t } : null;
}

// ---------------------------------------------------------------------
//  Les pissenlits (là où on les touche : comme Dandelion.box)
// ---------------------------------------------------------------------
const puffs = [];
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (grid[r][c] !== '*') continue;
    const cx = c * T + T / 2;
    if (floor(c, r + 1)) puffs.push({ x: cx - 20, y: (r + 1) * T - 82 - 28 - 96, w: 40, h: 82 + 28 + 96 });
    else puffs.push({ x: cx - 26, y: r * T + 24 - 6 - 26, w: 52, h: 62 });
  }
}
const puffHit = (x, y) => puffs.find((p) => x < p.x + p.w && x + W > p.x && y < p.y + p.h && y + H > p.y);
const ups = lv.updrafts || [];

// ---------------------------------------------------------------------
//  Ce qui bouge : les plateformes H (3 cases vers la droite, et retour) et I (3 cases vers le haut, et retour), et
//  les planches des moulins x (4 par moulin, qui tournent). Toutes les H et les I bougent ensemble (même départ,
//  même durée), tous les moulins aussi : chacun de ces deux groupes a son horloge (clock), qui compte les
//  allers-retours des plateformes, ou les tours des moulins.
//  carriers : les planches { rhythm, w, at(clock) : où elle est à ce moment-là, { x, y } (son dessus), et i (le
//  numéro de l'endroit de son trajet le plus proche, dans movers) }.
//  movers : les endroits où passe chaque planche (steps par trajet). Ce sont les noeuds « mobiles » de
//  l'exploration : { i, x, y, w, j (le combientième du trajet), carrier, next (où la planche nous emporte ensuite),
//  clocks (les moments où elle y est) }.
// ---------------------------------------------------------------------
const carriers = [], movers = [];
function addCarrier(kind, src, rhythm, steps, w, place) {
  const base = movers.length;
  const loop = kind === 'x';
  // (un moulin : un endroit par pas de son tour ; une plateforme : de son départ, j = 0, jusqu'au bout, j = steps - 1)
  const nearest = (clock) => {
    if (loop) return ((Math.round(clock * steps) % steps) + steps) % steps;
    return Math.round(((1 - Math.cos(clock * 2 * Math.PI)) / 2) * (steps - 1));
  };
  const carrier = { kind, src, rhythm, w, at: (clock) => Object.assign(place(clock), { i: base + nearest(clock) }) };
  carriers.push(carrier);
  for (let j = 0; j < steps; j++) {
    // (une plateforme passe à chaque endroit deux fois par aller-retour : à l'aller et au retour)
    const go = loop ? j / steps : Math.acos(1 - (2 * j) / (steps - 1)) / (2 * Math.PI);
    const clocks = loop || j === 0 || j === steps - 1 ? [go] : [go, 1 - go];
    const next = loop ? [base + ((j + 1) % steps)] : [j - 1, j + 1].filter((q) => q >= 0 && q < steps).map((q) => base + q);
    movers.push(Object.assign(place(go), { i: base + j, j, kind, src, w, carrier, clocks, next }));
  }
}
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const ch = grid[r][c];
    if (ch === 'x') {
      // (ses 4 planches, à un quart de tour l'une de l'autre, passent toutes aux mêmes endroits)
      const cx = c * T + T / 2, cy = r * T + T / 2;
      const place = (clock) => ({ x: cx + Math.cos(clock * 2 * Math.PI) * MILL.r - MILL.plankW / 2, y: cy + Math.sin(clock * 2 * Math.PI) * MILL.r + MILL.hang });
      const first = carriers.length;
      addCarrier('x', [c, r], 'mill', MILL.steps, MILL.plankW, place);
      for (let q = 1; q < 4; q++) carriers.push(Object.assign({}, carriers[first], { at: (clock) => carriers[first].at(clock + q / 4) }));
    } else if (ch === 'H' || ch === 'I') {
      const place = (clock) => {
        const k = ((1 - Math.cos(clock * 2 * Math.PI)) / 2) * PLATFORM.range;
        return { x: c * T + (ch === 'H' ? k : 0), y: r * T - (ch === 'I' ? k : 0) };
      };
      addCarrier(ch, [c, r], 'platform', PLATFORM.steps, PLATFORM.w, place);
    }
  }
}
// Les wagonnets (la Mine d'Obsidienne, comme Wagon dans js/entities.js) : chacun roule sur ses rails, de sa gare
// jusqu'au butoir. Il ne roule que quand Malice est dedans : on n'y monte qu'à sa gare (j = 0 : board), on s'y laisse
// emporter jusqu'au butoir, d'où il nous ramène à la gare. Un endroit toutes les demi-cases ; v : sa vitesse à cet
// endroit (il accélère depuis la gare) : en sautant, on part à cette vitesse, et on garde son élan en l'air.
carts.forEach((cart, k) => {
  let a = cart.c, b = cart.c;
  while (at(a - 1, cart.r) === ':') a--;
  while (at(b + 1, cart.r) === ':') b++;
  const x0 = a * T, x1 = (b + 1) * T;
  // (au bout, le vide ? comme Wagon.gapAfter)
  const gap = !floor(b + 1, cart.r) && !floor(b + 1, cart.r + 1) && !solid(b + 1, cart.r - 1);
  const home = clamp(cart.c * T + T / 2 - CART.w / 2, x0 + 4, x1 - CART.w - 4);
  const end = Math.max(home, x1 - CART.w - 4);
  const y = cart.r * T - CART.bed;
  const base = movers.length;
  const n = Math.max(1, Math.ceil((end - home) / (T / 2)));
  const carrier = { kind: 'cart', src: [cart.c, cart.r - 1], rhythm: 'cart' + k, w: CART.w, x1, gap };
  for (let j = 0; j <= n; j++) {
    const x = home + ((end - home) * j) / n;
    const v = Math.min(CART.speed, Math.sqrt(2 * CART.acc * (x - home)));
    movers.push({ i: base + j, j, kind: 'cart', src: carrier.src, x, y, w: CART.w, carrier, clocks: [0], next: [j < n ? base + j + 1 : base], v, board: j === 0 });
  }
});
const PERIOD = { mill: MILL.turn, platform: PLATFORM.period };
// Le nuage de vapeur en haut d'un jet qui monte : une planche qui ne bouge pas (on s'y laisse porter depuis son tuyau,
// ou depuis n'importe où dans sa vapeur : voir sim).
const jetOnPipe = new Map();
jets.forEach((J, k) => {
  J.mover = movers.length;
  const rhythm = 'steam' + k;
  PERIOD[rhythm] = Infinity;
  const carrier = { kind: 'steam', src: [J.c0, J.topY / T], rhythm, w: J.x1 - J.x0, jet: J };
  movers.push({ i: J.mover, j: 0, kind: 'steam', src: carrier.src, x: J.x0, y: J.topY, w: J.x1 - J.x0, carrier, clocks: [0], next: [], jet: J });
  for (let c = J.c0; c <= J.c1; c++) jetOnPipe.set(id(c, J.pipeR - 1), J);
});
// Les touches de basalte (le Piano de Basalte, comme BasaltKey dans js/entities.js) : un endroit tous les 12 pixels de
// leur chemin. En « vague », l'horloge de leur piano (clock, de 0 à 1 : un aller-retour) dit où elles sont toutes :
// la touche i est en haut quand clock - i × decalage / periode vaut un demi. Les autres (« monte », « écho », le pont de
// l'« accord », l'« ascenseur »), clock dit seulement leur hauteur (de 0, en bas, à 1, en haut) : elles ne bougent pas
// pendant un saut. Celles qui dorment n'y sont qu'une fois réveillées (voir unlocked) ; l'ascenseur ne monte qu'avec
// Malice dessus (d'ailleurs, on ne s'y pose que tout en bas). Celles qui restent en bas sont du sol.
const keyTops = new Map(); // (une case du dessus d'une touche tout en bas, au ras de la roche : son endroit le plus bas)
const keyCarriers = [];
keyRuns.forEach((K) => {
  const pn = K.piano;
  // (la première de « monte », les voix de « écho », l'accord, « fixe » : elles restent en bas, au ras de la roche, comme
  // du sol)
  if (K.fixed) return;
  const yLow = (K.r1 + 1) * T, range = yLow - K.r0 * T, w = (K.c1 - K.c0 + 1) * T;
  const steps = Math.max(2, Math.round(range / 12) + 1);
  const base = movers.length;
  const wave = K.wave;
  const ph = wave ? (K.i * pn.decalage) / pn.periode : 0;
  const lvl = (clock) => (wave ? (1 - Math.cos((clock - ph) * 2 * Math.PI)) / 2 : clamp(clock, 0, 1));
  const place = (clock) => ({ x: K.c0 * T, y: yLow - range * lvl(clock) });
  const rhythm = wave ? 'piano' + pn.g : 'monte' + base;
  if (!wave) PERIOD[rhythm] = Infinity; else PERIOD[rhythm] = pn.periode;
  const carrier = { kind: 'key', src: [K.c0, K.r0], rhythm, w, key: K, at: (clock) => Object.assign(place(clock), { i: base + Math.round(lvl(clock) * (steps - 1)) }) };
  K.carrier = carrier;
  keyCarriers.push(carrier);
  K.base = base;
  K.steps = steps;
  carriers.push(carrier);
  for (let j = 0; j < steps; j++) {
    const k = j / (steps - 1);
    let clocks;
    if (wave) {
      const go = Math.acos(1 - 2 * k) / (2 * Math.PI) + ph;
      clocks = j === 0 || j === steps - 1 ? [go] : [go, 2 * ph + 1 - go];
    } else clocks = [k];
    // (l'ascenseur ne redescend pas avec Malice dessus)
    const next = (K.lift ? [j + 1] : [j - 1, j + 1]).filter((q) => q >= 0 && q < steps).map((q) => base + q);
    movers.push({ i: base + j, j, kind: 'key', src: carrier.src, x: K.c0 * T, y: yLow - range * k, w, carrier, clocks, next, low: j === 0 });
  }
  for (let c = K.c0; c <= K.c1; c++) keyTops.set(c + ',' + K.r1, base);
});
// (une touche est-elle atteinte ? sa planche, ou, pour une touche qui reste en bas, le dessus de sa roche)
const keyReached = (K) => {
  if (!K) return true;
  if (K.carrier) { for (let j = 0; j < K.steps; j++) if (reach.has(MBASE + K.base + j)) return true; return false; }
  for (let c = K.c0; c <= K.c1; c++) if (reach.has(id(c, K.r1))) return true;
  return false;
};
// (unlocked : les touches qui dorment et qu'une note atteinte réveille, et les portes ouvertes, d'un passage
// d'exploration au suivant : « monte », la touche d'avant ; « écho », une voix de la même note ; le pont de
// l'« accord », les trois touches de l'accord (il ne vérifie pas qu'on les joue assez vite))
const unlocked = new Set();
const keyReady = (m) => m.kind !== 'key' || !m.carrier.key.sleeper || unlocked.has(m.carrier.key);
const wakes = (K) => {
  const pn = K.piano;
  if (pn.kind === 'monte') return keyReached(pn.keys[K.i - 1]);
  if (pn.kind === 'echo') return pn.keys.some((V) => V.i < pn.still && V.note === K.note && keyReached(V));
  if (pn.kind === 'accord') return pn.keys.slice(0, pn.still).every(keyReached);
  return true;
};

// ---------------------------------------------------------------------
//  Les lianes : elles pendent du haut de la première case J (comme Vine.catchAt ; les mains de Malice sont tout
//  en haut de sa boîte)
// ---------------------------------------------------------------------
const vines = [];
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (grid[r][c] !== 'J' || at(c, r - 1) === 'J') continue;
    let n = 1;
    while (at(c, r + n) === 'J') n++;
    // (sway : toute seule, elle se balance un peu, d'autant plus qu'elle est longue : l'angle, comme dans Vine.update)
    const w2 = (G * 0.9) / (n * T);
    vines.push({ i: vines.length, c, r, x: c * T + T / 2, y: r * T, len: n * T, sway: 0.3 / Math.hypot(w2 - 0.81, 0.99) });
  }
}
// La longueur de liane jusqu'à ses mains si elle l'attrape (0 : non). ang : l'angle de la liane (0 : elle pend
// tout droit ; en easy, on compte qu'elle penche un peu du mauvais côté).
function vineCatch(v, x, y, ang) {
  if (!ang && Math.abs(v.x - x - W / 2) > K.reach) return 0;
  const s = Math.sin(ang), c = Math.cos(ang);
  const y0 = Math.max(y - 20, v.y + VINE.min * c), y1 = Math.min(y + H, v.y + v.len * c + 26);
  if (y0 > y1) return 0;
  const cx = x + W / 2, down = clamp(y, y0, y1) - v.y;
  if (Math.abs(v.x + (down * s) / c - cx) > K.reach - K.sway * v.sway * down) return 0;
  return clamp(Math.hypot(cx - v.x, y - v.y), VINE.min, v.len);
}

// ---------------------------------------------------------------------
//  Un saut, image par image (comme Player.update et World.moveBody).
//  plan : { vx0 : l'élan au départ ; jump : 1 = on saute, 0 = on tombe ; hold : la durée du saut tenu ; vy0 : une
//  vitesse imposée (un rebond, un lancer de liane) ; d, tau, rev : on tient la direction d pendant tau secondes,
//  puis on la lâche (ou, avec rev, on tient l'autre) ; air : 'ice' (partie de la glace : elle garde son élan) ou
//  'slide' (partie des éboulis, de pente k) ; boost : lancée d'une liane ; skip, ang, angV : la liane qu'elle vient
//  de lâcher, son angle et son élan (elle se balance encore toute seule, comme dans Vine.update) ;
//  onMover, clock : l'endroit de la planche qu'elle quitte, et l'heure qu'il est à son horloge }
//  Renvoie là où elle arrive : une case { c, r }, une planche { mover }, des éboulis { slide, c }, ou ce qui lui
//  arrive en route : { spring } (un champignon), { puff } (un pissenlit), { vine } (une liane), { edge } (elle a
//  dérapé sur la glace jusqu'au bord). null : elle se fait mal, ou n'arrive nulle part. touched : les cases traversées.
// ---------------------------------------------------------------------
function steer(vx, dir, s) {
  const against = dir && Math.sign(vx) === -dir;
  // l'image où elle saute, elle a encore les pieds par terre : sur les éboulis, sur la glace, sur le sol
  if (s.ground) {
    // (d'un wagonnet : elle part à sa vitesse)
    if (s.air === 'cart') { s.ground = false; return vx; }
    s.ground = false;
    if (s.air === 'slide') return approach(vx, slideSpeed(s.k, dir), SLIDE.acc * DT);
    if (s.air === 'ice') return approach(vx, dir * RUN * ICE.top, (!dir ? ICE.dec : against ? ICE.turn : ICE.acc) * DT);
    return approach(vx, dir * RUN, (dir ? GROUND.acc : GROUND.dec) * (against ? 1.6 : 1) * DT);
  }
  if (s.air === 'slide' && Math.abs(vx) > REAL_RUN * 0.7) return dir ? approach(vx, slideSpeed(s.k, dir), SLIDE.air * DT) : vx;
  // (sautée d'un wagonnet qui roule : elle garde son élan, ← et → le changent un peu)
  if (s.air === 'cart' && Math.abs(vx) > REAL_RUN * 0.7) return dir ? approach(vx, dir * Math.max(CART.speed, Math.abs(vx)), CART.air * DT) : vx;
  if (s.boost > 0 && Math.abs(vx) > RUN && (dir === 0 || dir === Math.sign(vx))) {
    s.boost -= DT;
    return approach(vx, Math.sign(vx) * RUN, 260 * DT);
  }
  if (s.air === 'ice') return approach(vx, dir * RUN * ICE.top, (dir ? ICE.airAcc * (against ? 1.6 : 1) : ICE.airDec) * DT);
  return approach(vx, dir * RUN, (dir ? ACC : DEC) * (against ? 1.6 : 1) * DT);
}

function sim(x, y, plan, touched) {
  let vx = plan.vx0;
  let vy = plan.vy0 !== undefined ? plan.vy0 : plan.jump ? -(Math.abs(vx) > REAL_RUN + 40 ? RUN_JUMP : JUMP) : 0;
  let t = 0;
  // (seul un saut se raccourcit quand on lâche le bouton : pas un rebond)
  let cut = !plan.jump || plan.vy0 !== undefined;
  const s = { air: plan.air || null, k: plan.k || 0, boost: plan.boost ? 0.8 : 0, ground: !!plan.jump && plan.vy0 === undefined };
  // (sortie de la bulle de savon : en sautant, un saut ordinaire, qu'on raccourcit en lâchant le bouton, mais jamais plus
  // haut que le haut du niveau ; ou en la faisant éclater, elle tombe ; déjà en l'air, dans les deux cas)
  if (plan.fromBulle) {
    vy = plan.fromBulle === 'saut' ? -Math.min(JUMP, Math.sqrt(2 * G * Math.max(0, y - 10))) : 0;
    cut = plan.fromBulle !== 'saut';
    s.ground = false;
  }
  // Les planches qui bougent. Partie de l'une d'elles, on sait où sont, à chaque instant, toutes celles qui vont au
  // même rythme (moving). Les autres, et toutes quand on part du sol, peuvent être n'importe où sur leur trajet
  // (still) : on suppose qu'on a attendu le bon moment.
  const rhythm = plan.onMover ? plan.onMover.carrier.rhythm : null;
  const close = (m) => Math.abs(m.x - x) < 16 * T && Math.abs(m.y - y) < 24 * T;
  // (un wagonnet : seulement à sa gare, où il attend)
  const still = movers.length ? movers.filter((m) => m.kind !== 'key' && m.carrier.rhythm !== rhythm && close(m) && (m.kind !== 'cart' || m.board) && (m.kind !== 'steam' || m.jet.group.open)) : movers;
  // (la vapeur des jets qui soufflent, tout près ; et celle des tuyaux du plafond qui ne s'arrêtent jamais)
  const liveJets = jets.length ? jets.filter((J) => J.group.open && Math.abs(J.x0 - x) < 16 * T) : jets;
  const pushJets = downJets.length ? downJets.filter((J) => J.group.toujours && !J.group.closed && Math.abs(J.x0 - x) < 16 * T) : downJets;
  // (les touches de basalte : touche par touche, on se pose sur le plus haut de ses endroits qu'on traverse)
  const stillKeys = keyCarriers.length ? keyCarriers.filter((cr) => cr.rhythm !== rhythm && Math.abs(cr.key.c0 * T - x) < 16 * T && (!cr.key.sleeper || unlocked.has(cr.key))) : keyCarriers;
  const moving = rhythm ? carriers.filter((cr) => cr.rhythm === rhythm && close(cr.at(plan.clock))) : [];
  // (les lianes qu'elle peut croiser : pas plus de 10 cases au-dessus d'elle, mais aussi loin en dessous qu'elle peut tomber)
  const nearVines = vines.length ? vines.filter((v) => Math.abs(v.x - x) < 16 * T && y < v.y + v.len + 10 * T) : vines;
  let ang = plan.ang || 0, angV = plan.angV || 0;
  // (le Piano de Basalte : les côtés des touches qui vont au même rythme sont des murs, là où elles sont ; celle qu'elle
  // quitte, en « monte », ne bouge pas)
  const walls = moving.filter((cr) => cr.kind === 'key');
  if (plan.onMover && plan.onMover.kind === 'key' && !walls.includes(plan.onMover.carrier)) walls.push(plan.onMover.carrier);
  for (let n = 0; n < 600; n++) {
    t += DT;
    if (!cut && t >= plan.hold) { cut = true; if (vy < -CUT) vy = -CUT; }
    vx = steer(vx, t < plan.tau ? plan.d : plan.rev ? -plan.d : 0, s);
    vy = Math.min(vy + G * DT, MAXF);
    // (la vapeur d'un tuyau du plafond qui souffle sans s'arrêter la pousse vers le bas)
    for (const J of pushJets) {
      if (x + W > J.x0 + STEAM_EDGE && x < J.x1 - STEAM_EDGE && y < J.botY && y + H > J.pipeY) { vy = vy < STEAM_PUSH ? Math.min(vy + STEAM_PUSH_ACC * DT, STEAM_PUSH) : Math.max(vy - STEAM_PUSH_ACC * DT, STEAM_PUSH); break; }
    }
    // de côté : les murs
    if (vx !== 0) {
      x += vx * DT;
      const r0 = Math.floor(y / T), r1 = Math.floor((y + H - 0.01) / T);
      const c = vx > 0 ? Math.floor((x + W - 0.01) / T) : Math.floor(x / T);
      let wall = false;
      for (let r = r0; r <= r1 && !wall; r++) wall = solid(c, r);
      if (!wall && scree) wall = screeWall(y, c, r0, r1, vx > 0 ? c * T + 1 : (c + 1) * T - 1);
      if (wall) { x = vx > 0 ? c * T - W : (c + 1) * T; vx = 0; }
      for (const cr of walls) {
        if (wall) break;
        const m = cr.at(plan.clock + (t - DT) / PERIOD[cr.rhythm]);
        const kb = (cr.key.r1 + 1) * T;
        if (x + W <= m.x || x >= m.x + cr.w || y + H <= m.y + KEY.step || y >= kb) continue;
        const mid = x + W / 2;
        if (vx > 0 && mid < m.x + cr.w / 2) { x = m.x - W; wall = true; } else if (vx < 0 && mid > m.x + cr.w / 2) { x = m.x + cr.w; wall = true; }
        if (wall) vx = 0;
      }
    }
    // de haut en bas : le sol, les planches qui bougent, les éboulis ; ou le plafond
    const prevBottom = y + H;
    y += vy * DT;
    const c0 = Math.floor((x + 0.01) / T), c1 = Math.floor((x + W - 0.01) / T);
    if (vy > 0) {
      const r = Math.floor((y + H) / T);
      let land = false;
      for (let c = c0; c <= c1; c++) if ((solid(c, r) && !underScree(x, y, c, r)) || (ledge(c, r) && prevBottom <= r * T + 0.5 && raftOk(x, c, r))) land = true;
      // (le dessus d'une touche tout en bas, au ras de la roche : si on suit cette touche, il faut qu'elle y soit)
      if (land && walls.length) {
        for (let c = c0; c <= c1 && land; c++) {
          const kb = keyTops.get(c + ',' + (r - 1));
          if (kb === undefined) continue;
          const cr = movers[kb].carrier;
          if (walls.includes(cr) && cr.at(plan.clock + t / PERIOD[cr.rhythm]).y < (cr.key.r1 + 1) * T - 2) return null;
        }
      }
      if (land) return landOn(x, r, vx, t, s);
      for (const cr of stillKeys) {
        const K = cr.key;
        if (x + W <= K.c0 * T + 3 || x >= K.c0 * T + cr.w - 3) continue;
        const yLow = (K.r1 + 1) * T, dy = (yLow - K.r0 * T) / (K.steps - 1);
        let j = Math.min(K.steps - 1, Math.floor((yLow - prevBottom + 0.5) / dy + 1e-9));
        // (l'ascenseur, quand on n'est pas dessus, est tout en bas ; celui qu'on quitte, voir moving)
        if (K.lift) j = prevBottom <= yLow + 0.5 ? 0 : -1;
        if (j < 0 || yLow - j * dy > y + H) continue;
        const my = yLow - j * dy;
        // (tout au bord d'une touche, à 3 à 6 pixels : le jeu l'y poserait, mais on ne compte pas dessus)
        if (x + W <= K.c0 * T + 6 || x >= K.c0 * T + cr.w - 6) return null;
        return hurt(x, my - H) || boxSolid(x, my - H) ? null : { mover: K.base + j, x, t };
      }
      for (const m of still) {
        // (un wagonnet qui attend à sa gare : comme Player.checkPlatforms, un pied dedans suffit)
        const e = m.kind === 'cart' ? 3 : 6;
        if (prevBottom > m.y + (m.kind === 'cart' ? 8 : 0.5) || y + H < m.y || x + W <= m.x + e || x >= m.x + m.w - e) continue;
        return hurt(x, m.y - H) || boxSolid(x, m.y - H) ? null : { mover: m.i, x, t };
      }
      // (comme Player.checkPlatforms, avec un peu de marge : pas tout au bord de la planche)
      for (const cr of moving) {
        const m = cr.at(plan.clock + t / PERIOD[rhythm]);
        // (une touche de basalte : le jeu y pose Malice dès qu'un pied dépasse de 3 pixels ; on ne compte pas sur le bord)
        if (cr.kind === 'key' && !(prevBottom > m.y + 8 || y + H < m.y || x + W <= m.x + 3 || x >= m.x + cr.w - 3) && (x + W <= m.x + 8 || x >= m.x + cr.w - 8)) return null;
        if (prevBottom > m.y + 8 || y + H < m.y || x + W <= m.x + 8 || x >= m.x + cr.w - 8 || boxSolid(x, m.y - H)) continue;
        return hurt(x, m.y - H) ? null : { mover: m.i, x, t };
      }
      const sc = scree && screeAt(x + W / 2, y + H);
      if (sc && y + H >= sc.y && prevBottom <= sc.y + 2) return hurt(x, sc.y - H) ? null : { slide: sc.L, c: Math.floor((x + W / 2) / T), t };
    } else if (vy < 0) {
      const r = Math.floor(y / T);
      for (let c = c0; c <= c1; c++) if (solid(c, r)) { y = (r + 1) * T; vy = 0; break; }
    }
    // (la vapeur d'un tuyau qui souffle : elle la porte jusqu'à son nuage, comme SteamJet.holds)
    for (const J of liveJets) {
      if (x + W > J.x0 + STEAM_EDGE && x < J.x1 - STEAM_EDGE && y + H > J.topY + 1 && y < J.pipeY) return { mover: J.mover, x, t };
    }
    if (hurt(x, y)) return null;
    const p = puffHit(x, y);
    if (p) return { puff: p, x: x + W / 2, y: y + H, t };
    // les lianes (celle qu'elle vient de lâcher : pas tout de suite, et là où son balancement l'a emmenée)
    if (plan.skip) {
      angV += (-((G * 0.9) / plan.skip.len) * Math.sin(ang) - angV * 1.1) * DT;
      ang = clamp(ang + angV * DT, -1.2, 1.2);
    }
    for (const v of nearVines) {
      if (v === plan.skip && t < VINE.wait) continue;
      const len = vineCatch(v, x, y, v === plan.skip ? ang : 0);
      if (len) return { vine: v, len, x, y, vx, vy, t };
    }
    if (touched) {
      const cc = Math.floor((x + W / 2) / T);
      touched.push(id(cc, Math.floor((y + 10) / T)), id(cc, Math.floor((y + H - 10) / T)));
    }
  }
  return null;
}

// La bulle de savon, faite debout en (x, y) (comme Player.updateBulle) : elle monte jusqu'à BULLE.lift au-dessus de ses
// pieds, et Malice la pousse vers la colonne tc (vers son milieu, à 6 pixels près). Renvoie les moments où elle peut en
// sortir : { ev : 'arrive' (au-dessus de la colonne visée), 'haut' (encore au-dessus, quand la bulle ne monte plus) ou
// 'fin' (elle éclate toute seule), x, y, vx, t }, et les cases traversées. null : la bulle éclate en route (ronces, eau,
// vapeur).
function bulleSim(x0, y0, tc, touched) {
  let x = x0, y = y0, vx = 0, vy = 0;
  const top = y0 + H - BULLE.lift;
  const tx = tc * T + T / 2;
  const evs = [];
  let arrived = false;
  // (comme dans le jeu : la bulle se forme sans bouger ; à l'image où b.t atteint la durée, elle éclate avant de bouger)
  const n = Math.ceil(BUL.dur / DT - 1e-9);
  for (let i = 1; i < n; i++) {
    const err = tx - (x + W / 2);
    const dir = Math.abs(err) > 6 ? Math.sign(err) : 0;
    vx = approach(vx, dir * BULLE.speed, (dir ? BULLE.acc : BULLE.dec) * DT);
    const k = clamp((y + H - top) / BULLE.ease, 0, 1);
    vy = approach(vy, -BULLE.rise * k, BULLE.climb * DT);
    // de côté : les murs (comme moveBody)
    let ceil = false;
    if (vx !== 0) {
      x += vx * DT;
      const r0 = Math.floor(y / T), r1 = Math.floor((y + H - 0.01) / T);
      const c = vx > 0 ? Math.floor((x + W - 0.01) / T) : Math.floor(x / T);
      let wall = false;
      for (let r = r0; r <= r1 && !wall; r++) wall = solid(c, r);
      if (wall) { x = vx > 0 ? c * T - W : (c + 1) * T; vx = 0; }
    }
    y += vy * DT;
    if (vy < 0) {
      const r = Math.floor(y / T);
      for (let c = Math.floor((x + 0.01) / T); c <= Math.floor((x + W - 0.01) / T); c++) if (solid(c, r)) { y = (r + 1) * T; vy = 0; ceil = true; break; }
    }
    // (jamais plus haut que le haut du niveau, ni hors de ses bords)
    if (y < BULLE.top) { y = BULLE.top; vy = Math.max(0, vy); ceil = true; }
    if (x < 0) { x = 0; vx = 0; }
    if (x + W > cols * T) { x = cols * T - W; vx = 0; }
    // (les ronces, l'eau, la vapeur : Plop ; la lave, non)
    const c0 = Math.floor((x + 3) / T), c1 = Math.floor((x + W - 3) / T);
    for (let r = Math.floor(y / T); r <= Math.floor((y + H - 0.01) / T); r++) {
      for (let c = c0; c <= c1; c++) {
        const ch = at(c, r);
        if ((ch === '^' && y + H > r * T + 16) || (ch === 'v' && y < r * T + 34) || (ch === '_' && y + H > r * T + 14)) return null;
      }
    }
    for (const J of jets) if (J.group.open && x + W > J.x0 + STEAM_EDGE && x < J.x1 - STEAM_EDGE && y + H > J.topY && y < J.pipeY) return null;
    if (touched) {
      const cc = Math.floor((x + W / 2) / T);
      touched.push(id(cc, Math.floor((y + 10) / T)), id(cc, Math.floor((y + H - 10) / T)));
    }
    const t = i * DT;
    if (!arrived && Math.abs(tx - (x + W / 2)) <= 6) { arrived = true; evs.push({ ev: 'arrive', x, y, vx, vy, t }); }
    if (arrived && (ceil || y + H - top < 3)) { evs.push({ ev: 'haut', x, y, vx, vy, t }); break; }
    if (i === n - 1) evs.push({ ev: 'fin', x, y, vx, vy, t });
  }
  return evs;
}
// En sortir : la faire éclater (B), en se laissant tomber ou en se dirigeant ; ou en sauter.
const bullePlans = [];
for (const d of [-1, 1]) {
  for (const tau of [0, 0.15, 0.3, 9]) bullePlans.push({ fromBulle: 'pop', jump: 0, d, tau, rev: false });
  for (const hold of [0.06, 0.16, 9]) for (const tau of [0, 0.2, 0.4, 9]) bullePlans.push({ fromBulle: 'saut', jump: 1, hold, d, tau, rev: false });
}

// Elle se pose en x sur le sol de la rangée r, avec l'élan vx.
function landOn(x, r, vx, t, s) {
  const y = r * T - H;
  if (hurt(x, y)) return null;
  // un champignon : boing ! (partie de la glace, elle garde son élan de glace ; des éboulis, non)
  if (springUnder(x, r)) return { spring: true, x, y, vx, t, air: s.air === 'ice' ? 'ice' : null };
  // sur la glace, avec de l'élan : elle dérape en freinant (la flèche de l'autre côté), jusqu'à s'arrêter (elle
  // accroche mieux en arrivant sur un sol ordinaire), ou jusqu'au bord : elle tombe alors avec ce qui lui reste d'élan
  if (!iceUnder(x, r)) return restCell(x, r, t);
  while (Math.abs(vx) > 40) {
    vx = approach(vx, 0, (iceUnder(x, r) ? ICE.turn : GROUND.acc * 1.6) * DT);
    x += vx * DT;
    const c = vx > 0 ? Math.floor((x + W - 0.01) / T) : Math.floor(x / T);
    if (solid(c, r - 1) || solid(c, r - 2)) { x = vx > 0 ? c * T - W : (c + 1) * T; break; }
    if (hurt(x, y)) return null;
    if (springUnder(x, r)) return { spring: true, x, y, vx, t, air: iceUnder(x, r) ? 'ice' : null };
    if (!floor(Math.floor((x + 0.01) / T), r) && !floor(Math.floor((x + W - 0.01) / T), r)) return { edge: true, x, y, vx, t };
  }
  return restCell(x, r, t);
}

// ---------------------------------------------------------------------
//  Un vol en pissenlit depuis (cx, les pieds en fy) : les cases où l'on peut se poser, et les cases traversées.
//  On balaie vers le bas par tranches de 12 px : l'intervalle des x possibles s'élargit, les murs le rognent.
//  Dans un courant d'air, on remonte jusqu'en haut du courant (et on y a le temps d'aller d'un bord à l'autre).
// ---------------------------------------------------------------------
const STEP = 12;
// (enlève [a, b] d'une liste d'intervalles)
const carve = (ivs, a, b) => {
  const out = [];
  for (const [x0, x1] of ivs) {
    if (x1 < a || x0 > b) { out.push([x0, x1]); continue; }
    if (x0 < a) out.push([x0, a]);
    if (x1 > b) out.push([b, x1]);
  }
  return out;
};
function glide(cx0, fy0) {
  const lands = new Map(), cells = [];
  const DX = (STEP / 80) * 250 * K.glide; // elle descend de 80 px par seconde, et avance de 250
  const starts = [{ iv: [[cx0, cx0]], y: Math.ceil((fy0 - K.lift) / STEP) * STEP }];
  const usedUp = new Set();
  while (starts.length) {
    let { iv, y } = starts.pop();
    for (let n = 0; n < 400 && iv.length && y <= rows * T; n++, y += STEP) {
      const r1 = Math.floor((y - 1) / T), r0 = Math.floor((y - H) / T);
      // les murs et les dangers rognent l'intervalle
      const lo = Math.min(...iv.map((i) => i[0])), hi = Math.max(...iv.map((i) => i[1]));
      for (let c = Math.floor((lo - 14) / T); c <= Math.floor((hi + 14) / T); c++) {
        let block = c < 0 || c >= cols;
        for (let r = r0; r <= r1 && !block; r++) {
          const ch = at(c, r);
          block = solid(c, r) || ((ch === '~' || ch === '_') && y > r * T + 14) || (ch === '^' && y > r * T + 16) || ch === 'v';
        }
        if (block) iv = carve(iv, c * T - 13, (c + 1) * T + 13);
      }
      // se poser
      if (y % T === 0) {
        const r = y / T;
        const next = [];
        for (const [x0, x1] of iv) {
          let cur = [[x0, x1]];
          for (let c = Math.floor((x0 - 13) / T); c <= Math.floor((x1 + 13) / T); c++) {
            if (!floor(c, r)) continue;
            if (stand(c, r - 1)) lands.set(id(c, r - 1), { c, r: r - 1 });
            cur = carve(cur, c * T - 13, (c + 1) * T + 13);
          }
          next.push(...cur);
        }
        iv = next;
      }
      for (const [x0, x1] of iv) for (let c = Math.floor(x0 / T); c <= Math.floor(x1 / T); c++) cells.push(id(c, r1), id(c, Math.floor((y - H + 8) / T)));
      // les courants d'air
      ups.forEach((z, k) => {
        const top = z[2] * T - 12;
        if (usedUp.has(k) || y <= top + 12) return;
        const za = z[0] * T, zb = (z[1] + 1) * T;
        if (!iv.some(([x0, x1]) => x1 >= za && x0 <= zb)) return;
        usedUp.add(k);
        starts.push({ iv: [[za, zb]], y: Math.ceil(top / STEP) * STEP });
      });
      // (l'intervalle s'élargit, et on recolle les morceaux qui se touchent)
      iv = iv.map(([x0, x1]) => [x0 - DX, x1 + DX]).sort((p, q) => p[0] - q[0]);
      const merged = [];
      for (const i of iv) {
        const last = merged[merged.length - 1];
        if (last && i[0] <= last[1]) last[1] = Math.max(last[1], i[1]);
        else merged.push(i);
      }
      iv = merged;
    }
  }
  return { lands: [...lands.values()], cells };
}

// ---------------------------------------------------------------------
//  Les noeuds, et ce qui arrive après un saut. Trois sortes de noeuds, chacun avec son numéro (sa clé) :
//  une case { c, r }, un endroit d'une planche qui bouge { mover }, une colonne d'une pente d'éboulis { slide, c }.
// ---------------------------------------------------------------------
const MBASE = rows * cols;
const SBASE = MBASE + movers.length;
const keyOf = (n) => (n.mover !== undefined ? MBASE + n.mover : n.slide ? SBASE + n.slide.i * cols + n.c : id(n.c, n.r));
const isCell = (k) => k < MBASE;
const isMover = (k) => k >= MBASE && k < SBASE;

// settle : de ce que renvoie sim jusqu'aux noeuds où elle finit par se tenir (après les rebonds, le vol, la liane…).
// Une liste de { node, parts (les cases traversées, un tableau par morceau du trajet), t (le temps passé en l'air),
// et pour le chemin : legs (les sauts l'un après l'autre : un plan de sim, ou { swing, n, len } : pendue à une liane
// tenue à len pixels de son attache, tenir ← ou → pendant n images), glide (là où commence un vol en pissenlit) }.
function settle(res, depth) {
  if (!res) return [];
  if (res.spring) return depth < 3 ? springOut(res, depth).map((o) => Object.assign({}, o, { t: o.t + res.t })) : [];
  if (res.vine) {
    const memo = vineOut(res);
    return memo.lands.map((l) => ({ node: l.node, parts: [memo.touched], t: 0, legs: l.legs, glide: l.glide }));
  }
  if (res.puff) {
    const g = glide(res.x, res.y);
    return g.lands.map((node) => ({ node, parts: [g.cells], t: 0, glide: [res.x, res.y] }));
  }
  if (res.edge) return depth < 3 ? edgeOut(res, depth) : [];
  return [{ node: res, parts: [], t: res.t }];
}
// (on ne garde qu'une arrivée par noeud)
function byNode(list) {
  const seen = new Map();
  for (const o of list) {
    const k = keyOf(o.node);
    if (!seen.has(k)) seen.set(k, Object.assign({}, o, { parts: o.parts.slice() }));
    else seen.get(k).parts.push(...o.parts);
  }
  return [...seen.values()];
}
// Tous les sauts de la liste plans depuis (x, y), jusqu'au bout.
function tryAll(x, y, list, extra, depth) {
  const out = [];
  for (const base of list) {
    const plan = extra ? Object.assign({}, base, extra) : base;
    const touched = [];
    for (const o of settle(sim(x, y, plan, touched), depth)) out.push(Object.assign({}, o, { parts: [touched, ...o.parts], legs: [plan, ...(o.legs || [])] }));
  }
  return out;
}

// Un rebond sur un champignon, arrivée en (x, y) avec l'élan vx : jamais plus haut que le haut du niveau (comme
// Player.springTile). Gardé en mémoire : on retombe souvent au même endroit.
const springPlans = [];
for (const d of [-1, 1]) {
  for (const tau of [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1.0, 9]) springPlans.push({ jump: 0, d, tau, rev: false });
  for (const tau of [0.2, 0.5]) springPlans.push({ jump: 0, d, tau, rev: true });
}
const springMemo = new Map();
function springOut(res, depth) {
  const key = [Math.round(res.x / 4), res.y, Math.round(res.vx / 20), res.air || '', depth].join(',');
  if (springMemo.has(key)) return springMemo.get(key);
  springMemo.set(key, []);
  const top = Math.sqrt(2 * G * Math.max(0, res.y - 10));
  const out = [];
  for (const v of SPRINGS) {
    const extra = { vx0: res.vx, vy0: -Math.min(v, top), air: res.air, after: 'spring', held: v === SPRINGS[1] };
    out.push(...tryAll(res.x, res.y, springPlans, extra, depth + 1));
  }
  const fin = byNode(out);
  springMemo.set(key, fin);
  return fin;
}

// Au bord de la glace, encore en train de déraper : elle tombe (en freinant, ou en se laissant aller), comme d'un
// sol ordinaire.
function edgeOut(res, depth) {
  const d = Math.sign(res.vx) || 1;
  const list = [{ d: -d, tau: 9 }, { d: -d, tau: 0.15 }, { d, tau: 9 }].map((p) => Object.assign({ vx0: res.vx, jump: 0, rev: false, after: 'edge' }, p));
  return byNode(tryAll(res.x, res.y, list, null, depth + 1)).map((o) => Object.assign(o, { t: o.t + res.t }));
}

// Pendue à une liane (comme Player.updateHanging et releaseGrapple) : elle se balance en tenant ← ou →, et à chaque
// instant elle peut se lancer (en sautant, avec ou sans flèche) ou se laisser tomber. Renvoie les noeuds où elle
// peut arriver (et comment), et les cases traversées.
// Gardé en mémoire par liane et par longueur tenue (à 12 px près) : on part toujours de la liane au repos, pendue
// tout droit. D'où qu'elle soit arrivée, elle peut attendre que ça se calme, puis se balancer de plus en plus fort :
// elle passe par tous les élans, des plus petits aux plus grands.
const vineMemo = new Map();
const VINE_GRIP = 12;
function vineOut(res) {
  const v = res.vine, len = clamp(Math.round(res.len / VINE_GRIP) * VINE_GRIP, VINE.min, v.len);
  const key = v.i + ':' + len;
  if (vineMemo.has(key)) return vineMemo.get(key);
  // (une liane qu'on est déjà en train d'essayer, en revenant d'une autre : rien de nouveau)
  vineMemo.set(key, { lands: [], touched: [] });
  const lands = new Map(), touched = [];
  const launch = (x, y, ang, angV, held, n) => {
    const vx = len * angV * Math.cos(ang), vy = -len * angV * Math.sin(ang);
    const launches = [{ vx0: vx, vy0: Math.max(vy, -1150), d: 1, tau: 0, drop: true }]; // ↓ : elle se laisse tomber
    for (const jd of held ? [held, 0] : [-1, 0, 1]) {
      const vx0 = clamp(vx + jd * 90, -520, 520), vy0 = Math.max(-1150, Math.min(vy, 0) * 0.5 - VINE.jump);
      for (const [d, tau] of jd ? [[jd, 9], [jd, 0.25], [jd, 0], [-jd, 9]] : [[1, 0], [1, 9], [-1, 9]]) launches.push({ vx0, vy0, d, tau, jd });
    }
    for (const o of tryAll(x, y, launches, { jump: 0, rev: false, boost: true, skip: v, ang, angV }, 1)) {
      if (!lands.has(keyOf(o.node))) lands.set(keyOf(o.node), { node: o.node, legs: [{ swing: held, n, len }, ...o.legs], glide: o.glide });
      for (const part of o.parts) touched.push(...part);
    }
  };
  const rest = [v.x - W / 2, v.y + len];
  if (boxSolid(...rest) || hurt(...rest)) return vineMemo.get(key);
  // (elle ne lâche pas tout de suite : VINE.hold)
  const first = Math.ceil(VINE.hold / DT);
  launch(...rest, 0, 0, 0, first);
  for (const held of [-1, 1]) {
    let ang = 0, angV = 0, [x, y] = rest;
    // (peaks : jusqu'où elle est montée à chaque balancement ; quand ça ne monte plus, on a tout vu)
    const peaks = [];
    for (let n = 0; n < 1200 && !(peaks.length > 4 && Math.abs(peaks[peaks.length - 1] - peaks[peaks.length - 3]) < 0.005); n++) {
      const before = angV;
      // (les flèches ne poussent que dans le sens où l'on va)
      const push = Math.sign(angV) === held || Math.abs(angV) < 0.6 ? (held * VINE.push) / len : 0;
      angV += (-(G / len) * 0.9 * Math.sin(ang) + push * Math.cos(ang) - angV * VINE.damp) * DT;
      const prev = ang;
      ang = clamp(ang + angV * DT, -VINE.max, VINE.max);
      if (Math.abs(ang) >= VINE.max) angV *= -0.2;
      const nx = v.x + len * Math.sin(ang) - W / 2, ny = v.y + len * Math.cos(ang);
      if (boxSolid(nx, ny)) { ang = prev; angV *= -0.3; } else { x = nx; y = ny; }
      if (before * angV < 0) peaks.push(ang);
      if (hurt(x, y)) break;
      const cc = Math.floor((x + W / 2) / T);
      touched.push(id(cc, Math.floor((y + 10) / T)), id(cc, Math.floor((y + H - 10) / T)));
      // (on essaie de se lancer 20 fois par seconde)
      if (n >= first && n % 6 === 0) launch(x, y, ang, angV, held, n);
    }
  }
  const memo = { lands: [...lands.values()], touched: [...new Set(touched)] };
  vineMemo.set(key, memo);
  return memo;
}

// ---------------------------------------------------------------------
//  Les sauts qu'on essaie
// ---------------------------------------------------------------------
// depuis le sol : à l'arrêt ou en marchant, saut plus ou moins tenu, direction plus ou moins gardée
const plans = [];
for (const d of [-1, 1]) {
  for (const vx0 of [0, d * RUN]) {
    for (const hold of [0.06, 0.16, 0.28, 9]) {
      for (const tau of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.75, 9]) plans.push({ vx0, jump: 1, hold, d, tau, rev: false });
      for (const tau of [0.2, 0.4, 0.6]) plans.push({ vx0, jump: 1, hold, d, tau, rev: true });
    }
  }
}
// en tombant d'un bord
const fallPlans = [];
for (const d of [-1, 1]) {
  for (const vx0 of [d * 40, d * RUN]) {
    for (const tau of [0, 0.15, 0.3, 9]) fallPlans.push({ vx0, jump: 0, d, tau, rev: false });
    fallPlans.push({ vx0, jump: 0, d, tau: 0.05, rev: true });
  }
}
// depuis la glace : on y va un peu plus vite, et on garde son élan en l'air. (Seulement en sautant : au bord de la
// plaque, les pieds accrochent une dernière fois le coin, et l'on tombe comme d'un sol ordinaire.)
const icePlans = plans.map((p) => Object.assign({}, p, { air: 'ice', vx0: p.vx0 * ICE.top }));
// depuis les éboulis (l'élan vient de la pente : vx0 est donné au moment de sauter) : → va plus vite, ← freine
const slidePlans = [];
for (const hold of [0.06, 0.16, 0.28, 9]) {
  slidePlans.push({ jump: 1, hold, d: 1, tau: 0, rev: false });
  for (const d of [-1, 1]) for (const tau of [0.25, 0.5, 9]) slidePlans.push({ jump: 1, hold, d, tau, rev: false });
}
const slideFallPlans = [{ d: 1, tau: 0 }, { d: 1, tau: 9 }, { d: -1, tau: 9 }, { d: -1, tau: 0.3 }].map((p) => Object.assign({ jump: 0, rev: false }, p));
// contre un rocher de la pente : à l'arrêt
const rockPlans = plans.filter((p) => p.vx0 === 0);

// ---------------------------------------------------------------------
//  L'exploration : depuis le départ, tout ce qu'on peut atteindre
// ---------------------------------------------------------------------
const items = new Map(); // case -> lettre
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ('oyb!GZTLKFCSQ'.includes(grid[r][c])) items.set(id(c, r), grid[r][c]);
const got = new Set(); // les objets ramassés
const collect = (cells) => { for (const k of cells) if (items.has(k)) got.add(k); };
// (un même morceau de trajet sert à plusieurs arrivées : on ne le regarde qu'une fois)
const seenParts = new WeakSet();
const collectParts = (parts) => { for (const p of parts) if (!seenParts.has(p)) { seenParts.add(p); collect(p); } };

const edges = new Map(); // noeud -> Set(noeuds)
const how = new Map(); // « a>b » -> comment on y va (pour le chemin)
const reach = new Set();
const todo = [];
function addEdge(a, b, info) {
  const ek = a + '>' + b;
  if (!how.has(ek) || (how.get(ek).kind !== 'walk' && info.kind === 'walk')) how.set(ek, info);
  if (!edges.has(a)) edges.set(a, new Set());
  edges.get(a).add(b);
}
// On arrive (ou pas) : outs vient de tryAll.
function arrive(from, outs, info) {
  for (const o of outs) {
    collectParts(o.parts);
    addEdge(from, keyOf(o.node), Object.assign({ plan: o.legs && o.legs[0], legs: o.legs, glide: o.glide, t: o.t }, info));
    todo.push(o.node);
  }
}
const jumpFrom = (from, x, y, list, extra, kind) => arrive(from, tryAll(x, y, list, extra, 0), { kind, x, y });

// Depuis une case.
function exploreCell(n, k) {
  for (const rr of [n.r, n.r - 1]) collect([id(n.c, rr)]);
  // (la Chambre du Magma : sur un tuyau de vapeur qui monte, on attend qu'il souffle, et sa vapeur nous porte)
  const J = jetOnPipe.get(k);
  if (J && J.group.open) {
    addEdge(k, MBASE + J.mover, { kind: 'ride' });
    todo.push({ mover: J.mover });
  }
  // (le Piano de Basalte : sur le dessus d'une touche tout en bas, au ras de la roche : la touche la soulève)
  const kb = keyTops.get(n.c + ',' + n.r);
  if (kb !== undefined && keyReady(movers[kb])) {
    addEdge(k, MBASE + kb, { kind: 'ride' });
    todo.push({ mover: kb });
  }
  // (une touche qui fait la vague n'y reste qu'un instant : on en saute, ou on en tombe, depuis la touche elle-même,
  // qui bouge : voir exploreMover)
  const onWave = kb !== undefined && movers[kb].carrier.key.wave;
  const y = (n.r + 1) * T - H;
  // un pissenlit planté ici ?
  const here = puffHit(n.c * T + 10, y);
  if (here) arrive(k, settle({ puff: here, x: n.c * T + 24, y: (n.r + 1) * T }, 0), { kind: 'puff' });
  // marcher
  for (const d of [-1, 1]) {
    const free = !solid(n.c + d, n.r) && !solid(n.c + d, n.r - 1);
    if (stand(n.c + d, n.r)) {
      addEdge(k, id(n.c + d, n.r), { kind: 'walk' });
      todo.push({ c: n.c + d, r: n.r });
    } else if (free && at(n.c + d, n.r + 1) === 'M') {
      // on marche sur un champignon : dès qu'on y pose le pied, on rebondit
      const x = d > 0 ? (n.c + 1) * T - W + 2 : n.c * T - 3;
      for (const vx of [d * RUN, d * 60]) arrive(k, settle({ spring: true, x, y, vx, t: 0 }, 0), { kind: 'walkM', x, y, vx });
    } else if (free && !floor(n.c + d, n.r + 1) && !onWave) {
      // on tombe du bord
      const x = d > 0 ? (n.c + 1) * T + 1 : n.c * T - W - 1;
      jumpFrom(k, x, y, fallPlans.filter((p) => p.d === d), null, 'fall');
    }
  }
  // une bulle de savon (badge), vers chaque colonne pas trop loin
  if (BUL && !onWave) {
    const x = n.c * T + 10;
    if (!hurt(x, y) && !boxSolid(x, y)) {
      for (let tc = n.c - BULLE.reach; tc <= n.c + BULLE.reach; tc++) {
        if (tc < 0 || tc >= cols) continue;
        const bt = [];
        const evs = bulleSim(x, y, tc, bt);
        if (!evs) continue;
        for (const e of evs) {
          const leg = { bulle: true, tc, ev: e.ev, dur: BUL.dur };
          const outs = [];
          for (const base of bullePlans) {
            if (e.ev === 'fin' && base.fromBulle === 'saut') continue;
            if (base.fromBulle === 'pop' && e.t < BULLE.calm) continue;
            const plan = Object.assign({}, base, { vx0: e.vx });
            const touched = [];
            for (const o of settle(sim(e.x, e.y, plan, touched), 0)) outs.push(Object.assign({}, o, { parts: [bt, touched, ...o.parts], legs: [leg, plan, ...(o.legs || [])], t: o.t + e.t }));
          }
          arrive(k, outs, { kind: 'bulle', x, y });
        }
      }
    }
  }
  // un bloc lutin posé sur un trou : on l'écrase et on tombe
  if (LUTIN.includes(at(n.c, n.r + 1)) && !floor(n.c, n.r + 2)) {
    jumpFrom(k, n.c * T + 10, (n.r + 2) * T - H + 2, [{ vx0: 0, jump: 0, d: 1, tau: 0, rev: false }], null, 'pound');
  }
  // sauter (de trois endroits de la case ; pas d'un endroit où l'on serait dans un mur, ou avec déjà un pied sur
  // un champignon)
  // (d'un radeau de pierre : il s'est un peu enfoncé, elle saute d'un peu plus bas)
  const sunk = at(n.c, n.r + 1) === '6' ? RAFT_SINK : 0;
  for (const off of onWave ? [] : [-8, 10, 28]) {
    const x = n.c * T + off;
    if (hurt(x, y) || boxSolid(x, y) || springUnder(x, n.r + 1)) continue;
    if (sunk && at(Math.floor((x + W / 2) / T), n.r + 1) !== '6') continue;
    jumpFrom(k, x, y + sunk, iceUnder(x, n.r + 1) ? icePlans : plans, null, 'jump');
  }
}

// Dans un wagonnet (la Mine d'Obsidienne) : on se laisse emporter jusqu'au bout des rails (et de là, il nous ramène à
// sa gare), ou on saute, à sa vitesse (on ne peut pas en descendre autrement).
const cartPlans = plans.filter((p) => p.vx0 === 0);
function exploreCart(m, k) {
  const x = m.x + m.w / 2 - W / 2, y = m.y - H;
  // (là où le wagonnet passe sous un plafond trop bas, il ne nous emporte pas)
  if (hurt(x, y) || boxSolid(x, y)) return;
  collect([id(Math.floor((x + W / 2) / T), Math.floor((y + 10) / T)), id(Math.floor((x + W / 2) / T), Math.floor((y + H - 10) / T))]);
  for (const j of m.next) {
    addEdge(k, MBASE + j, { kind: 'ride' });
    todo.push({ mover: j });
  }
  // (juste avant les traverses jaunes, le saut attend : comme Wagon.jumpCheck ; d'un wagonnet qui roule, il la lance
  // haut, jamais plus haut que le haut du niveau)
  const d = m.carrier.x1 - (m.x + m.w / 2);
  if (m.carrier.gap && m.v >= 200 && d > CART.zone && d - (CART.w / 2 + 4) <= CART.speed * CART.hopT + 12) return;
  const hop = m.v > 200 ? { vy0: -Math.min(CART.hop, Math.sqrt(2 * G * Math.max(0, y))) } : {};
  jumpFrom(k, x, y, cartPlans, Object.assign({ vx0: m.v, air: m.v > 0 ? 'cart' : null, onMover: m, clock: 0 }, hop), 'jump');
}

// Depuis un endroit d'une planche qui bouge : on se laisse emporter, on saute, on tombe du bord.
function exploreMover(m, k) {
  const y = m.y - H;
  const xs = [m.x + 2, m.x + m.w / 2 - W / 2, m.x + m.w - W - 2];
  // (là où la planche passe dans un mur ou sous un plafond, elle ne nous emporte pas)
  if (hurt(xs[1], y) || boxSolid(xs[1], y)) return;
  for (const x of xs) collect([id(Math.floor((x + W / 2) / T), Math.floor((y + 10) / T)), id(Math.floor((x + W / 2) / T), Math.floor((y + H - 10) / T))]);
  for (const j of m.next) {
    addEdge(k, MBASE + j, { kind: 'ride' });
    todo.push({ mover: j });
  }
  // (une touche de basalte tout en bas, au ras de la roche : elle y reste, comme sur le sol)
  if (m.kind === 'key' && m.low) {
    const K = m.carrier.key;
    addEdge(k, id(K.c0, K.r1), { kind: 'ride' });
    todo.push({ c: K.c0, r: K.r1 });
  }
  // (à chaque moment où la planche passe ici : une plateforme, à l'aller et au retour)
  for (const clock of m.clocks) {
    const extra = { onMover: m, clock };
    for (const x of xs) if (!boxSolid(x, y)) jumpFrom(k, x, y, plans, extra, 'jump');
    for (const d of [-1, 1]) jumpFrom(k, d > 0 ? m.x + m.w + 1 : m.x - W - 1, y, fallPlans.filter((p) => p.d === d), extra, 'fall');
  }
}

// Depuis une colonne d'une pente d'éboulis : on glisse vers la colonne d'après, ou bien on saute (plus ou moins
// vite), on s'arrête contre un rocher (et on saute de là), on tombe dans un trou ou au bout de la pente.
function exploreSlide(n, k) {
  const L = n.slide;
  const air = { air: 'slide', k: L.k };
  const feet = (x) => lineY(L, x + W / 2);
  const onLine = (x) => !!screeAt(x + W / 2, feet(x), L);
  const xc = n.c * T + T / 2 - W / 2;
  if (!onLine(xc) || hurt(xc, feet(xc) - H)) return;
  collect([id(n.c, Math.floor((feet(xc) - H + 10) / T)), id(n.c, Math.floor((feet(xc) - 10) / T))]);
  const speeds = [-1, 0, 1].map((dir) => slideSpeed(L.k, dir));
  // sauter en glissant
  for (const off of [-16, 0, 16]) {
    const x = xc + off;
    if (!onLine(x)) continue;
    for (const vx0 of speeds) jumpFrom(k, x, feet(x) - H, slidePlans, Object.assign({ vx0 }, air), 'slideJump');
  }
  // la suite de la pente : un rocher ? (la terre juste sous les pieds n'est pas un mur)
  const nx = xc + T, ny = feet(nx) - H;
  const wallCol = Math.floor((nx + W - 0.01) / T);
  let rock = false;
  for (let r = Math.floor(ny / T); r <= Math.floor((ny + H - 0.01) / T) && !rock; r++) {
    rock = solid(wallCol, r) && !(scree.fill[id(wallCol, r)] && r * T > ny + H - SLIDE.stick);
  }
  if (rock) {
    const x = wallCol * T - W;
    if (onLine(x)) jumpFrom(k, x, feet(x) - H, rockPlans, air, 'jump');
  } else if (onLine(nx)) {
    const next = { slide: L, c: n.c + 1 };
    addEdge(k, keyOf(next), { kind: 'slide' });
    todo.push(next);
  } else {
    // un trou, ou le bas de la pente : elle continue sur son élan
    const x = (n.c + 1) * T - W / 2 + 1;
    for (const vx0 of speeds) jumpFrom(k, x, feet(x) - H, slideFallPlans, Object.assign({ vx0 }, air), 'slideEnd');
  }
}

const start = (() => {
  const from = pair('from');
  if (from) return { c: from[0], r: from[1] };
  for (let r = 0; r < rows; r++) {
    const c = grid[r].indexOf('P');
    if (c < 0) continue;
    let sr = r;
    while (!floor(c, sr + 1) && sr < rows) sr++;
    return { c, r: sr };
  }
  return null;
})();
if (!start) { console.log('pas de départ P'); process.exit(1); }
// (le Piano de Basalte : une touche qui dort et qu'une note atteinte réveille, ou une porte qui s'ouvre, change ce
// qu'on peut atteindre : on explore de nouveau, depuis les endroits déjà atteints tout autour)
const nodeOf = (k) => (isCell(k) ? { c: colOf0(k), r: Math.floor(k / cols) } : isMover(k) ? { mover: k - MBASE } : { slide: scree.all[Math.floor((k - SBASE) / cols)], c: (k - SBASE) % cols });
const colOf0 = (k) => k % cols;
const nodeX = (k) => (isCell(k) ? colOf0(k) * T : isMover(k) ? movers[k - MBASE].x : ((k - SBASE) % cols) * T);
const explore = (n, k) => {
  if (n.mover !== undefined) (movers[n.mover].kind === 'cart' ? exploreCart : exploreMover)(movers[n.mover], k);
  else if (n.slide) exploreSlide(n, k);
  else exploreCell(n, k);
};
let again = [];
todo.push(start);
for (let pass = 0; pass < 40; pass++) {
  for (const k of again) explore(nodeOf(k), k);
  while (todo.length) {
    const n = todo.pop();
    const k = keyOf(n);
    if (reach.has(k)) continue;
    reach.add(k);
    explore(n, k);
  }
  if (process.env.PASSES) console.log('passage', pass, reach.size, again.length);
  // (ce qui vient de s'ouvrir : [x0, x1])
  const opened = [];
  for (const K of keyRuns) {
    if (K.sleeper && !unlocked.has(K) && wakes(K)) {
      unlocked.add(K);
      opened.push([K.c0 * T, (K.c1 + 1) * T]);
    }
  }
  // (une vanne atteinte, quand on se tient dessus : les tuyaux qu'elle ouvre soufflent)
  for (const g of steamGroups) {
    // (celle qui ferme les tuyaux du plafond qui ne s'arrêtent jamais : ils se taisent)
    if (g.vanne === 'ferme' && g.toujours && !g.closed && g.valves.some(([c, r]) => reach.has(id(c, r - 1)))) {
      g.closed = true;
      opened.push([g.c0 * T, (g.c1 + 1) * T]);
      springMemo.clear();
      vineMemo.clear();
      continue;
    }
    if (g.open || !g.valves.some(([c, r]) => reach.has(id(c, r - 1)))) continue;
    g.open = true;
    opened.push([g.c0 * T, (g.c1 + 1) * T]);
    springMemo.clear();
    vineMemo.clear();
  }
  // (un bassin dont toutes les vannes sont atteintes : la lave s'en va)
  for (const d of drains) {
    if (d.empty || !d.vannes.every(([c, r]) => reach.has(id(c, r - 1)))) continue;
    d.empty = true;
    const [c0, r0, c1, r1] = d.bassin;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (grid[r][c] === '~') grid[r][c] = '.';
    opened.push([c0 * T, (c1 + 1) * T]);
    springMemo.clear();
    vineMemo.clear();
  }
  for (const pn of pianos) {
    if (!pn.air || pn.open || !pn.air.every((nt) => pn.keys.some((K) => K.note === nt && keyReached(K)))) continue;
    pn.open = true;
    for (let r = 0; r < rows; r++) {
      for (let c = pn.c0; c <= pn.c1; c++) {
        if (grid[r][c] !== '/') continue;
        grid[r][c] = '.';
        opened.push([c * T, (c + 1) * T]);
      }
    }
    springMemo.clear();
    vineMemo.clear();
  }
  if (!opened.length) break;
  again = [...reach].filter((k) => opened.some(([x0, x1]) => nodeX(k) > x0 - 17 * T && nodeX(k) < x1 + 17 * T));
}

// ---------------------------------------------------------------------
//  L'arrivée, et d'où l'on peut encore la rejoindre
// ---------------------------------------------------------------------
let goal = null;
const asked = pair('goal');
if (asked) goal = { c: asked[0], r: asked[1] };
// (N : le bébé oiseau sur son rocher, au bout du 5-1 : l'arrivée apparaît là, une fois qu'il est emporté)
for (let r = 0; r < rows && !goal; r++) for (let c = 0; c < cols && !goal; c++) if ('GZ&N'.includes(grid[r][c])) goal = { c, r };
// (devant un boss : deux cases avant lui)
if (lv.boss && !asked) for (let r = 0; r < rows; r++) { const c = grid[r].indexOf('&'); if (c >= 0) goal = { c: c - 2, r }; }
if (!goal) {
  for (let c = cols - 1; c >= 0 && !goal; c--) for (let r = 0; r < rows && !goal; r++) if (stand(c, r) && !(lv.terrier && r >= lv.terrier - 1)) goal = { c, r };
  console.log('(pas d\'arrivée : on vise le bout, ' + goal.c + ',' + goal.r + ')');
}
let goalR = goal.r;
while (!floor(goal.c, goalR + 1) && goalR < rows) goalR++;
const goalKey = id(goal.c, goalR);

const back = new Map();
for (const [a, set] of edges) for (const b of set) { if (!back.has(b)) back.set(b, []); back.get(b).push(a); }
const canWin = new Set();
const stack = [goalKey];
while (stack.length) {
  const k = stack.pop();
  if (canWin.has(k)) continue;
  canWin.add(k);
  for (const a of back.get(k) || []) stack.push(a);
}
const cells = [...reach].filter(isCell);
const stuck = cells.filter((k) => !canWin.has(k));
const colOf = (k) => k % cols, rowOf = (k) => Math.floor(k / cols);
const cr = (k) => `${colOf(k)},${rowOf(k)}`;

// ---------------------------------------------------------------------
//  Le compte rendu
// ---------------------------------------------------------------------
const far = lv.grimpe ? 'plus haut : rangée ' + Math.min(...cells.map(rowOf)) : 'plus loin : colonne ' + Math.max(...cells.map(colOf));
console.log(`${lv.name} [${mode}${others ? ', autres' : ''}${BUL ? ', bulle ' + BUL.dur + ' s' : ''}] ${cols}x${rows} : arrivée ${reach.has(goalKey) ? 'ATTEINTE' : `PAS ATTEINTE (${far})`}`);
errs.forEach((e) => console.log('ERREUR', e));
const miss = [...items].filter(([k, ch]) => !got.has(k) && !LUTIN.includes(ch));
console.log('objets pas attrapés :', miss.map(([k, ch]) => ch + '@' + cr(k)).join(' ') || 'aucun');
// (le Piano de Basalte : chaque porte qui chante doit s'ouvrir, toutes les notes de son air atteintes ; outils/rejoue.js
// joue ensuite l'air dans le vrai jeu)
for (const pn of pianos) {
  if (pn.door) console.log(`porte qui chante (colonnes ${pn.c0}..${pn.c1}) : ${pn.open ? 'OUVERTE' : 'FERMÉE (des notes de son air ne sont pas atteintes)'}`);
}
for (const d of drains) {
  console.log(`bassin qui se vide (colonnes ${d.bassin[0]}..${d.bassin[2]}) : ${d.empty ? 'VIDÉ' : 'PLEIN (des vannes ne sont pas atteintes)'}`);
}
if (stuck.length) {
  const byRow = {};
  stuck.sort((a, b) => a - b).forEach((k) => { (byRow[rowOf(k)] = byRow[rowOf(k)] || []).push(colOf(k)); });
  console.log('CULS-DE-SAC (on ne peut plus rejoindre l\'arrivée) :', Object.entries(byRow).map(([r, cs]) => `rangée ${r}: ${cs[0]}..${cs[cs.length - 1]} (${cs.length})`).join(' ; '));
}

// ce qui doit être posé par terre
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const ch = grid[r][c];
    if ('EOmlT!GPDRhs'.includes(ch) && !floor(c, r + 1) && !(ch === 'l' && lv.terrier)) console.log(`pas posé par terre : ${ch}@${c},${r}`);
    if (LUTIN.includes(ch) && !floor(c, r + 1) && !stand(c, r + 3) && !stand(c, r + 2) && !stand(c, r - 1)) console.log(`bloc lutin hors d'atteinte ? ${ch}@${c},${r}`);
  }
}
// les pissenlits plantés : en marchant dedans (sans sauter), le petit élan de la prise doit emporter Malice au-delà du
// bord. Sinon elle retombe sur la branche, le pissenlit éclate, et l'on ne peut s'en servir qu'en sautant dedans.
// (Dans un courant d'air, pas de souci : il la soulève de là où elle est.)
{
  // le petit élan : 300 vers le haut, puis elle redescend à 80 (puffLift et puffFall, voir Player.grabPuff et floatPuff)
  let hop = 0;
  for (let vy = -300, y = 0; y < 0 || !hop; hop += DT) {
    vy = Math.min(vy + G * DT, MAXF);
    if (vy > 80) vy = Math.max(80, vy - 2800 * DT);
    y += vy * DT;
  }
  const far = 250 * K.glide * hop;
  // (x : le bord gauche de Malice quand elle retombe à la hauteur de la branche)
  const lands = (x, r) => floor(Math.floor(x / T), r + 1) || floor(Math.floor((x + W - 1) / T), r + 1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== '*' || !floor(c, r + 1)) continue;
      if (ups.some((z) => c >= z[0] && c <= z[1] && z[2] <= r)) continue;
      const cx = c * T + T / 2;
      const right = !solid(c + 1, r) && !lands(cx - 20 - W + far, r);
      const left = !solid(c - 1, r) && !lands(cx + 20 - far, r);
      if (!right && !left) console.log(`pissenlit trop loin du bord : *@${c},${r} (en marchant dedans, on retombe par terre et il éclate : le planter sur la dernière case)`);
    }
  }
}
const flowers = lv.map.join('').split('T').length - 1;
if (flowers !== lv.talk.length) console.log(`FLEURS : ${flowers} T pour ${lv.talk.length} phrases`);

// ce que ce niveau contient et que l'outil ne sait pas jouer : le verdict n'en tient pas compte
const all = lv.map.join('');
const letters = (set) => [...set].filter((ch) => all.includes(ch)).join(' ');
const unknown = [];
if (letters('EORDWVYUmhsfa01234;')) unknown.push(`les ennemis (${letters('EORDWVYUmhsfa01234;')})`);
if (all.includes('A')) unknown.push('les stalactites (A)');
if (lv.boss) unknown.push('le boss');
if (lv.storms && lv.storms.length) unknown.push('les éclairs');
if (lv.winds && lv.winds.length) unknown.push('le vent');
if (lv.crue) unknown.push('l\'eau qui monte');
if (lv.volcan) unknown.push('les pierres de lave');
if (all.includes('z')) unknown.push('les paratonnerres qui grésillent (z)');
if (all.includes('c')) unknown.push('les nénuphars qui coulent (c)');
if (downJets.some((J) => !J.group.toujours)) unknown.push('les tuyaux du plafond qui soufflent à leur rythme ($ : comptés comme éteints)');
const theme = lv.theme || (WORLDS[lv.world - 1] || {}).theme;
if (all.includes('~') && (theme === 'candy' || theme === 'marsh')) unknown.push(`${theme === 'marsh' ? 'la boue' : 'le chocolat'} où l'on s'enfonce (~ : compté comme de la lave)`);
if (all.includes('@') && !others) unknown.push('la moustache-grappin (@)');
if (all.includes('%')) unknown.push('les bouchons en chocolat (%)');
if (scree && scree.all.some((L) => L.k <= 0)) unknown.push('une glissade qui ne descend pas vers la droite');
if (unknown.length) console.log('non modélisé dans ce niveau :', unknown.join(', '));

// un bout de carte : une virgule là où elle peut se tenir, un x pour un cul-de-sac
if (show1 > show0) {
  const mark = (c, r) => { const k = id(c, r); return grid[r][c] !== '.' ? grid[r][c] : !reach.has(k) ? '.' : canWin.has(k) ? ',' : 'x'; };
  // (dans un niveau où l'on grimpe : des rangées, sur toute la largeur ; sinon des colonnes, sur toute la hauteur)
  const [r0, r1, c0, c1] = lv.grimpe ? [show0, Math.min(show1, rows - 1), 0, cols] : [0, rows - 1, show0, Math.min(show1, cols)];
  let ruler = '';
  for (let c = c0; c < c1; c++) ruler += c % 10 === 0 ? String((c / 10) % 10 | 0) : ' ';
  const numbered = rows > 30;
  console.log((numbered ? '    ' : '') + ruler);
  for (let r = r0; r <= r1; r++) {
    let line = '';
    for (let c = c0; c < c1; c++) line += mark(c, r);
    // (dans un niveau très haut, on saute les rangées de ciel)
    if (numbered && !lv.grimpe && !/[^.]/.test(line)) continue;
    console.log((numbered ? String(r).padStart(3) + ' ' : '') + line);
  }
}

// le chemin jusqu'à l'arrivée, pour le rejouer dans le vrai jeu (path=fichier) : le plus court, en nombre d'étapes
const pathFile = option('path');
if (pathFile && reach.has(goalKey)) {
  // (la Chambre du Magma : une vanne qui ferme des tuyaux du plafond qui ne s'arrêtent jamais, on passe d'abord par
  // elle : le chemin va jusqu'à la vanne, puis de la vanne jusqu'à l'arrivée)
  const stops = [keyOf(start)];
  for (const g of steamGroups.filter((q) => q.closed).sort((a, b) => a.c0 - b.c0)) {
    const v = g.valves.map(([c, r]) => id(c, r - 1)).find((k) => reach.has(k));
    if (v !== undefined) stops.push(v);
  }
  // (et les vannes d'un bassin qui se vide, une à une, dans l'ordre)
  for (const d of drains.filter((q) => q.empty)) for (const [c, r] of d.vannes) stops.push(id(c, r - 1));
  stops.push(goalKey);
  // (les étapes du chemin : [d'où, où], morceau par morceau)
  const hops = [];
  for (let s = 1; s < stops.length; s++) {
    const prev = new Map([[stops[s - 1], null]]);
    const queue = [stops[s - 1]];
    for (let i = 0; i < queue.length && queue[i] !== stops[s]; i++) {
      for (const b of edges.get(queue[i]) || []) if (!prev.has(b)) { prev.set(b, queue[i]); queue.push(b); }
    }
    const part = [];
    for (let k = stops[s]; prev.get(k) != null; k = prev.get(k)) part.push([prev.get(k), k]);
    hops.push(...part.reverse());
  }
  // (une case : [colonne, rangée] ; une planche qui bouge ou des éboulis : de quoi les retrouver)
  const name = (k) => {
    if (isCell(k)) return [colOf(k), rowOf(k)];
    if (isMover(k)) {
      const m = movers[k - MBASE];
      // (une touche de basalte : son piano, et les moments où elle passe là)
      if (m.kind === 'key') return { mover: m.kind, src: m.src, j: m.j, x: m.x, y: m.y, piano: m.carrier.key.piano.g, wave: m.carrier.key.wave, clocks: m.clocks, w: m.w };
      return { mover: m.kind, src: m.src, j: m.j, x: m.x, y: m.y };
    }
    return { slide: Math.floor((k - SBASE) / cols), c: (k - SBASE) % cols };
  };
  const out = [];
  for (const [f, k] of hops) {
    const info = Object.assign({}, how.get(f + '>' + k), { from: name(f), to: name(k) });
    // (dans le fichier, pas besoin de la planche ou de la liane entières)
    const light = (plan) => plan && Object.assign({}, plan, { onMover: undefined, skip: undefined });
    info.plan = light(info.plan);
    info.legs = info.legs && info.legs.map(light);
    out.push(info);
  }
  fs.writeFileSync(pathFile, JSON.stringify(out));
  const count = {};
  out.forEach((e) => { count[e.kind] = (count[e.kind] || 0) + 1; });
  console.log('chemin :', out.length, 'étapes', JSON.stringify(count));
}
