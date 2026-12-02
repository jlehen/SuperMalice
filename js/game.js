'use strict';

// forever : les ennemis collés par le caramel ou essoufflés par les chips le restent pour toujours.
// starTime : combien de secondes dure l'étoile.
// starLava : avec l'étoile, la lave ne brûle pas : Malice rebondit dessus.
// batSpeed, birdSpeed, gummySpeed : vitesse des chauves-souris, oiseaux grincheux et oursons en gélatine.
// eyeFlee : vitesse des gros yeux bonbons qui s'enfuient. windK : force du vent. darkR : lumière autour de Malice dans la grotte
// (la nuit, elle est un peu plus petite).
// snailSpeed : vitesse des escargots. padShake : combien de temps un nénuphar tremble avant de couler.
// moleDig : vitesse d'une taupe qui file sous terre ; moleWarn : combien de temps la terre tremble avant
// qu'elle jaillisse ; moleOut : combien de temps elle reste dehors avant de replonger.
// hogSpeed : vitesse des hérissons ; hogNear : à combien de cases de Malice ils se mettent en boule ;
// hogCurl : combien de temps ils restent en boule ; hogOpen : combien de temps ils restent déroulés à renifler
// (on peut leur sauter dessus) avant de pouvoir se remettre en boule.
// boarSee : à combien de cases un sanglier voit Malice ; boarWarn : combien de temps il gratte le sol avant de
// foncer (on peut lui sauter dessus) ; boarRush : sa vitesse quand il fonce ; boarDizzy : combien de temps il
// reste étourdi après s'être cogné (on peut lui sauter dessus) ; boarWalk : sa vitesse quand il se promène.
// frogSee : à combien de cases une grenouille sauteuse saute sur Malice ; frogWarn : combien de temps elle se ramasse
// avant (son ombre est déjà là où elle va retomber) ; frogAir : combien de temps elle reste en l'air pendant ce grand
// saut (plus long : on a plus de temps pour s'écarter de l'ombre) ; frogRest : combien de temps elle reste assise
// entre deux sauts [au moins, au plus] (on peut lui sauter dessus).
// millTurn : le temps que mettent les ailes d'un moulin à vent à faire un tour (secondes).
// floodSpeed : la vitesse de l'eau qui monte, dans la Crue (pixels par seconde ; plus lente tout près de Malice, plus
// rapide quand elle est loin en dessous, voir Flood) ; floodWarn : combien de temps la rivière bouillonne avant de
// monter ; floodBack : après un plouf, l'eau redescend au moins à tant de cases sous l'endroit où Malice ressort ;
// floodPause : et elle attend ce temps-là avant de remonter (secondes).
// cloudSpeed : la vitesse d'un petit nuage grognon qui suit Malice ; cloudWarn : combien de temps il se fâche (il devient
// tout noir) avant de pleuvoir (on peut sauter dedans, ou s'écarter) ; cloudRest : combien de temps il reste vide après
// avoir plu [au moins, au plus]. soakTime : combien de temps Malice reste trempée (elle avance moins vite ; depuis la
// pluie, le temps qu'elle s'ébroue compris : OUCH.shake dure 1,6 s) ;
// soakSlow : sa vitesse quand elle est trempée (une part de sa vitesse).
// rodRest : combien de temps un paratonnerre reste tranquille (le Phare sur la Falaise) ; rodWarn : combien de temps ça
// s'annonce avant qu'il grésille (le petit nuage, les étincelles, le bourdonnement : on a le temps d'en descendre) ;
// rodZap : combien de temps il grésille (secondes). Toujours au même rythme : on peut le guetter.
// vineReach : à combien de pixels du milieu de Malice on attrape une liane (le Vieux Chêne).
// bulleTime : combien de temps dure la Bulle de Savon (secondes) ; bulleWarn : combien de temps elle tremble avant
// d'éclater ; bulleLava : pendant combien de temps, après une bulle éclatée, la lave fait rebondir Malice (et ce rebond
// retrempe son bâton à bulles : elle peut en refaire une tout de suite) ; 0 : jamais.
// bossK : la vitesse des boss (et de leurs attaques) ; plus petit, ils sont plus lents et attendent plus longtemps.
// acornHits : combien de gros glands il faut renvoyer sur le nez de Pépé Chêne pour le battre (la dernière manche).
// Bourrasque (le boss de la Vallée des Orages) : gustHops : combien de fois il faut lui sauter sur la tête (la première
// manche, depuis sa toupie) ; gustTickles : combien de chatouilles avec la plume pour que sa toupie éclate de rire (la
// deuxième) ; gustBells : combien de temps une cloche sonne (la dernière : l'arc-en-ciel n'apparaît que si les trois
// sonnent en même temps ; Infinity : elle sonne jusqu'au bout).
// La Grande Glissade : rockSee, rockWarn, rockSpeed, rockDizzy (les hérissons de roche, voir RockHog : en Bébé, ils se
// réveillent plus tôt, mais ne tremblent pas plus longtemps, sinon ils se mettraient à rouler juste sous Malice qui
// saute par-dessus).
// Le Glacier Fumant : penSee (à combien de cases un pingouin grincheux voit Malice devant lui), penWarn (combien de
// temps il se prépare avant de plonger sur le ventre : c'est l'annonce), penSpeed (sa vitesse quand il glisse), penRest
// (combien de temps il souffle après s'être relevé). En Bébé, il voit Malice de plus loin, et ne se prépare pas beaucoup
// plus longtemps : quand elle marche vers lui, il plonge alors qu'elle est encore loin (sinon, en se préparant plus
// longtemps, il plongerait juste devant elle, et ce serait plus dur), et il glisse moins vite. icicleWarn : combien de temps une stalactite de glace tremble
// avant de tomber (plus longtemps, elle se met à trembler de plus loin d'autant : voir ICICLE dans entities.js).
// Le Bord du Cratère : lavaEvery : tous les combien de temps le volcan gronde et crache des pierres de lave [au moins, au
// plus] (secondes, voir World.updateVolcano) ; lavaStones : combien de pierres à chaque fois ; lavaWarn : combien de
// temps l'ombre d'une pierre grandit par terre avant qu'elle y tombe (c'est l'annonce : plus longue, on a plus de temps
// pour s'écarter ; les pierres visent toujours autour de l'endroit où est Malice quand le volcan gronde).
// La Mine d'Obsidienne : fishRest : combien de temps un poisson de lave reste sous la lave entre deux sauts [au moins, au
// plus] ; fishWarn : combien de temps ses bulles montent avant qu'il saute (c'est l'annonce). Toujours au même rythme,
// quoi que fasse Malice : plus long en Bébé, on a seulement plus de temps pour passer. golemHear : à combien de cases un
// golem d'obsidienne entend Malice qui court (plus près en Bébé) ; golemLoud : à partir de quelle vitesse il l'entend
// (en Bébé, il a le sommeil lourd : la course ne le réveille pas, seulement une roulade, un wagonnet, un grand saut) ; golemWarn : le temps qu'il met à se lever (il ne fait
// pas encore mal : on a le temps de s'éloigner) ; golemSpeed : sa vitesse ; golemNap : au bout de combien de temps il se
// rendort. minerSee, minerWarn, minerRush : à combien de cases une taupe mineuse voit Malice devant elle, combien de
// temps sa lampe clignote avant qu'elle fonce, et sa vitesse : comme le pingouin grincheux, en Bébé elle voit Malice de
// plus loin et ne clignote pas beaucoup plus longtemps (quand Malice marche vers elle, elle fonce alors qu'elle est
// encore loin), et elle fonce moins vite. raftSink : la vitesse où un radeau de pierre s'enfonce dans la lave, quand
// Malice est dessus (pixels par seconde : en Bébé, elle peut y rester 4 secondes ; en Difficile, 2). cartToss : au bout
// des rails qui donnent sur le vide, le butoir lance Malice par-dessus, comme si elle avait sauté (seulement en Bébé ;
// ailleurs, il faut sauter soi-même, sur les traverses jaunes ; sinon, le wagonnet s'arrête et revient à sa gare).
// cartEarly : un saut appuyé jusqu'à cartEarly secondes avant les traverses jaunes est gardé pour elles (plus tôt, elle
// se tient : « Pas encore ! » ; en Bébé, toujours gardé) ; cartLate : juste après le butoir, un saut part encore avec
// l'élan du wagonnet (voir CART).
// Le Piano de Basalte : emberSee : à combien de cases une braise qui sautille voit Malice devant elle, sur son sol (elle
// fait alors son grand saut sur elle) ; emberWarn : combien de temps elle se ramasse en grésillant avant (c'est
// l'annonce) ; emberCool : combien de temps elle reste refroidie (toute grise : elle ne brûle pas, et on lui saute
// dessus) après son grand saut (un peu moins après ses petits bonds) ; emberHops : combien de petits bonds elle fait
// avant de souffler (refroidie) ; emberStomp : on peut lui sauter dessus même toute chaude (sauf pendant son grand
// saut : en Bébé). keyUp : combien de temps une touche de basalte qu'une note a fait monter (« monte »,
// « écho ») attend tout en haut, après que Malice en est descendue, avant de redescendre ; keyWait : le « Ding ! »
// avant qu'elle monte (on a le temps de sauter dessus) ; keyTempo : les touches qui font la vague vont plus ou moins
// lentement (le même chemin, mais un aller-retour dure keyTempo fois plus longtemps : plus lent, on a plus de temps pour
// sauter) ; chordT : combien de temps une touche d'un accord reste allumée après qu'on l'a jouée (les trois allumées
// ensemble : l'accord sonne).
// La Chambre du Magma : steamTempo : les tuyaux de vapeur du professeur vont plus ou moins lentement (tout leur rythme
// dure steamTempo fois plus longtemps : ils soufflent plus longtemps, s'arrêtent plus longtemps, et l'annonce dure plus
// longtemps : plus lent, c'est toujours plus facile) ; steamSafe : la lave sous un tuyau du plafond ne brûle pas, Malice
// rebondit dessus (comme avec l'étoile) : une enfant qui saute pendant qu'il souffle n'y laisse pas une vie.
// Maman Aigle (le boss des Pentes du Volcan, voir js/boss/aigle.js) : aigleEggs : combien d'œufs roulent hors du nid
// (la première manche ; au plus 3, le nid n'en a que trois) ; aigleHops : combien de fois il faut lui sauter sur le dos
// (la deuxième) ; aigleTwigs : combien de brindilles le vent emporte du nid (la troisième) ; aigleBits : en combien de
// morceaux le dessin du bébé oiseau s'envole (la dernière : 2, 3, 4 ou 6). Bébé en a toujours le moins.
// Ses renforts, tous annoncés (un cri, une ombre avec un « ! », des flèches par terre, un conseil) : aigleEggDive : elle
// pique dès qu'on ramasse un de ses œufs ; aigleDouble : en touchant le sol, elle repique aussitôt (manches 1, 4 et 5 :
// une nouvelle ombre, là où est Malice, annoncée un peu moins longtemps) ; aigleReturn : son rase-mottes fait
// l'aller-retour (manches 3 et 5) ; aigleDrop : un coup fait lâcher ce qu'on porte (la botte de brindilles s'éparpille,
// le dernier morceau du dessin ramassé s'envole, l'œuf roule plus loin). aigleTire : combien de temps elle reste
// essoufflée par terre (la deuxième manche ; divisé par bossK) ; aigleLand : à combien de cases de Malice elle se pose,
// au moins ; aigleRest : sa seule attaque entre deux pauses ('dive' : un piqué ; 'swoop' : un rase-mottes) ; aigleGap :
// le temps entre deux attaques (divisé par bossK). Avec aigleReturn, la 3e manche a aussi un piqué après le rase-mottes.
// Le Professeur Fumerolle (le boss du Cœur du Volcan, voir js/boss/fumerolle.js) : fumeCaramel : combien de caramels il
// faut lui lancer dans le tuyau (la première manche) ; fumeAir : l'air à jouer sur les touches de l'île (la deuxième :
// « Au clair de la lune », plus ou moins long) ; fumeRobots : combien de robots à pistons ; fumeRobotSpeed : leur vitesse
// (pixels par seconde) ; fumeDance : combien de temps ils dansent à chaque note juste (ils ne font pas mal en dansant) ;
// fumeDanceAll : toutes les notes les font danser, même fausses ou rejouées sur place (une aide ; mais un robot qui vient
// de danser pour une note qui n'est pas la bonne ne redanse pour une autre qu'après fumeDanceCool secondes de marche :
// sauter sur place ne protège pas de tout) ; sans, seules les notes justes de l'air les font danser ;
// fumeCrans : combien de fois il faut tirer la poignée de la cage pour qu'elle se pose sur l'île (la dernière) ;
// fumeRelache : après chaque cran (sauf le dernier), il tire sa chaîne : la poignée remonte hors d'atteinte pendant
// fumeRelache secondes, et sa chaudière crache aussitôt une volée de suie (0 : jamais) ;
// fumeLook : combien de temps il reste en bas à regarder Malice (en Bébé, jusqu'à ce qu'il ait du caramel dans le
// tuyau) ; fumeGap : le temps entre deux attaques (divisé par bossK) ; fumeLavaSafe : pendant le combat, la lave de
// l'arène fait rebondir Malice (comme avec l'étoile). Bébé en a toujours le moins, et le plus de temps.
// Ses renforts, tous annoncés : fumeAlarm : il souffle sa douche dès qu'on ramasse son caramel ; fumeDouble : sa douche
// recommence aussitôt, là où est Malice ; fumeSuie2 : sa chaudière crache deux boules de suie à la fois (la dernière
// manche) ; fumeDrop : un coup fait s'envoler les dernières notes jouées (la deuxième) ou remonter la cage d'un cran (la
// dernière).
const DIFFS = {
  bebe: {
    name: 'Bébé', lives: Infinity, eyeChase: 90, cubeFuse: 2.5, shootMin: 3.6, shootMax: 5,
    dotSpeed: 130, eclairMin: 2.4, eclairMax: 3.5, gameOver: null, forever: true, starTime: 30,
    starLava: true, batSpeed: 130, birdSpeed: 80, gummySpeed: 90, eyeFlee: 140, windK: 0.55, darkR: 280,
    snailSpeed: 18, padShake: 1.5, moleDig: 90, moleWarn: 0.9, moleOut: 2.6, bossK: 0.7, acornHits: 2,
    hogSpeed: 26, hogNear: 2.2, hogCurl: 1.3, hogOpen: 2.6,
    boarSee: 4.5, boarWarn: 1.7, boarRush: 230, boarDizzy: 3.4, boarWalk: 30,
    frogSee: 4, frogWarn: 1.3, frogAir: 1.6, frogRest: [2.6, 3.4], millTurn: 10,
    floodSpeed: 12, floodWarn: 2.5, floodBack: 4.5, floodPause: 3,
    cloudSpeed: 60, cloudWarn: 1.4, cloudRest: [3.5, 4.5], soakTime: 2.6, soakSlow: 0.75,
    rodRest: 5, rodWarn: 3, rodZap: 1,
    rockSee: 10, rockWarn: 0.55, rockSpeed: 140, rockDizzy: 4,
    penSee: 10.5, penWarn: 0.7, penSpeed: 260, penRest: 2.6, icicleWarn: 0.65,
    lavaEvery: [7.5, 9.5], lavaStones: 1, lavaWarn: 1.7,
    fishRest: [3.4, 4.4], fishWarn: 1.3, golemHear: 2.5, golemLoud: 490, golemWarn: 1.3, golemSpeed: 55, golemNap: 2.5,
    minerSee: 9, minerWarn: 0.7, minerRush: 170, raftSink: 4, cartToss: true, cartEarly: Infinity, cartLate: 0.3,
    emberSee: 3, emberWarn: 1.2, emberCool: 2.8, emberHops: 2, emberStomp: true, keyUp: 9, keyWait: 1, keyTempo: 1.35, steamTempo: 1.3, steamSafe: true, chordT: 6,
    vineReach: 46, bulleTime: 6.5, bulleWarn: 1.8, bulleLava: 1.5,
    gustHops: 2, gustTickles: 2, gustBells: Infinity,
    aigleEggs: 2, aigleHops: 1, aigleTwigs: 3, aigleBits: 2,
    aigleEggDive: false, aigleDouble: false, aigleReturn: false, aigleDrop: false, aigleTire: 4.5, aigleLand: 3.6, aigleRest: 'dive', aigleGap: 1.5,
    fumeCaramel: 1, fumeAir: 'do ré mi', fumeRobots: 1, fumeRobotSpeed: 55, fumeDance: 2.4, fumeDanceAll: true, fumeDanceCool: 1.1, fumeCrans: 1, fumeRelache: 0, fumeLook: 6, fumeGap: 1.6, fumeLavaSafe: true,
    fumeAlarm: false, fumeDouble: false, fumeSuie2: false, fumeDrop: false,
  },
  gentil: {
    name: 'Gentil', lives: Infinity, eyeChase: 135, cubeFuse: 1.55, shootMin: 2.2, shootMax: 3.2,
    dotSpeed: 200, eclairMin: 1.35, eclairMax: 2.1, gameOver: null, forever: false, starTime: STAR_TIME,
    starLava: false, batSpeed: 190, birdSpeed: 120, gummySpeed: 135, eyeFlee: 195, windK: 1, darkR: 240,
    snailSpeed: 28, padShake: 0.8, moleDig: 135, moleWarn: 0.58, moleOut: 1.6, bossK: 1.15, acornHits: 4,
    hogSpeed: 40, hogNear: 3, hogCurl: 1.9, hogOpen: 1.6,
    boarSee: 5.5, boarWarn: 1.1, boarRush: 335, boarDizzy: 2.3, boarWalk: 40,
    frogSee: 5, frogWarn: 0.85, frogAir: 1.25, frogRest: [1.7, 2.5], millTurn: 7,
    floodSpeed: 24, floodWarn: 1.6, floodBack: 3.5, floodPause: 2,
    cloudSpeed: 100, cloudWarn: 0.95, cloudRest: [2.2, 3], soakTime: 3.4, soakSlow: 0.65,
    rodRest: 3.5, rodWarn: 2.1, rodZap: 1.2,
    rockSee: 8.5, rockWarn: 0.55, rockSpeed: 165, rockDizzy: 3.2,
    penSee: 9.5, penWarn: 0.65, penSpeed: 350, penRest: 2, icicleWarn: 0.55,
    lavaEvery: [5.5, 7], lavaStones: 2, lavaWarn: 1.4,
    fishRest: [2.6, 3.4], fishWarn: 1.0, golemHear: 3.5, golemLoud: 330, golemWarn: 1.0, golemSpeed: 75, golemNap: 3.5,
    minerSee: 8, minerWarn: 0.6, minerRush: 230, raftSink: 5.5, cartToss: false, cartEarly: 0.45, cartLate: 0.3,
    emberSee: 4, emberWarn: 0.9, emberCool: 2, emberHops: 3, keyUp: 7, keyWait: 0.8, keyTempo: 1.15, steamTempo: 1.15, steamSafe: false, chordT: 4.5,
    vineReach: 40, bulleTime: 4.2, bulleWarn: 1.3, bulleLava: 0,
    gustHops: 3, gustTickles: 4, gustBells: 11,
    aigleEggs: 2, aigleHops: 2, aigleTwigs: 4, aigleBits: 3,
    aigleEggDive: true, aigleDouble: false, aigleReturn: false, aigleDrop: false, aigleTire: 4.5, aigleLand: 3.6, aigleRest: 'dive', aigleGap: 1.5,
    fumeCaramel: 2, fumeAir: 'do do do ré mi ré', fumeRobots: 2, fumeRobotSpeed: 72, fumeDance: 1.6, fumeDanceAll: true, fumeDanceCool: 1.6, fumeCrans: 2, fumeRelache: 1.6, fumeLook: 4.5, fumeGap: 1.5, fumeLavaSafe: false,
    fumeAlarm: true, fumeDouble: false, fumeSuie2: false, fumeDrop: false,
  },
  classique: {
    name: 'Classique', lives: 3, eyeChase: 155, cubeFuse: 1.3, shootMin: 1.7, shootMax: 2.6,
    dotSpeed: 235, eclairMin: 1.0, eclairMax: 1.7, gameOver: 'level', forever: false, starTime: STAR_TIME,
    starLava: false, batSpeed: 220, birdSpeed: 140, gummySpeed: 155, eyeFlee: 215, windK: 1.15, darkR: 215,
    snailSpeed: 32, padShake: 0.65, moleDig: 155, moleWarn: 0.48, moleOut: 1.35, bossK: 1.3, acornHits: 5,
    hogSpeed: 46, hogNear: 3.4, hogCurl: 2.2, hogOpen: 1.25,
    boarSee: 6, boarWarn: 0.9, boarRush: 380, boarDizzy: 1.9, boarWalk: 44,
    frogSee: 5.5, frogWarn: 0.7, frogAir: 1.1, frogRest: [1.3, 2.1], millTurn: 5.5,
    floodSpeed: 30, floodWarn: 1.2, floodBack: 3, floodPause: 1.5,
    cloudSpeed: 120, cloudWarn: 0.8, cloudRest: [1.6, 2.4], soakTime: 3.8, soakSlow: 0.6,
    rodRest: 2.9, rodWarn: 1.7, rodZap: 1.3,
    rockSee: 7.5, rockWarn: 0.55, rockSpeed: 185, rockDizzy: 2.6,
    penSee: 8.5, penWarn: 0.6, penSpeed: 400, penRest: 1.6, icicleWarn: 0.5,
    lavaEvery: [4.2, 5.5], lavaStones: 2, lavaWarn: 1.2,
    fishRest: [1.6, 2.2], fishWarn: 0.85, golemHear: 4, golemLoud: 330, golemWarn: 0.8, golemSpeed: 90, golemNap: 4.5,
    minerSee: 7.5, minerWarn: 0.55, minerRush: 270, raftSink: 7.5, cartToss: false, cartEarly: 0.3, cartLate: 0.15,
    emberSee: 4.5, emberWarn: 0.7, emberCool: 1.4, emberHops: 5, keyUp: 5.5, keyWait: 0.6, keyTempo: 1, steamTempo: 1, steamSafe: false, chordT: 3.2,
    vineReach: 36, bulleTime: 3.6, bulleWarn: 1.1, bulleLava: 0,
    gustHops: 4, gustTickles: 5, gustBells: 8,
    aigleEggs: 3, aigleHops: 2, aigleTwigs: 5, aigleBits: 4,
    aigleEggDive: true, aigleDouble: true, aigleReturn: true, aigleDrop: true, aigleTire: 3.4, aigleLand: 3.6, aigleRest: 'dive', aigleGap: 1,
    fumeCaramel: 3, fumeAir: 'do do do ré mi ré do mi ré ré do', fumeRobots: 2, fumeRobotSpeed: 88, fumeDance: 1.3, fumeDanceAll: false, fumeDanceCool: 0, fumeCrans: 3, fumeRelache: 2.5, fumeLook: 3.6, fumeGap: 1.1, fumeLavaSafe: false,
    fumeAlarm: true, fumeDouble: true, fumeSuie2: true, fumeDrop: true,
  },
  difficile: {
    name: 'Difficile', lives: 3, eyeChase: 175, cubeFuse: 1.1, shootMin: 1.4, shootMax: 2.1,
    dotSpeed: 265, eclairMin: 0.8, eclairMax: 1.4, gameOver: 'game', forever: false, starTime: STAR_TIME,
    starLava: false, batSpeed: 245, birdSpeed: 160, gummySpeed: 175, eyeFlee: 230, windK: 1.25, darkR: 195,
    snailSpeed: 36, padShake: 0.55, moleDig: 175, moleWarn: 0.42, moleOut: 1.15, bossK: 1.4, acornHits: 6,
    hogSpeed: 52, hogNear: 3.8, hogCurl: 2.5, hogOpen: 1.0,
    boarSee: 6.5, boarWarn: 0.75, boarRush: 420, boarDizzy: 1.6, boarWalk: 48,
    frogSee: 6, frogWarn: 0.6, frogAir: 1.0, frogRest: [1.0, 1.7], millTurn: 4.5,
    floodSpeed: 36, floodWarn: 1.0, floodBack: 2.5, floodPause: 1.2,
    cloudSpeed: 140, cloudWarn: 0.7, cloudRest: [1.3, 2.0], soakTime: 4.2, soakSlow: 0.55,
    rodRest: 2.5, rodWarn: 1.4, rodZap: 1.4,
    rockSee: 6.5, rockWarn: 0.45, rockSpeed: 200, rockDizzy: 2.2,
    penSee: 8, penWarn: 0.55, penSpeed: 440, penRest: 1.3, icicleWarn: 0.45,
    lavaEvery: [3.4, 4.4], lavaStones: 3, lavaWarn: 1.05,
    fishRest: [1.3, 1.8], fishWarn: 0.7, golemHear: 4.5, golemLoud: 330, golemWarn: 0.65, golemSpeed: 105, golemNap: 5.5,
    minerSee: 7, minerWarn: 0.5, minerRush: 300, raftSink: 8, cartToss: false, cartEarly: 0.2, cartLate: 0.1,
    emberSee: 5, emberWarn: 0.55, emberCool: 1.1, emberHops: 6, keyUp: 4.5, keyWait: 0.5, keyTempo: 0.85, steamTempo: 0.85, steamSafe: false, chordT: 2.6,
    vineReach: 34, bulleTime: 3.2, bulleWarn: 1.0, bulleLava: 0,
    gustHops: 5, gustTickles: 6, gustBells: 6,
    aigleEggs: 3, aigleHops: 3, aigleTwigs: 6, aigleBits: 6,
    aigleEggDive: true, aigleDouble: true, aigleReturn: true, aigleDrop: true, aigleTire: 3.4, aigleLand: 5, aigleRest: 'swoop', aigleGap: 0.9,
    fumeCaramel: 4, fumeAir: 'do do do ré mi ré do mi ré ré do', fumeRobots: 3, fumeRobotSpeed: 100, fumeDance: 1.1, fumeDanceAll: false, fumeDanceCool: 0, fumeCrans: 4, fumeRelache: 3, fumeLook: 3, fumeGap: 0.95, fumeLavaSafe: false,
    fumeAlarm: true, fumeDouble: true, fumeSuie2: true, fumeDrop: true,
  },
};

// Les mondes (voir levels.js) : chaque niveau prend le décor et le « sequel » de son monde.
// Un niveau dont le monde n'existe pas est mis de côté (il n'est pas sur la carte).
LEVELS.forEach((l) => {
  l.world = Number(l.world);
  const w = WORLDS[l.world - 1];
  if (!w) {
    console.error(`levels.js : le niveau « ${l.name} » a world: ${l.world}, mais il n'y a que ${WORLDS.length} mondes dans WORLDS (de 1 à ${WORLDS.length}). Il n'est pas sur la carte.`);
    return;
  }
  if (!l.theme) l.theme = w.theme;
  if (w.sequel) l.sequel = true;
});
// Pour chaque monde : ses niveaux (dans l'ordre où ils sont écrits) et son stage d'entraînement (-1 : aucun).
const WORLD_LEVELS = WORLDS.map((w, k) => ({
  levels: LEVELS.map((l, i) => (l.world === k + 1 && !l.badge ? i : -1)).filter((i) => i >= 0),
  stage: LEVELS.findIndex((l) => l.world === k + 1 && l.badge),
}));
// Tous les niveaux dans l'ordre du chemin de la carte : les niveaux de chaque monde, puis son stage.
const ORDER = [];
WORLD_LEVELS.forEach((w) => {
  ORDER.push(...w.levels);
  if (w.stage >= 0) ORDER.push(w.stage);
});
const ORDER_POS = [];
ORDER.forEach((i, p) => { ORDER_POS[i] = p; });
// Le nom court d'un niveau : « 2-1 » (monde 2, niveau 1), et « 2-stage » pour le stage du monde 2.
// C'est lui qu'on garde dans la sauvegarde.
LEVELS.forEach((l, i) => {
  const w = WORLD_LEVELS[l.world - 1];
  if (w) l.key = l.badge ? `${l.world}-stage` : `${l.world}-${w.levels.indexOf(i) + 1}`;
});
// Le retour à la maison commence au premier niveau du premier monde « sequel » (la grotte).
const SEQUEL_START = ORDER.find((i) => LEVELS[i].sequel);
const TRAINING_LEVELS = ORDER.filter((i) => LEVELS[i].badge);
const BADGE_AT = {};
LEVELS.forEach((l, i) => { if (l.badge) BADGE_AT[l.badge] = i; });
// Les anciennes sauvegardes comptaient les cases de l'ancienne liste des niveaux (avant les mondes).
const OLD_ORDER = ['1-1', '2-1', '2-stage', '3-1', '4-1', '4-stage', '5-1', '6-1', '7-1', '8-1'];

// Et on continue d'écrire ce compte (« unlocked ») pour une ancienne version du jeu (un vieil onglet) :
// la case atteinte dans l'ancienne liste, ou sinon l'ancien niveau de son monde (« 1-3 » → « 1-1 »).
function oldUnlocked(key) {
  let k = OLD_ORDER.indexOf(key);
  if (k < 0) k = OLD_ORDER.indexOf(`${parseInt(key, 10)}-1`);
  return k < 0 ? OLD_ORDER.length : k + 1;
}

// La position sur le chemin d'un niveau gardé dans la sauvegarde (« 3-1 », « 2-stage »).
// S'il n'existe plus, on prend le dernier niveau de son monde.
function keyPos(key) {
  const i = LEVELS.findIndex((l) => l.key === key);
  if (i >= 0) return ORDER_POS[i];
  const w = WORLD_LEVELS[parseInt(key, 10) - 1];
  return w && w.levels.length ? ORDER_POS[w.levels[w.levels.length - 1]] : 0;
}
// desc : dite sur l'écran du badge gagné (avec les mots de l'appareil : voir textFor).
const BADGE_INFO = {
  roulade: { name: 'Roulade', desc: 'Pour rouler, {ROULADE} !' },
  saut: { name: 'Super Saut', desc: 'Accroupis-toi, puis saute deux fois plus haut !' },
  grappin: { name: 'Moustache-Grappin', desc: 'Accroche ta moustache aux anneaux dorés !' },
  // partout : une fois gagné, le badge sert aussi dans les niveaux d'avant son stage (voir hasBadge) : le bocal
  // attrape les éclairs de tous les orages, ceux de la Vallée compris, quand on y rejoue
  bocal: { name: 'Bocal à éclairs', desc: 'Attrape les éclairs au chocolat, et relance-les avec {BOCAL} !', partout: true },
  // (la bulle de savon, elle, ne sert qu'après son stage, comme le Super Saut et la Moustache-Grappin : dans les niveaux
  // d'avant, elle ferait passer par-dessus les wagonnets, les radeaux et la lave du Cœur du Volcan, et les combats)
  bulle: { name: 'Bulle de Savon', desc: 'Avec {BULLE}, enferme-toi dans une bulle et flotte, même au-dessus de la lave !' },
};
// Le plus d'éclairs au chocolat que tient le bocal (badge Bocal à éclairs).
const BOCAL_MAX = 3;
// Les stages qui existaient avant qu'on garde, dans la sauvegarde, la liste des stages qu'elle connaît (« stages ») :
// voir Game.init.
const OLD_STAGES = ['roulade', 'saut', 'grappin'];

// La musique d'un niveau (voir music.js) : une par monde (celle de son monde, même si le niveau
// a un autre décor, comme les Grands Arbres dans la Prairie), une par stage d'entraînement.
const levelSong = (lv) => (lv.badge ? 'badge-' + lv.badge : lv.music || WORLDS[lv.world - 1].theme);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const Game = {
  state: 'boot',
  t: 0,
  stateT: 0,
  energyMax: 5,
  levelIndex: 0,
  checkpoint: -1,
  lives: 3,
  candies: 0,
  score: 0,
  caramel: 0,
  chips: 0,
  // les éclairs au chocolat dans le bocal de Malice (badge Bocal à éclairs ; au plus BOCAL_MAX)
  bocal: 0,
  world: null,
  // les gros yeux bonbons déjà attrapés dans le niveau en cours (« colonne,rangée »)
  caughtEyes: new Set(),
  // les boss qu'on a déjà réveillés dans ce niveau (on revient après avoir perdu une vie : son réveil est plus court)
  bossSeen: new Set(),
  // les vannes de la Chambre du Magma déjà tournées dans cette partie du niveau (« colonne,rangée ») : elles le restent
  // quand Malice repart d'un drapeau (on oublie tout en recommençant le niveau)
  turnedValves: new Set(),
  isTouch: false,
  diffKey: 'gentil',
  diff: DIFFS.gentil,
  // le personnage choisi, et ceux qu'on peut choisir (Malice + 3 tirés au hasard)
  hero: 'malice',
  roster: ['malice'],
  // les badges prêtés par un raccourci pour tester (voir hasBadge)
  lent: [],

  init() {
    this.canvas = $('#game');
    this.ctx = this.canvas.getContext('2d');
    this.save = Save.load();
    if (!this.save.v || this.save.v === 2) {
      // Anciennes sauvegardes : « unlocked » comptait les niveaux débloqués,
      // sans les stages d'entraînement (v1), puis dans l'ancienne liste avec les stages (v2).
      // Maintenant, on garde le nom de la case la plus loin sur la carte (« reach »).
      const n = Math.max(1, this.save.unlocked || 1);
      this.save.reach = this.save.v ? OLD_ORDER[Math.min(n, OLD_ORDER.length) - 1] : `${Math.min(n, 8)}-1`;
      this.save.v = 3;
    } else {
      // une ancienne version du jeu (un vieil onglet) a pu avancer plus loin : on la suit
      const old = OLD_ORDER[clamp(this.save.unlocked || 1, 1, OLD_ORDER.length) - 1];
      if (keyPos(old) > keyPos(this.save.reach)) this.save.reach = old;
    }
    // le bébé oiseau est déjà sauvé si on est arrivé au retour à la maison
    if (SEQUEL_START !== undefined && keyPos(this.save.reach) >= ORDER_POS[SEQUEL_START]) this.save.rescued = true;
    // Les badges gagnés par Super Malice (« badges »). Une sauvegarde d'avant les badges gardés reçoit,
    // une seule fois, les badges de tous les stages d'avant sa case la plus loin (même ceux ajoutés depuis,
    // comme la Roulade) : on n'est jamais bloqué.
    if (!Array.isArray(this.save.badges)) {
      this.save.badges = TRAINING_LEVELS.filter((i) => ORDER_POS[i] < keyPos(this.save.reach)).map((i) => LEVELS[i].badge);
    }
    // Les stages que la sauvegarde connaît déjà (« stages » : les noms de leurs badges ; sans ce champ, ceux d'avant
    // le Bocal à éclairs). Un stage ajouté depuis sur le chemin (comme le Bocal à éclairs, après le monde 3), que
    // Super Malice avait déjà dépassé, ne la bloque pas et ne la renvoie pas en arrière : son badge lui est offert,
    // une seule fois (le stage reste ouvert sur la carte, pour le jouer quand on veut). « Déjà dépassé » : avant sa
    // case la plus loin, et avant le premier stage connu dont elle n'avait pas le badge (là où elle s'arrêtait).
    const known = Array.isArray(this.save.stages) ? this.save.stages : OLD_STAGES;
    const stop = TRAINING_LEVELS.find((i) => known.includes(LEVELS[i].badge) && !this.save.badges.includes(LEVELS[i].badge));
    const passed = Math.min(keyPos(this.save.reach), stop === undefined ? Infinity : ORDER_POS[stop]);
    for (const i of TRAINING_LEVELS) {
      const b = LEVELS[i].badge;
      if (!known.includes(b) && ORDER_POS[i] < passed && !this.save.badges.includes(b)) this.save.badges.push(b);
    }
    this.save.stages = TRAINING_LEVELS.map((i) => LEVELS[i].badge);
    // les cadeaux des boss (la plume dorée de Maman Aigle…), gardés comme les badges (voir giveGift)
    if (!Array.isArray(this.save.cadeaux)) this.save.cadeaux = [];
    this.setReach(this.save.reach);
    this.diffKey = DIFFS[this.save.difficulty] ? this.save.difficulty : 'gentil';
    this.diff = DIFFS[this.diffKey];
    Sound.setMuted(this.save.muted);
    Sound.setMusicOff(this.save.musicOff);
    this.isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    document.body.classList.toggle('touch', this.isTouch);
    $('#version').textContent = 'version ' + (typeof GAME_VERSION === 'string' ? GAME_VERSION : 'dev');
    this.bindUI();
    Input.bindTouch($('#touch'));
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    this.resize();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'play') this.pause();
    });
    const unlock = () => Sound.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('touchend', unlock);
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !this.isTouch) {
        this.isTouch = true;
        document.body.classList.add('touch');
        this.updateTouchUI();
      }
    });
    this.drawIcons();

    // À chaque chargement, 3 personnages tirés au hasard (Malice est toujours là, les secrets jamais).
    const others = HEROES.filter((h) => h.id !== 'malice' && !h.secret).map((h) => h.id);
    for (let i = others.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [others[i], others[j]] = [others[j], others[i]];
    }
    this.roster = ['malice'].concat(others.slice(0, 3));
    // Méthode cachée pour tester tous les personnages : toucher 5 fois le numéro de version
    // (ou ?personnages=tous dans l'adresse).
    let taps = [];
    $('#version').addEventListener('click', () => {
      const now = performance.now();
      taps = taps.filter((t) => now - t < 3000).concat(now);
      if (taps.length >= 5) {
        taps = [];
        this.showAllHeroes();
      }
    });

    // Raccourcis pour tester : ?niveau=1-2 lance le niveau 2 du monde 1, ?niveau=3 le 1er niveau
    // du monde 3 (c'est aussi l'ancien niveau 3), ?stage=N le N-ième stage d'entraînement sur le chemin
    // (1 la Roulade, 2 le Super Saut, 3 le Bocal à éclairs, 4 la Moustache-Grappin, 5 la Bulle de Savon : un stage
    // ajouté plus tôt sur le chemin décale les numéros ; par son nom, ça ne change jamais : ?stage=roulade, ?stage=saut,
    // ?stage=bocal, ?stage=grappin, ?stage=bulle), ?perso=licorne joue avec la licorne.
    const params = new URLSearchParams(location.search);
    if (params.get('personnages') === 'tous') this.roster = HEROES.map((h) => h.id);
    const perso = params.get('perso');
    if (HERO_BY_ID[perso]) {
      this.hero = perso;
      if (!this.roster.includes(perso)) this.roster[this.roster.length - 1] = perso;
    }
    const lv = (params.get('niveau') || params.get('level') || '').split('-').map((n) => parseInt(n, 10));
    const st = params.get('stage');
    let start = -1;
    const w = WORLD_LEVELS[lv[0] - 1];
    const li = w && w.levels[lv.length > 1 ? lv[1] - 1 : 0];
    if (typeof li === 'number') start = li;
    const si = st && (BADGE_AT[st] !== undefined ? BADGE_AT[st] : TRAINING_LEVELS[parseInt(st, 10) - 1]);
    if (typeof si === 'number') start = si;
    // (pour tester, Malice a aussi les badges des stages d'avant ce niveau, sans les gagner pour de vrai)
    if (start >= 0) this.lent = TRAINING_LEVELS.filter((i) => ORDER_POS[i] < ORDER_POS[start]).map((i) => LEVELS[i].badge);
    if (start >= 0) {
      const d = params.get('difficulte');
      if (DIFFS[d]) { this.diffKey = d; this.diff = DIFFS[d]; }
      this.newGame(start);
    } else {
      this.toTitle();
    }
    this.last = performance.now();
    this.acc = 0;
    requestAnimationFrame((t) => this.frame(t));
  },

  // ---------- Écran ----------
  resize() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / VIEW_W, vh / VIEW_H);
    const cssW = Math.floor(VIEW_W * scale);
    const cssH = Math.floor(VIEW_H * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const frame = $('#frame');
    frame.style.width = cssW + 'px';
    frame.style.height = cssH + 'px';
    this.canvas.style.width = cssW + 'px';
    this.canvas.style.height = cssH + 'px';
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.scale = this.canvas.width / VIEW_W;
    document.documentElement.style.setProperty('--s', scale.toFixed(4));
    Scenery.setScale(this.scale);
    const portrait = vh > vw * 1.1;
    document.body.classList.toggle('portrait', portrait);
    if (portrait && this.isTouch && this.state === 'play') this.pause();
  },

  // ---------- Menus ----------
  showScreen(id) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    $$('.screen').forEach((s) => s.classList.toggle('show', s.id === id));
    $('#screens').classList.toggle('active', !!id);
    // la carte est dessinée dans le jeu : on la touche à travers l'écran (sauf ses boutons)
    $('#screens').classList.toggle('see-through', id === 'scr-map');
    const first = id && id !== 'scr-map' && $(`#${id} button:not([disabled]):not(.hidden)`);
    if (first && !this.isTouch) setTimeout(() => first.focus({ preventScroll: true }), 30);
    this.updateTouchUI();
  },

  bindUI() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-action]');
      if (!b) return;
      Sound.unlock();
      Sound.sfx.confirm();
      this.action(b.dataset.action, b.dataset);
    });
    document.addEventListener('keydown', (e) => {
      if (!$('#screens').classList.contains('active')) return;
      // sur la carte, les flèches font marcher Malice (voir carte.js) ; Échap revient au menu
      if (this.state === 'map' && e.key !== 'Escape') return;
      const btns = $$('.screen.show button:not([disabled]):not(.hidden)');
      if (!btns.length) return;
      const i = btns.indexOf(document.activeElement);
      if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
        btns[(i + d + btns.length) % btns.length].focus();
        Sound.sfx.select();
      } else if (e.key === 'Escape') {
        if (this.state === 'pause') this.resume();
        else {
          const back = $('.screen.show [data-action="back"], .screen.show [data-esc]');
          if (back) back.click();
        }
      }
    });
    $('#btn-pause').addEventListener('click', () => {
      Sound.unlock();
      if (this.state === 'play') this.pause();
      else if (this.state === 'pause') this.resume();
    });
    $('#btn-sound').addEventListener('click', () => {
      Sound.unlock();
      this.save.muted = !Sound.isMuted();
      Sound.setMuted(this.save.muted);
      Save.save(this.save);
      this.updateSoundBtn();
    });
    $('#btn-music').addEventListener('click', () => {
      Sound.unlock();
      this.save.musicOff = !Sound.isMusicOff();
      Sound.setMusicOff(this.save.musicOff);
      Save.save(this.save);
      this.updateMusicBtn();
    });
    $('#btn-fs').addEventListener('click', () => this.toggleFullscreen());
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') $('#btn-sound').click();
      if ((e.key === 'n' || e.key === 'N') && !e.repeat) $('#btn-music').click();
      if ((e.key === 'f' || e.key === 'F') && !e.repeat && $('#btn-fs').style.display !== 'none') this.toggleFullscreen();
    });
    this.updateSoundBtn();
    this.updateMusicBtn();
    const fsOk = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (!fsOk) $('#btn-fs').style.display = 'none';
  },

  updateSoundBtn() {
    const wave = Sound.isMuted()
      ? '<path d="M16 9l5 6M21 9l-5 6" fill="none" stroke-width="2.4" stroke-linecap="round"/>'
      : '<path d="M16 8.5c1.6 1.8 1.6 5.2 0 7M18.8 6c3 3.2 3 8.8 0 12" fill="none" stroke-width="2.2" stroke-linecap="round"/>';
    $('#btn-sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9.5h4l5-4.5v14l-5-4.5H3z"/>${wave}</svg>`;
  },

  // la note de musique, barrée quand la musique est coupée (les bruitages restent)
  updateMusicBtn() {
    const off = Sound.isMusicOff();
    const bar = off ? '<path d="M3.5 3.5l17 17" fill="none" stroke-width="2.6" stroke-linecap="round"/>' : '';
    $('#btn-music').innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 17.5V6l10-2.5V15" fill="none" stroke-width="2.2" stroke-linejoin="round"/>'
      + `<ellipse cx="6.5" cy="17.5" rx="3" ry="2.4"/><ellipse cx="16.5" cy="15" rx="3" ry="2.4"/>${bar}</svg>`;
    $('#btn-music').setAttribute('aria-label', off ? 'Remettre la musique' : 'Couper la musique');
  },

  toggleFullscreen() {
    const el = document.documentElement;
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (fs) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    } catch (e) { /* pas grave */ }
  },

  action(a, data) {
    switch (a) {
      case 'play': this.showHeroes(); break;
      case 'heroes': this.showHeroes(); break;
      case 'hero': this.pickHero(data.hero); break;
      case 'help': this.showScreen('scr-help'); break;
      case 'back': this.toTitle(); break;
      case 'diff': this.pickDifficulty(data.diff); break;
      case 'resume': this.resume(); break;
      case 'restart': this.checkpoint = -1; this.lives = Math.max(this.lives, 1); this.bossSeen.clear(); this.turnedValves.clear(); this.enterIntro(); break;
      case 'map': this.showMap({ at: this.levelIndex }); break;
      case 'menu': this.toTitle(); break;
      case 'retry': this.retry(); break;
      case 'sequel':
        // le voyage de retour commence avec toutes ses vies, et la carte s'ouvre vers la grotte
        this.lives = Math.max(this.lives, this.diff.lives);
        this.showMap(this.mapAnim);
        break;
      case 'reset':
        // la carte reste derrière, mais Malice ne bouge plus (et Espace, Entrée marchent sur les boutons)
        this.state = 'mapask';
        Input.setCapture(false);
        this.showScreen('scr-reset');
        break;
      case 'reset-no': this.showMap({ at: Carte.at }); break;
      case 'reset-yes':
        // on garde la difficulté et le réglage du son, on efface les niveaux débloqués
        this.save.rescued = false;
        this.save.badges = [];
        this.save.nids = [];
        this.save.cadeaux = [];
        this.setReach(LEVELS[ORDER[0]].key);
        this.showMap();
        break;
      case 'wipe': this.showScreen('scr-wipe'); break;
      case 'wipe-yes':
        // depuis l'écran titre, on efface tout, même la difficulté et le son : comme au tout premier jour
        Save.clear();
        this.save = Object.assign(Save.load(), { v: 3, rescued: false, badges: [], nids: [], cadeaux: [] });
        this.diffKey = this.save.difficulty;
        this.diff = DIFFS[this.diffKey];
        Sound.setMuted(this.save.muted);
        Sound.setMusicOff(this.save.musicOff);
        this.updateSoundBtn();
        this.updateMusicBtn();
        this.setReach(LEVELS[ORDER[0]].key);
        this.toTitle();
        break;
      default: break;
    }
  },

  toTitle() {
    this.state = 'title';
    this.stateT = 0;
    this.world = null;
    Input.setCapture(false);
    // il n'y a quelque chose à effacer qu'une fois qu'on a avancé (ou fait un câlin)
    const s = this.save;
    $('#btn-wipe').classList.toggle('hidden', keyPos(s.reach) <= 0 && !s.badges.length && !(s.nids && s.nids.length) && !(s.cadeaux && s.cadeaux.length));
    this.showScreen('scr-title');
    Sound.playMusic('title');
  },

  // ---------- Choix du personnage ----------
  showHeroes() {
    this.state = 'title';
    clearTimeout(this.secretTimer);
    this.secretTaps = 0;
    const box = $('#hero-list');
    box.innerHTML = '';
    const many = this.roster.length > 6;
    box.classList.toggle('many', many);
    box.classList.toggle('secrets', !many && this.roster.length > 4);
    $('#hero-note').textContent = many
      ? 'Tous les personnages (pour tester) !'
      : this.hasSecrets() ? 'Les personnages secrets sont là\u00a0!'
        : 'Les personnages changent à chaque fois qu\'on recharge le jeu !';
    for (const id of this.roster) {
      const h = HERO_BY_ID[id];
      const b = document.createElement('button');
      b.className = 'card hero ' + id;
      b.dataset.action = 'hero';
      b.dataset.hero = id;
      b.innerHTML = `<canvas></canvas><b>${h.name}</b><i>${h.power}</i><small>${this.powerText(h.desc)}</small>`;
      box.appendChild(b);
    }
    this.showScreen('scr-hero');
    const picked = $(`#hero-list [data-hero="${this.hero}"]`);
    if (picked && !this.isTouch) setTimeout(() => picked.focus({ preventScroll: true }), 40);
  },

  showAllHeroes() {
    this.roster = HEROES.map((h) => h.id);
    Sound.sfx.oneUp();
    this.showHeroes();
  },

  hasSecrets() { return this.roster.some((id) => HERO_BY_ID[id].secret); },

  // Les personnages secrets arrivent (jusqu'au prochain chargement du jeu).
  showSecretHeroes() {
    this.roster = this.roster.concat(HEROES.filter((h) => h.secret).map((h) => h.id));
    Sound.sfx.oneUp();
    this.showHeroes();
  },

  pickHero(id) {
    if (!HERO_BY_ID[id]) return;
    // Personnages secrets : toucher 3 fois de suite la carte de Super Malice.
    // On attend un tout petit peu avant de choisir Malice, pour laisser le temps de la retoucher.
    if (id === 'malice' && !this.hasSecrets()) {
      clearTimeout(this.secretTimer);
      this.secretTaps = (this.secretTaps || 0) + 1;
      if (this.secretTaps >= 3) {
        this.secretTaps = 0;
        this.showSecretHeroes();
        return;
      }
      this.secretTimer = setTimeout(() => {
        this.secretTaps = 0;
        if ($('#scr-hero').classList.contains('show')) this.chooseHero('malice');
      }, 450);
      return;
    }
    this.chooseHero(id);
  },

  chooseHero(id) {
    clearTimeout(this.secretTimer);
    this.secretTaps = 0;
    this.hero = id;
    this.showDifficulty();
  },

  // Les personnages bougent sur leurs cartes : celui qu'on montre du doigt marche.
  drawHeroCards() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const active = document.activeElement;
    for (const cv of $$('#hero-list canvas')) {
      const card = cv.parentElement;
      const id = card.dataset.hero;
      const r = cv.getBoundingClientRect();
      const W = Math.max(1, Math.round(r.width * dpr));
      const H = Math.max(1, Math.round(r.height * dpr));
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, W, H);
      const k = H / 140;
      g.setTransform(k, 0, 0, k, 0, 0);
      const cx = W / k / 2;
      g.fillStyle = 'rgba(0,0,0,0.18)';
      ellipsePath(g, cx, 128, 34, 6);
      g.fill();
      const on = card === active || card.matches(':hover');
      const t = this.t + hash(id.length * 7.7 + id.charCodeAt(0)) * 10;
      Heroes.draw(g, id, cx, 128, { pose: on ? 'walk' : 'idle', t, ph: t * 11, facing: 1, scale: 1.75 });
    }
  },

  powerText(s) {
    const what = this.isTouch ? 'le bouton pouvoir' : 'la touche B';
    // avec une majuscule en début de phrase
    return s
      .replace(/^\{POUVOIR\}/, what[0].toUpperCase() + what.slice(1))
      .replace(/\{POUVOIR\}/g, what);
  },

  showDifficulty() {
    this.state = 'title';
    $$('#scr-diff .card').forEach((c) => c.classList.toggle('picked', c.dataset.diff === this.diffKey));
    this.showScreen('scr-diff');
    const picked = $('#scr-diff .card.picked');
    if (picked && !this.isTouch) setTimeout(() => picked.focus({ preventScroll: true }), 40);
  },

  pickDifficulty(key) {
    this.diffKey = key;
    this.diff = DIFFS[key];
    this.save.difficulty = key;
    Save.save(this.save);
    // dès qu'on a débloqué plus que le premier niveau, on choisit sur la carte
    if (this.reachPos() > 0) {
      this.newGame();
      this.showMap();
    } else {
      this.newGame(ORDER[0]);
    }
  },

  // ---------- La grande carte (voir carte.js) ----------
  // anim : { at } pour poser Malice sur une case, ou { from, to, fresh } quand on revient d'un niveau réussi
  // (fresh : la case « to » vient d'être débloquée). Sans anim : Malice est sur la dernière case débloquée.
  showMap(anim) {
    this.state = 'map';
    this.stateT = 0;
    this.world = null;
    this.mapAnim = null;
    Sound.setMusicVolume(1);
    Input.setCapture(true);
    Input.reset();
    Input.clearTouch();
    Carte.open(anim || {});
    $('#btn-reset').classList.toggle('hidden', this.reachPos() <= 0);
    this.showScreen('scr-map');
    Sound.playMusic('title');
  },

  // Les niveaux du chemin pour le personnage choisi : seule Super Malice a les stages d'entraînement
  // (les autres ont déjà leur pouvoir, ils passent par-dessus).
  visibleOrder() {
    return ORDER.filter((i) => this.withBadges() || !LEVELS[i].badge);
  },

  // Jusqu'où on est arrivé sur le chemin de la carte (la position dans ORDER).
  reachPos() {
    let p = keyPos(this.save.reach);
    // un stage d'entraînement qu'on ne voit pas : le niveau d'après est débloqué aussi
    const vis = this.visibleOrder();
    while (p < ORDER.length - 1 && !vis.includes(ORDER[p])) p++;
    // Super Malice, elle, doit faire chaque stage : le chemin s'arrête au premier stage dont elle n'a pas
    // le badge (même si un autre personnage est déjà allé plus loin)
    if (this.withBadges()) {
      const st = TRAINING_LEVELS.find((i) => !this.save.badges.includes(LEVELS[i].badge));
      if (st !== undefined) p = Math.min(p, ORDER_POS[st]);
    }
    // le retour à la maison reste fermé tant que le bébé oiseau n'est pas sauvé
    if (!this.save.rescued && SEQUEL_START !== undefined) p = Math.min(p, Math.max(0, ORDER_POS[SEQUEL_START] - 1));
    return p;
  },

  // La case la plus loin sur le chemin (et, pour une ancienne version du jeu, « unlocked »).
  setReach(key) {
    this.save.reach = key;
    this.save.unlocked = oldUnlocked(key);
    Save.save(this.save);
  },

  isUnlocked(i) {
    return ORDER_POS[i] <= this.reachPos();
  },

  // Lancer un niveau depuis la carte : les vies et les friandises continuent.
  playLevel(i) {
    Sound.sfx.confirm();
    if (this.lives <= 0) this.lives = this.diff.lives;
    this.startLevel(i);
  },

  // ---------- Déroulement de la partie ----------
  // Une nouvelle partie : toutes ses vies, plus de friandises. Sans levelIdx, on reste sur la carte.
  newGame(levelIdx) {
    this.lives = this.diff.lives;
    this.candies = 0;
    this.score = 0;
    this.caramel = 0;
    this.chips = 0;
    this.bocal = 0;
    if (levelIdx !== undefined) this.startLevel(levelIdx);
  },

  startLevel(i) {
    this.levelIndex = i;
    this.mapAnim = null;
    this.checkpoint = -1;
    this.caughtEyes.clear();
    this.bossSeen.clear();
    this.turnedValves.clear();
    this.enterIntro();
  },

  enterIntro(short) {
    this.showScreen(null);
    this.state = 'intro';
    this.stateT = 0;
    this.introDur = short ? (this.diff.lives === Infinity ? 0.9 : 1.6) : 2.6;
    this.world = null;
    Sound.stopMusic();
    Input.setCapture(true);
    Input.reset();
  },

  beginPlay() {
    const lv = LEVELS[this.levelIndex];
    this.world = new World(this, lv, this.checkpoint);
    this.state = 'play';
    this.stateT = 0;
    this.bannerT = this.checkpoint < 0 ? 3.2 : 0;
    Sound.playMusic(levelSong(lv));
    Input.setCapture(true);
    this.updateTouchUI();
  },

  pause() {
    if (this.state !== 'play') return;
    this.state = 'pause';
    Sound.setMusicVolume(0.3);
    Input.setCapture(false);
    Input.clearTouch();
    this.showScreen('scr-pause');
  },

  resume() {
    if (this.state !== 'pause') return;
    this.showScreen(null);
    this.state = 'play';
    this.pauseLock = true;
    Sound.setMusicVolume(1);
    Input.setCapture(true);
    Input.reset();
  },

  onPlayerDeath() {
    this.state = 'dying';
    this.stateT = 0;
    Sound.stopMusic();
  },

  afterDeath() {
    if (this.diff.lives !== Infinity) this.lives--;
    if (this.lives <= 0) {
      this.gameOver();
      return;
    }
    this.enterIntro(true);
  },

  gameOver() {
    this.state = 'gameover';
    this.stateT = 0;
    Sound.playMusic('gameover');
    const name = HERO_BY_ID[this.hero].name;
    let msg = `${name} n'a plus de vies… On recommence ce niveau !`;
    const start = this.worldStart(this.levelIndex);
    if (this.diff.gameOver === 'game' && start !== this.levelIndex) {
      msg = `${name} n'a plus de vies… Retour au début du monde, au niveau ${LEVELS[start].key} !`;
    }
    $('#over-msg').textContent = msg;
    Input.setCapture(false);
    this.showScreen('scr-over');
  },

  retry() {
    if (this.diff.gameOver === 'game') {
      // une nouvelle partie, au début du monde
      this.newGame(this.worldStart(this.levelIndex));
    } else {
      this.lives = this.diff.lives;
      this.startLevel(this.levelIndex);
    }
  },

  // Difficile : quand on n'a plus de vies, on repart du premier niveau du monde
  // (un stage d'entraînement, lui, recommence simplement).
  worldStart(i) {
    return LEVELS[i].badge ? i : WORLD_LEVELS[LEVELS[i].world - 1].levels[0];
  },

  levelComplete() {
    if (this.state !== 'play') return;
    const w = this.world;
    this.state = 'clear';
    this.stateT = 0;
    w.player.won = true;
    w.player.star = 0;
    w.player.grap = null;
    // un badge ne se gagne qu'en finissant son stage avec Super Malice
    this.badgeWon = (this.withBadges() && LEVELS[this.levelIndex].badge) || null;
    if (this.badgeWon && !this.save.badges.includes(this.badgeWon)) {
      this.save.badges.push(this.badgeWon);
      Save.save(this.save);
    }
    Sound.playMusic(this.badgeWon ? 'badge' : 'clear');
    this.score += 1000;
    this.openNext(false);
    for (let i = 0; i < 50; i++) {
      w.spawn({
        type: 'confetti', x: w.cam.x + rand(0, VIEW_W), y: w.cam.y - 20, vx: rand(-60, 60), vy: rand(50, 250),
        g: 120, life: 3, size: rand(6, 10), color: `hsl(${randInt(0, 360)},90%,60%)`,
      });
    }
  },

  // Le niveau est réussi : la case d'après se débloque, on la verra s'ouvrir sur la carte
  // (clouds : les nuages du retour à la maison s'envolent d'abord).
  // S'il n'y a pas de case après, on revient simplement sur la carte.
  openNext(clouds) {
    const next = this.nextLevel(this.levelIndex);
    if (next < 0) {
      this.mapAnim = { at: this.levelIndex };
      return;
    }
    this.mapAnim = { from: this.levelIndex, to: next, fresh: !this.isUnlocked(next), clouds };
    this.unlock(next);
  },

  // Débloque le niveau i (et tous ceux d'avant sur le chemin).
  unlock(i) {
    if (ORDER_POS[i] > keyPos(this.save.reach)) this.setReach(LEVELS[i].key);
  },

  // kind : 'rescue' (le bébé oiseau sauvé dans le volcan) ou 'family' (il a retrouvé sa famille : fin du jeu)
  victory(kind) {
    if (this.state !== 'play') return;
    const w = this.world;
    this.state = 'victory';
    this.stateT = 0;
    this.victoryShown = false;
    this.victoryKind = kind || 'rescue';
    const p = w.player;
    p.won = true;
    p.star = 0;
    p.grap = null;
    this.score += 5000;
    if (this.victoryKind === 'family') {
      Sound.playMusic('family');
    } else {
      // (au bout du 5-4, il est déjà sur sa casquette, et c'est la musique de la fête : voir le Professeur Fumerolle)
      if (!p.hatBird) p.holding = (ctx) => Art.heldBird(ctx, w.t);
      Sound.sfx.chirp();
      Sound.playMusic((w.boss && w.boss.outroSong) || 'victory');
      // maintenant, il faut le ramener chez lui : le retour à la maison s'ouvre
      // (si ce n'était pas le dernier niveau du monde, c'est d'abord le niveau d'après)
      const clouds = !this.save.rescued;
      this.save.rescued = true;
      Save.save(this.save);
      this.openNext(clouds);
    }
  },

  // Un gros œil bonbon attrapé : une vie en plus (en Bébé et Gentil, les vies sont déjà illimitées).
  extraLife(x, y) {
    const w = this.world;
    if (this.diff.lives !== Infinity) {
      this.lives++;
      w.popText(x, y, '+1 vie !', '#7dff9a', 26);
    } else {
      w.popText(x, y, 'Cœurs à fond !', '#ff7ab8', 24);
    }
  },

  onStarEnd() {
    if (this.state === 'play') Sound.playMusic(this.levelMusic());
  },

  // Jusqu'où le haut de l'écran est libre à droite (en pixels du jeu) : les petits boutons (pause, son…)
  // sont plus gros sur un petit téléphone. Mesuré une fois par taille d'écran.
  hudRight() {
    const btns = $('#hudbtns');
    const key = window.innerWidth + 'x' + window.innerHeight;
    if (this.hudRightKey !== key && btns.classList.contains('show')) {
      const r = btns.getBoundingClientRect();
      const f = $('#frame').getBoundingClientRect();
      if (r.width > 0 && f.width > 0) {
        this.hudRightKey = key;
        this.hudRightX = ((r.left - f.left) / f.width) * VIEW_W;
      }
    }
    return this.hudRightX || VIEW_W - 190;
  },

  // La musique du niveau en cours (pendant le combat contre un boss, c'est la sienne).
  levelMusic() {
    const w = this.world;
    if (w && w.boss && w.boss.fighting) return w.boss.song;
    // (pendant sa fin, un boss peut avoir sa propre musique : outroSong, comme la fête du Professeur Fumerolle)
    if (w && w.boss && w.boss.outroSong) return w.boss.outroSong;
    // (au début de sa fin, un boss peut vouloir le silence : quiet, comme Maman Aigle avant que ses œufs éclosent)
    if (w && w.boss && w.boss.quiet) return null;
    return levelSong(LEVELS[this.levelIndex]);
  },

  setCheckpoint(i) {
    this.checkpoint = Math.max(this.checkpoint, i);
  },

  addCandies(n, x, y) {
    const before = this.candies;
    this.candies += n;
    this.score += n * 10;
    Sound.sfx.candy();
    const w = this.world;
    if (w) w.popText(x, y, '+' + n, '#fff3a0', n > 1 ? 22 : 16);
    if (Math.floor(before / 100) < Math.floor(this.candies / 100)) {
      if (this.diff.lives !== Infinity) {
        this.lives++;
        if (w) w.popText(w.player.cx, w.player.y - 30, '+1 vie !', '#7dff9a', 26);
      } else if (w) {
        w.popText(w.player.cx, w.player.y - 30, '100 friandises !', '#7dff9a', 24);
      }
      Sound.sfx.oneUp();
    }
  },

  addScore(n) {
    this.score += n;
  },

  // ---------- Boucle ----------
  frame(now) {
    let dt = (now - this.last) / 1000;
    this.last = now;
    if (dt > 0.1) dt = 0.1;
    Input.update();
    this.acc += dt;
    let n = 0;
    while (this.acc >= STEP && n < 14) {
      this.step(STEP);
      Input.consume();
      this.acc -= STEP;
      n++;
    }
    if (n >= 14) this.acc = 0;
    this.render();
    this.updateTouchCounts();
    requestAnimationFrame((t) => this.frame(t));
  },

  step(dt) {
    this.t += dt;
    this.stateT += dt;
    // (le bocal du HUD qui sursaute quand un éclair y entre ou en sort)
    if (this.bocalPop > 0) this.bocalPop -= dt * 4;
    const w = this.world;
    switch (this.state) {
      case 'intro':
        if (this.stateT > this.introDur || (this.stateT > 0.5 && Input.pressed.jump)) this.beginPlay();
        break;
      case 'play':
        if (!Input.held.pause) this.pauseLock = false;
        if (Input.pressed.pause && !this.pauseLock) {
          this.pause();
          break;
        }
        w.update(dt);
        if (this.bannerT > 0) this.bannerT -= dt;
        break;
      case 'dying':
        w.updateFrozen(dt);
        if (this.stateT > 2.4) this.afterDeath();
        break;
      case 'clear':
        w.update(dt);
        if (w.player.onGround && this.stateT > 0.6 && Math.floor(this.stateT * 2) % 2 === 0 && this.stateT < 3.4) {
          w.player.vy = -520;
          w.player.onGround = false;
        }
        if (this.stateT > (this.badgeWon ? 5.8 : 4.6) || (this.stateT > 1.5 && Input.pressed.jump)) {
          // retour sur la carte : la case suivante s'ouvre et Malice y va
          this.showMap(this.mapAnim || { at: this.levelIndex });
        }
        break;
      case 'map':
        Carte.update(dt);
        break;
      case 'victory':
        w.update(dt);
        if (Math.random() < dt * 6) {
          w.spawn({ type: 'heart', x: w.player.cx + rand(-30, 30), y: w.player.y, vy: rand(-120, -50), life: 1.4, size: 1 });
        }
        if (Math.random() < dt * 30) {
          w.spawn({
            type: 'confetti', x: w.cam.x + rand(0, VIEW_W), y: w.cam.y - 10, vx: rand(-40, 40), vy: rand(60, 200),
            g: 80, life: 4, size: rand(6, 10), color: `hsl(${randInt(0, 360)},90%,60%)`,
          });
        }
        if (this.stateT > this.victoryDelay() && !this.victoryShown) {
          this.victoryShown = true;
          const family = this.victoryKind === 'family';
          $('#vic-msg').textContent = family
            ? 'Le bébé oiseau a retrouvé toute sa famille !'
            : `${HERO_BY_ID[this.hero].name} a sauvé le bébé oiseau ! Maintenant, ramène-le chez lui…`;
          $('#btn-sequel').classList.toggle('hidden', family);
          $('#vic-stats').textContent = `Friandises : ${this.candies}   •   Score : ${this.score}`;
          Input.setCapture(false);
          this.showScreen('scr-victory');
        }
        break;
      default:
        break;
    }
  },

  // ---------- Dessin ----------
  render() {
    const ctx = this.ctx;
    const s = this.scale;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (this.state === 'intro') {
      this.drawIntro(ctx);
    } else if (this.state === 'map' || this.state === 'mapask') {
      Carte.render(ctx);
    } else if (this.world) {
      this.world.render(ctx, s);
      this.drawHUD(ctx);
      if (this.state === 'clear') this.drawClear(ctx);
      if (this.state === 'victory' && this.victoryShown) {
        if (this.victoryKind === 'family') this.drawFamilyVictory(ctx);
        else this.drawVictory(ctx);
      }
      if (this.state === 'dying' && this.stateT > 1.6) {
        ctx.fillStyle = `rgba(20,5,30,${Math.min(1, (this.stateT - 1.6) / 0.8)})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
      if (this.state === 'play' && this.stateT < 0.4) {
        ctx.fillStyle = `rgba(20,5,30,${1 - this.stateT / 0.4})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
    } else {
      this.drawTitleScene(ctx);
      if ($('#scr-hero').classList.contains('show')) this.drawHeroCards();
    }
  },

  drawTitleScene(ctx) {
    const t = this.t;
    const camX = t * 110;
    Scenery.drawBackground(ctx, 'meadow', camX, 0, t);
    const s = this.scale;
    const top = VIEW_H - TILE * 2 + 6;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const pad = Scenery.PAD;
    for (let c = Math.floor(camX / TILE) - 1; c <= Math.ceil((camX + VIEW_W) / TILE) + 1; c++) {
      for (let r = 0; r < 3; r++) {
        const img = Scenery.groundSprite('meadow', { t: r === 0, l: false, r: false, b: false }, Math.floor(hash2(c, r) * 4));
        const dx = Math.round((c * TILE - pad - camX) * s);
        const dy = Math.round((top + r * TILE - pad) * s);
        const dx2 = Math.round(((c + 1) * TILE + pad - camX) * s);
        const dy2 = Math.round((top + (r + 1) * TILE + pad) * s);
        ctx.drawImage(img, dx, dy, dx2 - dx, dy2 - dy);
      }
    }
    ctx.restore();
    ctx.save();
    ctx.translate(-camX, 0);
    for (let c = Math.floor(camX / TILE) - 1; c <= Math.ceil((camX + VIEW_W) / TILE) + 1; c++) {
      const h = hash(c * 3.7);
      if (h < 0.45) Scenery.decor(ctx, 'meadow', c * TILE + 10 + h * 50, top + 2, hash(c + 9), t);
    }
    ctx.restore();
    // bonbons qui défilent
    for (let i = 0; i < 6; i++) {
      const x = ((i * 190 - camX * 1) % 1140 + 1140) % 1140 - 90;
      const y = top - 70 - (i % 3) * 30 + Math.sin(t * 3 + i) * 4;
      if (i % 3 === 0) Art.lollipop(ctx, x, y, 1, t);
      else if (i % 3 === 1) Art.ball(ctx, x, y, 11, t);
      else Art.candy(ctx, x, y, 1, t, i);
    }
    // Malice court, poursuivie par un gros oeil
    const mx = 175;
    const hop = Math.max(0, Math.sin(t * 2.2)) > 0.97 ? 0 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ellipsePath(ctx, mx, top + 2, 26, 6);
    ctx.fill();
    Art.malice(ctx, mx, top + 2 - hop, { pose: 'walk', ph: t * 13, t, facing: 1, scale: 1.7 });
    const ex = 50 + Math.sin(t * 0.8) * 16;
    Art.eyeMonster(ctx, ex, top + 2, {
      dir: 1, legPhase: t * 16, look: { x: 1, y: -0.1 }, chasing: true, hue: 140, lid: 0, moving: true,
    });
    Art.rubik(ctx, VIEW_W - 120, top + 2 - Math.abs(Math.sin(t * 3)) * 30, {
      colors: TITLE_CUBE, top: TITLE_CUBE.slice(0, 3), side: TITLE_CUBE.slice(3, 6), angry: 0, look: { x: -1, y: 0 }, t,
    });
    Art.ladybug(ctx, VIEW_W - 170, top - 250 + Math.sin(t * 2) * 12, { dir: -1, t, fly: true, spots: 7, open: 0 });
  },

  drawIntro(ctx) {
    const lv = LEVELS[this.levelIndex];
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#2a1450');
    g.addColorStop(1, '#5a1f6a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (let i = 0; i < 40; i++) {
      const a = 0.3 + 0.3 * Math.sin(this.t * 2 + i);
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      circlePath(ctx, hash(i) * VIEW_W, hash(i + 50) * VIEW_H, 1 + (i % 3));
      ctx.fill();
    }
    const k = Math.min(1, this.stateT / 0.35);
    ctx.save();
    ctx.globalAlpha = k;
    drawOutlinedText(ctx, this.levelLabel(this.levelIndex), VIEW_W / 2, 150, 34, lv.badge ? '#7ff0ff' : '#ffd84a');
    drawOutlinedText(ctx, lv.name, VIEW_W / 2, 205, lv.badge ? 42 : 50, '#ffffff');
    if (lv.badge) {
      Art.badge(ctx, VIEW_W / 2, 305, 42, lv.badge, this.t);
      drawOutlinedText(ctx, `Gagne le badge « ${BADGE_INFO[lv.badge].name} » !`, VIEW_W / 2, 400, 24, '#ffe2f4');
    } else {
      Heroes.head(ctx, this.hero, VIEW_W / 2 - 40, 300, 1.6);
      drawOutlinedText(ctx, '× ' + (this.lives === Infinity ? '∞' : this.lives), VIEW_W / 2 + 30, 302, 34, '#ffffff');
      drawOutlinedText(ctx, lv.intro || '', VIEW_W / 2, 400, 22, '#ffe2f4');
    }
    if (lv.sequel) {
      Art.babyBird(ctx, VIEW_W / 2, 472, this.t, { noNest: true, happy: true, chirp: Math.floor(this.t * 3) % 2 === 0 });
    } else if (lv.map.some((row) => row.includes('N'))) {
      Art.babyBird(ctx, VIEW_W / 2, 470, this.t, { chirp: Math.floor(this.t * 3) % 2 === 0 });
    }
    drawOutlinedText(ctx, `Difficulté : ${this.diff.name}`, VIEW_W / 2, 510, 16, '#c9b3ff');
    ctx.restore();
  },

  // la grande fin dure plus longtemps : on regarde le bébé rejoindre son nid
  victoryDelay() {
    return this.victoryKind === 'family' ? 5.5 : 3.2;
  },

  // Grande Malice qui serre le bébé oiseau dans ses bras.
  drawVictory(ctx) {
    const t = this.t;
    const k = Math.min(1, (this.stateT - 3.2) / 0.5);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(25,8,45,0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const g = ctx.createRadialGradient(165, 330, 20, 165, 330, 230);
    g.addColorStop(0, 'rgba(255,220,120,0.55)');
    g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 60, 420, 480);
    ctx.save();
    ctx.translate(165, 330);
    ctx.rotate(t * 0.3);
    ctx.fillStyle = 'rgba(255,240,180,0.18)';
    for (let i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, 260);
      ctx.lineTo(18, 260);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const hop = Math.abs(Math.sin(t * 4)) * 14;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipsePath(ctx, 165, 478, 50 - hop, 10);
    ctx.fill();
    // (sauvé au bout du 5-4, le bébé oiseau est sur sa casquette ; sinon, dans ses bras)
    const cap = this.world && this.world.player.hatBird;
    Heroes.draw(ctx, this.hero, 165, 476 - hop, {
      pose: cap ? 'win' : 'hold', t, facing: 1, scale: 2.7, view: '3q',
      holding: cap ? null : (c) => Art.heldBird(c, t, { chirp: Math.floor(t * 3) % 2 === 0 }),
      onHead: cap ? (c) => {
        c.save();
        c.translate(-2, -61);
        c.scale(0.5, 0.5);
        Art.babyBird(c, 0, 0, t, { noNest: true, happy: true, chirp: Math.floor(t * 3) % 2 === 0 });
        c.restore();
      } : null,
    });
    for (let i = 0; i < 6; i++) {
      const a = t * 1.5 + (i * Math.PI) / 3;
      Art.heart(ctx, 165 + Math.cos(a) * 120, 300 + Math.sin(a) * 80, 1.6 + Math.sin(t * 4 + i) * 0.2, '#ff4f8a');
    }
    ctx.restore();
  },

  // Fin du jeu : Malice fait coucou, et toute la famille oiseau chante dans son nid.
  drawFamilyVictory(ctx) {
    const t = this.t;
    const k = Math.min(1, (this.stateT - this.victoryDelay()) / 0.5);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(25,8,45,0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const g = ctx.createRadialGradient(200, 360, 20, 200, 360, 260);
    g.addColorStop(0, 'rgba(255,220,120,0.55)');
    g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 60, 480, 480);
    ctx.save();
    ctx.translate(200, 360);
    ctx.rotate(t * 0.3);
    ctx.fillStyle = 'rgba(255,240,180,0.18)';
    for (let i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, 280);
      ctx.lineTo(18, 280);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // la famille dans son nid, à côté de Malice
    ctx.save();
    ctx.translate(220, 500);
    ctx.scale(1.55, 1.55);
    Art.birdNest(ctx, 0, 6, 150);
    const sing = (i) => Math.floor(t * 4 + i * 1.3) % 2 === 0;
    Art.bigBird(ctx, -52, -6, t, { kind: 'maman', sing: sing(0), hug: 0.6 + Math.sin(t * 3) * 0.3, dir: 1, happy: true });
    Art.bigBird(ctx, 52, -6, t + 1, { kind: 'papa', sing: sing(1), hug: 0.6 + Math.cos(t * 3) * 0.3, dir: -1, happy: true });
    [-28, -10, 10, 28].forEach((x, i) => {
      Art.babyBird(ctx, x, -8, t + i, { noNest: true, colors: i === 1 ? undefined : SIBLINGS[i > 1 ? i - 1 : i], chirp: sing(i + 2), happy: true });
    });
    ctx.restore();
    const hop = Math.abs(Math.sin(t * 4)) * 14;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipsePath(ctx, 400, 498, 40 - hop * 0.6, 8);
    ctx.fill();
    Heroes.draw(ctx, this.hero, 400, 496 - hop, { pose: 'win', t, facing: 1, scale: 2.1, view: '3q' });
    for (let i = 0; i < 7; i++) {
      const a = t * 1.2 + (i * Math.PI * 2) / 7;
      ctx.font = '700 32px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeText(i % 2 ? '♪' : '♫', 260 + Math.cos(a) * 190, 270 + Math.sin(a) * 70);
      ctx.fillStyle = ['#ff4f9a', '#3fa8ff', '#ffb000', '#2fbf5a'][i % 4];
      ctx.fillText(i % 2 ? '♪' : '♫', 260 + Math.cos(a) * 190, 270 + Math.sin(a) * 70);
    }
    ctx.restore();
  },

  drawClear(ctx) {
    if (this.badgeWon) {
      this.drawBadgeWon(ctx);
      return;
    }
    const k = Math.min(1, this.stateT / 0.4);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(30,10,60,0.45)';
    roundRectPath(ctx, VIEW_W / 2 - 230, 120, 460, 150, 30);
    ctx.fill();
    const bounce = 1 + Math.sin(this.stateT * 6) * 0.04;
    ctx.translate(VIEW_W / 2, 175);
    ctx.scale(bounce, bounce);
    drawOutlinedText(ctx, 'Bravo !', 0, 0, 54, '#ffd84a');
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = k;
    drawOutlinedText(ctx, 'Niveau terminé', VIEW_W / 2, 225, 26, '#ffffff');
    Art.candy(ctx, VIEW_W / 2 - 60, 254, 0.9, this.t, 0);
    drawOutlinedText(ctx, `${this.candies}`, VIEW_W / 2 - 38, 255, 20, '#fff3a0', 'left');
    drawOutlinedText(ctx, `Score ${this.score}`, VIEW_W / 2 + 60, 255, 20, '#ffffff');
    ctx.restore();
  },

  drawBadgeWon(ctx) {
    const info = BADGE_INFO[this.badgeWon];
    const k = Math.min(1, this.stateT / 0.5);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(20,8,60,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.translate(VIEW_W / 2, 250);
    ctx.rotate(this.t * 0.4);
    ctx.fillStyle = 'rgba(255,240,160,0.16)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, 330);
      ctx.lineTo(22, 330);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const pop = Math.min(1, this.stateT / 0.6);
    const sc = pop < 1 ? 0.3 + 0.9 * Math.sin(pop * Math.PI * 0.6) : 1 + Math.sin(this.t * 3) * 0.03;
    ctx.save();
    ctx.translate(VIEW_W / 2, 250);
    ctx.scale(sc, sc);
    Art.badge(ctx, 0, 0, 70, this.badgeWon, this.t);
    ctx.restore();
    drawOutlinedText(ctx, 'Badge obtenu !', VIEW_W / 2, 95, 50, '#ffd84a');
    drawOutlinedText(ctx, info.name, VIEW_W / 2, 400, 36, '#7ff0ff');
    drawOutlinedText(ctx, this.textFor(info.desc), VIEW_W / 2, 445, 22, '#ffffff');
    ctx.restore();
  },

  drawHUD(ctx) {
    const w = this.world;
    const p = w.player;
    const t = this.t;
    ctx.save();
    ctx.fillStyle = 'rgba(40,10,60,0.32)';
    roundRectPath(ctx, 10, 10, 30 * this.energyMax + 22, 82, 20);
    ctx.fill();
    for (let i = 0; i < this.energyMax; i++) {
      const full = i < p.energy;
      const pulse = full && p.energy === 1 ? 1 + Math.sin(t * 10) * 0.12 : 1;
      Art.heart(ctx, 34 + i * 30, 34, 1.55 * pulse, full ? '#ff3d7f' : 'rgba(255,255,255,0.28)', full ? '#8a0d3a' : 'rgba(255,255,255,0.4)');
      if (full) {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        circlePath(ctx, 30 + i * 30, 29, 2.4);
        ctx.fill();
      }
    }
    Heroes.head(ctx, this.hero, 34, 70, 0.75, p.pw);
    drawOutlinedText(ctx, '×' + (this.lives === Infinity ? '∞' : this.lives), 52, 72, 20, '#ffffff', 'left');
    Art.candy(ctx, 112, 71, 0.8, t, 0);
    drawOutlinedText(ctx, String(this.candies), 130, 72, 20, '#fff3a0', 'left');
    let bx = 30;
    // le pouvoir du personnage (sur tablette, il y a un bouton)
    if (this.hero !== 'malice' && !this.isTouch) {
      const power = (p.pow.label && p.pow.label(p)) || HERO_BY_ID[this.hero].power;
      this.keyCap(ctx, bx - 6, 112, 'B');
      drawOutlinedText(ctx, power, bx + 8, 113, 15, '#ffe680', 'left');
      bx += 30 + ctx.measureText(power).width;
    }
    for (const b of ['roulade', 'saut', 'bocal', 'grappin', 'bulle']) {
      if (!this.hasBadge(b)) continue;
      if (b === 'bulle') {
        // la bulle de savon : la médaille est toute pâle tant qu'elle n'a pas reposé les pieds par terre (pas de savon)
        ctx.save();
        if (!this.bulleReady(p)) ctx.globalAlpha = 0.35;
        Art.badge(ctx, bx, 114, 14, b, t);
        ctx.restore();
        if (!this.isTouch) this.keyCap(ctx, bx + 26, 112, 'B');
        bx += this.isTouch ? 38 : 64;
        continue;
      }
      Art.badge(ctx, bx, 114, 14, b, t);
      if (b === 'bocal') {
        // le bocal et ses éclairs (il tremble un peu quand on vient d'en attraper un, voir bocalPop)
        const pop = Math.max(0, this.bocalPop || 0);
        ctx.fillStyle = 'rgba(40,10,60,0.32)';
        roundRectPath(ctx, bx + 18, 92, this.isTouch ? 46 : 74, 44, 16);
        ctx.fill();
        Art.bocal(ctx, bx + 41, 116, 0.62 * (1 + pop * 0.25), this.bocal, t);
        if (!this.isTouch) this.keyCap(ctx, bx + 76, 114, 'E');
        bx += this.isTouch ? 76 : 104;
        continue;
      }
      if (b === 'grappin' && !this.isTouch) this.keyCap(ctx, bx + 26, 112, 'V');
      bx += b === 'grappin' && !this.isTouch ? 64 : 38;
    }

    // munitions
    let x = 250;
    const keys = !this.isTouch;
    if (this.caramel > 0) {
      ctx.fillStyle = 'rgba(40,10,60,0.32)';
      roundRectPath(ctx, x - 6, 14, keys ? 104 : 80, 44, 16);
      ctx.fill();
      Art.caramel(ctx, x + 16, 36, 0.85);
      drawOutlinedText(ctx, '×' + this.caramel, x + 34, 37, 20, '#ffcf6a', 'left');
      if (keys) this.keyCap(ctx, x + 80, 36, 'X');
      x += keys ? 112 : 88;
    }
    if (this.chips > 0) {
      ctx.fillStyle = 'rgba(40,10,60,0.32)';
      roundRectPath(ctx, x - 6, 14, keys ? 104 : 80, 44, 16);
      ctx.fill();
      Art.chipsBag(ctx, x + 16, 36, 0.8);
      drawOutlinedText(ctx, '×' + this.chips, x + 34, 37, 20, '#b6ff7a', 'left');
      if (keys) this.keyCap(ctx, x + 80, 36, 'C');
    }
    if (p.star > 0) {
      const k = p.star / this.diff.starTime;
      ctx.fillStyle = 'rgba(40,10,60,0.4)';
      roundRectPath(ctx, VIEW_W / 2 - 80, 64, 160, 18, 9);
      ctx.fill();
      ctx.fillStyle = `hsl(${Math.floor(t * 400) % 360},90%,62%)`;
      roundRectPath(ctx, VIEW_W / 2 - 76, 68, 152 * k, 10, 5);
      ctx.fill();
      Art.star(ctx, VIEW_W / 2 - 92, 73, 14, t);
      drawOutlinedText(ctx, String(Math.ceil(p.star)), VIEW_W / 2 + 98, 73, 18, '#fff27a', 'left');
    }
    // les vies du boss
    if (w.boss) w.boss.drawHUD(ctx, t);
    if (this.bannerT > 0 && this.state === 'play') {
      const a = Math.min(1, this.bannerT / 0.6, (3.2 - this.bannerT) / 0.3);
      ctx.globalAlpha = Math.max(0, a);
      drawOutlinedText(ctx, LEVELS[this.levelIndex].name, VIEW_W / 2, 130, 36, '#ffffff');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },

  keyCap(ctx, x, y, label) {
    ctx.fillStyle = '#fff';
    roundRectPath(ctx, x - 10, y - 11, 20, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#3a2a4a';
    ctx.font = '700 14px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 1);
  },

  // Seule Super Malice gagne les badges (roulade, super saut, bocal à éclairs, moustache-grappin, bulle de savon) :
  // les autres personnages ont leur pouvoir, et ils passent les stages d'entraînement.
  withBadges() {
    return this.hero === 'malice';
  },

  // Un badge sert dans son stage (pour l'apprendre), puis, une fois gagné (save.badges), sur tout le chemin
  // après lui (les niveaux d'avant restent comme ils ont été pensés). lent : les badges prêtés par un
  // raccourci pour tester (?niveau=…), jamais gardés.
  // (Un badge « partout », comme le bocal à éclairs, sert aussi dans les niveaux d'avant, une fois gagné.)
  hasBadge(b) {
    const at = BADGE_AT[b];
    if (!this.withBadges() || at === undefined) return false;
    if (this.levelIndex === at) return true;
    if (ORDER_POS[this.levelIndex] < ORDER_POS[at] && !BADGE_INFO[b].partout) return false;
    return this.save.badges.includes(b) || this.lent.includes(b);
  },

  // Les cadeaux des boss (la plume dorée de Maman Aigle : 'plume'), gardés dans la sauvegarde (« cadeaux », et aussi à
  // part, comme les badges) et dessinés sur la grande carte. N'importe quel personnage peut les recevoir.
  giveGift(g) {
    if (!Array.isArray(this.save.cadeaux)) this.save.cadeaux = [];
    if (this.save.cadeaux.includes(g)) return;
    this.save.cadeaux.push(g);
    Save.save(this.save);
  },

  hasGift(g) {
    return Array.isArray(this.save.cadeaux) && this.save.cadeaux.includes(g);
  },

  // Le niveau qui vient après i sur le chemin de la carte (-1 : c'était le dernier).
  // On ne part pas vers le retour à la maison tant que le bébé oiseau n'est pas sauvé.
  nextLevel(i) {
    const next = this.visibleOrder().find((j) => ORDER_POS[j] > ORDER_POS[i]);
    if (next === undefined) return -1;
    if (next === SEQUEL_START && !this.save.rescued) return -1;
    return next;
  },

  levelLabel(i) {
    return LEVELS[i].badge ? 'Stage d\'entraînement' : `Niveau ${LEVELS[i].key}`;
  },

  // Les fleurs expliquent les commandes selon l'appareil (clavier ou tactile).
  textFor(s) {
    const touch = this.isTouch;
    return s
      .replace(/Malice/g, HERO_BY_ID[this.hero].call)
      .replace(/\{POUVOIR\}/g, touch ? 'le bouton pouvoir' : 'la touche B')
      .replace(/\{BAS\}/g, touch ? 'le bouton ▼' : 'la flèche ↓')
      .replace(/\{ROULADE\}/g, touch ? 'en marchant avec ▶, glisse ton pouce jusqu\'à ▼' : 'garde la flèche → appuyée et appuie sur ↓')
      .replace(/\{SAUT\}/g, touch ? 'le gros bouton rose' : 'Espace')
      .replace(/\{GRAPPIN\}/g, touch ? 'le bouton moustache' : 'la touche V')
      .replace(/\{CARAMEL\}/g, touch ? 'le bouton caramel' : 'la touche X')
      .replace(/\{CHIPS\}/g, touch ? 'le bouton chips' : 'la touche C')
      .replace(/\{BOCAL\}/g, touch ? 'le bouton bocal' : 'la touche E')
      .replace(/\{BULLE\}/g, touch ? 'le bouton bulle' : 'la touche B')
      .replace(/\{FLECHES\}/g, touch ? '◀ ▶' : '← →')
      .replace(/\{AVANCER\}/g, touch ? 'le bouton ▶' : 'la flèche →')
      .replace(/\{GAUCHE\}/g, touch ? 'le bouton ◀' : 'la flèche ←');
  },

  // ---------- Boutons tactiles ----------
  updateTouchUI() {
    $('#t-grapple').classList.toggle('hidden', !this.hasBadge('grappin'));
    $('#t-bocal').classList.toggle('hidden', !this.bocalButton());
    $('#t-bulle').classList.toggle('hidden', !this.hasBadge('bulle'));
    $('#t-power').classList.toggle('hidden', this.hero === 'malice');
    if (this.powerIcon !== this.hero) {
      this.powerIcon = this.hero;
      this.drawIcons($('#t-power'));
    }
    const playing = this.state === 'play' || this.state === 'dying' || this.state === 'clear' || this.state === 'intro';
    $('#touch').classList.toggle('show', this.isTouch && playing);
    // sur la carte : le son et le plein écran, mais pas la pause
    const map = this.state === 'map' || this.state === 'mapask';
    $('#hudbtns').classList.toggle('show', playing || this.state === 'pause' || map);
    $('#btn-pause').classList.toggle('hidden', map);
  },

  // Malice peut-elle faire une bulle de savon (badge) ? Dans sa bulle, oui ; sinon, il faut qu'elle ait reposé les pieds
  // par terre depuis la dernière (voir Player.bulleReady) : la médaille du HUD et le bouton bulle sont pâles en attendant.
  bulleReady(p) {
    return !p || !!p.bulle || (p.bulleReady && p.bulleWait <= 0);
  },

  // Le bouton bocal (tablette) n'est là que quand il sert : dans un niveau où il y a des orages, ou quand le bocal
  // contient un éclair. Ailleurs, cet endroit de l'écran reste au saut (comme pour Malice sans le badge).
  bocalButton() {
    return this.hasBadge('bocal') && (this.bocal > 0 || !!(this.world && this.world.storms.length > 0));
  },

  updateTouchCounts() {
    if (this.state !== this.lastUiState) {
      this.lastUiState = this.state;
      this.updateTouchUI();
    }
    const c = this.caramel;
    const h = this.chips;
    if (c !== this.lastC) {
      this.lastC = c;
      $('#t-caramel').classList.toggle('empty', c <= 0);
      $('#t-caramel .count').textContent = c;
    }
    if (h !== this.lastH) {
      this.lastH = h;
      $('#t-chips').classList.toggle('empty', h <= 0);
      $('#t-chips .count').textContent = h;
    }
    // le bouton bulle : tout pâle tant que Malice n'a pas reposé les pieds par terre
    const ready = this.bulleReady(this.world && this.world.player);
    if (ready !== this.lastBulle) {
      this.lastBulle = ready;
      $('#t-bulle').classList.toggle('empty', !ready);
    }
    // le bouton bocal : son dessin montre les éclairs qu'il y a dedans
    const b = this.bocal;
    if (b !== this.lastB) {
      this.lastB = b;
      const el = $('#t-bocal');
      el.classList.toggle('empty', b <= 0);
      el.classList.toggle('hidden', !this.bocalButton());
      el.querySelector('canvas').dataset.n = b;
      this.drawIcons(el);
    }
  },

  // Petites icônes dessinées pour l'aide et les boutons tactiles.
  drawIcons(root) {
    (root || document).querySelectorAll('canvas[data-icon]').forEach((cv) => {
      if (!cv.dataset.size) cv.dataset.size = cv.getAttribute('width');
      const size = parseInt(cv.dataset.size, 10);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = size * dpr;
      cv.height = size * dpr;
      cv.style.width = size + 'px';
      cv.style.height = size + 'px';
      const g = cv.getContext('2d');
      g.scale(dpr, dpr);
      const k = size / 48;
      g.scale(k, k);
      const c = 24;
      switch (cv.dataset.icon) {
        case 'fruit': Art.passionFruit(g, c, c + 2, 1.2); break;
        case 'caramel': Art.caramel(g, c, c, 1.3); break;
        case 'chips': Art.chipsBag(g, c, c + 2, 1.2); break;
        case 'star': Art.star(g, c, c, 19, 0); break;
        case 'candy': Art.candy(g, c, c, 1.3, 0, 0); break;
        case 'lollipop': Art.lollipop(g, c, c, 1.2, 0); break;
        case 'ball': Art.ball(g, c, c, 13, 0); break;
        case 'eye': Art.eyeMonster(g, c, 46, { dir: 1, look: { x: 0.7, y: 0.3 }, hue: 140, legPhase: 0, moving: false }); break;
        case 'rubik': Art.rubik(g, c - 3, 44, { colors: TITLE_CUBE, top: TITLE_CUBE.slice(0, 3), side: TITLE_CUBE.slice(3, 6), angry: 1, t: 0, look: { x: 0, y: 0 } }); break;
        case 'ladybug': g.translate(c - 4, 40); g.scale(0.8, 0.8); Art.ladybug(g, 0, 0, { dir: 1, spots: 7, open: 0.3 }); break;
        case 'eclair': Art.eclair(g, c, c, -0.3, 0.8); Art.sparks(g, c, c + 14, 22, 3, 0.9); break;
        case 'thorn': g.drawImage(Scenery.thornSprite('forest', false, 1), -Scenery.PAD * (1 / 1), -Scenery.PAD, 64, 64); break;
        case 'lava': Scenery.drawLavaRun(g, 0, 48, 14, true, 48, 0); break;
        case 'lutin': g.drawImage(Scenery.lutinSprite(), -Scenery.PAD, -Scenery.PAD, 64, 64); break;
        case 'bird': Art.babyBird(g, c, 44, 0, {}); break;
        case 'gem': Art.gem(g, c, c, 1.4, 'rubis', 0.4); break;
        case 'candyeye': Art.candyEye(g, c, 42, { dir: 1, look: { x: 0.5, y: 0 }, hue: 320 }); break;
        case 'bat': g.translate(c, 40); g.scale(0.9, 0.9); Art.bat(g, 0, 0, { dir: 1, flap: 1, t: 0 }); break;
        case 'grumpy': g.translate(c, 40); g.scale(0.85, 0.85); Art.grumpyBird(g, 0, 0, { dir: 1, flap: 1, t: 0 }); break;
        case 'gummy': Art.gummyBear(g, c, 45, { dir: 1, hue: 0, t: 0 }); break;
        case 'heart': Art.heart(g, c, c + 2, 3, '#ff3d7f', '#ffffff'); break;
        case 'badge-saut': Art.badge(g, c, c - 4, 17, 'saut', 0); break;
        case 'badge-grappin': Art.badge(g, c, c - 4, 17, 'grappin', 0); break;
        case 'badge-roulade': Art.badge(g, c, c - 4, 17, 'roulade', 0); break;
        case 'badge-bocal': Art.badge(g, c, c - 4, 17, 'bocal', 0); break;
        case 'badge-bulle': Art.badge(g, c, c - 4, 17, 'bulle', 0); break;
        case 'bulle':
          // le bouton bulle : un bâton à bulles, et sa grosse bulle
          g.strokeStyle = '#ffe66a';
          g.lineWidth = 4;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(8, 44);
          g.lineTo(17, 31);
          g.stroke();
          circlePath(g, 20, 26, 6);
          g.stroke();
          Art.soapBubble(g, 30, 17, 14, 0.6, 0);
          break;
        case 'bocal': Art.bocal(g, c, c + 2, 0.62, cv.dataset.n === undefined ? BOCAL_MAX : parseInt(cv.dataset.n, 10), 0); break;
        case 'mustache':
          Art.anchorRing(g, c, 16, 0, {});
          Art.mustacheRope(g, c, 44, c, 16, 0, true);
          break;
        case 'fire': {
          const fg = g.createLinearGradient(0, 6, 0, 44);
          fg.addColorStop(0, '#ffe24a');
          fg.addColorStop(1, '#ff4a12');
          g.fillStyle = fg;
          g.strokeStyle = '#fff';
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(c, 4);
          g.bezierCurveTo(c + 22, 18, c + 18, 44, c, 44);
          g.bezierCurveTo(c - 18, 44, c - 20, 26, c - 8, 16);
          g.bezierCurveTo(c - 6, 24, c - 2, 26, c, 24);
          g.bezierCurveTo(c - 4, 16, c - 2, 10, c, 4);
          g.closePath();
          g.fill();
          g.stroke();
          break;
        }
        case 'malice': Art.malice(g, c - 2, 47, { pose: 'idle', t: 1, scale: 0.75 }); break;
        // le bouton pouvoir : la tête du personnage dans une étoile
        case 'power':
          Art.star(g, c, c, 23, 0);
          Heroes.head(g, this.hero, c, c + 1, 0.62);
          break;
        default: break;
      }
    });
  },
};

const TITLE_CUBE = ['#e8202a', '#ffd500', '#1f5fe0', '#16a34a', '#ff8a00', '#f6f6f6', '#ffd500', '#e8202a', '#1f5fe0'];

window.addEventListener('load', () => {
  const go = () => Game.init();
  if (document.fonts && document.fonts.load) {
    Promise.race([
      Promise.all([document.fonts.load('700 20px Fredoka'), document.fonts.load('400 20px "Luckiest Guy"')]),
      new Promise((r) => setTimeout(r, 1500)),
    ]).then(go, go);
  } else {
    go();
  }
});
