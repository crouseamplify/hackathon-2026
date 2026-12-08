// Pick · Pack · Ship! — a tiny 80s-style warehouse game.
// Everything is drawn in code on a 320x200 canvas that CSS scales up with hard pixel edges.
(() => {
  const W = 320;
  const H = 200;
  const cv = document.getElementById('game');
  const x = cv.getContext('2d');
  // Draw at full screen resolution so text stays sharp; shapes still snap to the 320x200 pixel grid.
  const SCALE = 3 * Math.max(1, Math.round(window.devicePixelRatio || 1));
  cv.width = W * SCALE;
  cv.height = H * SCALE;
  x.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  x.imageSmoothingEnabled = false;
  const labelsEl = document.getElementById('labels');

  const C = {
    floor: '#2b2b45', grid: '#34345a', hud: '#000', text: '#f8f8f8', dim: '#8888aa',
    yellow: '#ffd23f', pink: '#ff3e8a', cyan: '#3fe0ff', green: '#4cd964', orange: '#ff8c1a', purple: '#b26bff', red: '#ff4040',
    shelf: '#8b5a2b', shelfDark: '#5c3a1a', panel: '#22223a', box: '#c8955a', boxDark: '#8a6238', skin: '#ffcc99', jeans: '#3355ff'
  };

  // ---------- Fake data ----------
  const PRODUCTS = {
    gk: { short: 'GK KIT', name: 'Grade K Classroom Kit', color: C.pink },
    g1k: { short: 'G1 KIT', name: 'Grade 1 Classroom Kit', color: C.cyan },
    g1s: { short: 'G1 SETS', name: 'Grade 1 Student Set Pack', color: C.yellow },
    g2k: { short: 'G2 KIT', name: 'Grade 2 Classroom Kit', color: C.purple },
    g2s: { short: 'G2 SETS', name: 'Grade 2 Student Set Pack', color: C.green },
    tg: { short: 'GUIDES', name: "Teacher's Guide Bundle", color: C.orange }
  };
  const PLACES = {
    lin: { short: 'LINCOLN ES', name: 'Lincoln Elementary School', type: 'School', street: '120 Lincoln Ave' },
    wil: { short: 'WILSON ES', name: 'Wilson Elementary School', type: 'School', street: '45 Wilson Rd' },
    map: { short: 'MAPLE GROVE', name: 'Maple Grove Elementary', type: 'School', street: '800 Maple Grove Dr' },
    dist: { short: 'DIST OFFICE', name: 'Oak Valley USD District Office', type: 'School District', street: '1 Civic Center Plz' },
    stor: { short: 'STORAGE 12', name: 'Oak Valley USD Storage Unit 12', type: 'Storage Unit', street: '9 Industrial Pkwy' },
    cha: { short: 'CHAVEZ ES', name: 'Cesar Chavez Elementary', type: 'School', street: '310 Chavez Way' },
    riv: { short: 'RIVERSIDE', name: 'Riverside Elementary School', type: 'School', street: '2100 River Rd' },
    hil: { short: 'HILLCREST', name: 'Hillcrest Elementary School', type: 'School', street: '77 Hillcrest Blvd' },
    sun: { short: 'SUNSET ES', name: 'Sunset Elementary School', type: 'School', street: '1500 Sunset Ave' },
    bro: { short: 'BROOKSIDE', name: 'Brookside Elementary School', type: 'School', street: '9 Brookside Ln' },
    oak: { short: 'OAK PARK ES', name: 'Oak Park Elementary School', type: 'School', street: '600 Park Blvd' },
    ced: { short: 'CEDAR HILLS', name: 'Cedar Hills Elementary', type: 'School', street: '42 Cedar Hills Rd' }
  };

  // Boss order: one aisle per grade, six products each, picked by the case.
  const BOSS_TYPES = [
    { k: 'kit', short: 'KIT', name: 'Classroom Kit', color: C.cyan },
    { k: 'set', short: 'SETS', name: 'Student Sets (case of 25)', color: C.yellow },
    { k: 'gde', short: 'GUIDE', name: "Teacher's Guide", color: C.orange },
    { k: 'big', short: 'BIGBK', name: 'Big Book Set', color: C.pink },
    { k: 'rdr', short: 'READ', name: 'Decodable Readers (case)', color: C.green },
    { k: 'asm', short: 'TEST', name: 'Assessment Kit', color: C.purple }
  ];
  ['K', '1', '2'].forEach((g) => BOSS_TYPES.forEach((t) => {
    PRODUCTS[g + t.k] = { short: `G${g} ${t.short}`, name: `Grade ${g} ${t.name}`, color: t.color };
  }));
  /** One boss wave: a grade's aisle and the boxes (site + cases) that need it. */
  const wave = (grade, list) => ({
    grade,
    products: BOSS_TYPES.map((t) => grade + t.k),
    boxes: list.map(([to, need]) => ({ to, need: Object.fromEntries(Object.entries(need).map(([k, v]) => [grade + k, v])) }))
  });
  const CITY = 'Oak Valley, CA 95999';
  const LEVELS = [
    { order: 'SO-1985', time: 90, products: ['gk', 'g1k', 'g1s', 'g2s'],
      boxes: [{ to: 'lin', need: { g1k: 3, g1s: 2 } }, { to: 'wil', need: { gk: 2, g2s: 1 } }, { to: 'dist', need: { g2s: 1 } }] },
    { order: 'SO-1986', time: 100, products: ['gk', 'g1k', 'g1s', 'g2k', 'g2s'],
      boxes: [{ to: 'lin', need: { gk: 2, g1s: 3 } }, { to: 'map', need: { g1k: 2, g2k: 2 } }, { to: 'wil', need: { g2s: 3, g1s: 1 } }, { to: 'stor', need: { g2k: 1, gk: 1 } }] },
    { order: 'SO-1987', time: 110, products: ['gk', 'g1k', 'g1s', 'g2k', 'g2s', 'tg'],
      boxes: [{ to: 'map', need: { gk: 2, g1k: 2, tg: 1 } }, { to: 'lin', need: { g2k: 2, g2s: 3 } }, { to: 'wil', need: { g1s: 3, tg: 1 } }, { to: 'dist', need: { tg: 2, g1k: 1 } }] },
    { order: 'SO-1999', title: 'District Rollout', boss: true, time: 180, cart: 3, forkSpeed: 180, stations: 3,
      waves: [
        wave('K', [['lin', { kit: 1, set: 5 }], ['cha', { set: 2, rdr: 2 }], ['dist', { gde: 3, asm: 1 }]]),
        wave('1', [['hil', { kit: 1, set: 6 }], ['sun', { set: 2, big: 1 }], ['stor', { big: 2, rdr: 3 }]]),
        wave('2', [['map', { kit: 1, set: 5, asm: 1 }], ['wil', { set: 2, gde: 1 }]])
      ] }
  ];

  // ---------- Layout ----------
  const LANE = { top: 58, bottom: 98, left: 2, right: 222 }; // where the player (top-left) can walk
  const DOCK = { x: 238, y: 16, w: 82, h: 174 }; // dock column on the right
  const REACH = 24;
  const FLOOR_Y = 96; // the forklift's driving row; its wheels sit on the trailer floor here
  const HOME = { x: 214, y: FLOOR_Y }; // forklift parks just outside the trailer door
  const TRUCK = { x: 240, top: 66, floor: 108, len: 60 }; // trailer seen side-on, open rear door at x
  const SLOTS = [276, 254]; // pallet spots inside the trailer (left edge), deepest first
  const STAGE_X = [252, 274, 296]; // boss order: staging spots under the truck (pallet left edge), pickup end first
  const STAGE_Y = 158; // staging pallet top
  const TIER = 13; // second pallet stacks this much higher
  const FORK_SPEED = 120;
  const LIFT_TIME = 0.25;
  const DEPART_TIME = 1.2;

  // ---------- Sound ----------
  let audio = null;
  let muted = false;
  function tone(freq, dur, type = 'square', when = 0, vol = 0.05) {
    if (muted) return;
    try {
      audio = audio || new AudioContext();
      if (audio.state === 'suspended') audio.resume(); // wakes up once the player has pressed a key or clicked
      const t = audio.currentTime + when;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio available */ }
  }
  const sfx = {
    pick: () => tone(660, 0.07),
    drop: () => { tone(880, 0.06); tone(1320, 0.08, 'square', 0.06); },
    wrong: () => tone(110, 0.28, 'sawtooth', 0, 0.06),
    seal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.1, 'square', i * 0.08)),
    ship: () => { duckMusic(); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.11, 'square', i * 0.07)); },
    tick: () => tone(1200, 0.03, 'square', 0, 0.03),
    over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.16, 0.07))
  };

  // ---------- Music (music.js) ----------
  // Clock In on the title screen, Conveyor Bop while packing, Deadline on the boss order.
  const MUSIC_VOL = 0.7;
  let musicOn = true;

  function music(name) {
    if (!window.Chip) return;
    if (!name || muted || !musicOn) { Chip.stop(); return; }
    Chip.setTempo(1);
    Chip.resume();
    if (Chip.playing !== name) Chip.play(name);
  }

  /** The track that belongs to the current screen. */
  function currentTrack() {
    if (mode === 'title' || mode === 'select') return 'title';
    if (mode === 'play' || mode === 'paused') return game.boss ? 'deadline' : 'conveyor';
    return null;
  }

  /** Dip the music under a jingle. */
  function duckMusic() {
    if (!window.Chip || !Chip.playing) return;
    Chip.setVolume(0.25);
    setTimeout(() => Chip.setVolume(MUSIC_VOL), 700);
  }

  // ---------- State ----------
  const HI_KEY = 'pick-pack-ship-hi';
  let hiScore = Number(localStorage.getItem(HI_KEY)) || 0;
  let mode = 'title'; // title | select | play | paused | labels
  const CHAR_KEY = 'pick-pack-ship-char';
  let charIndex = Math.max(0, CHARACTERS.findIndex((ch) => ch.id === localStorage.getItem(CHAR_KEY)));
  let game = null;
  let clock = 0; // seconds since start, for blinking
  const DEMO = new URLSearchParams(location.search).has('demo');

  function newGame() {
    game = { level: 0, score: 0 };
    startLevel(0);
  }

  function startLevel(index) {
    const lv = LEVELS[index];
    game.level = index;
    game.boss = !!lv.boss;
    game.cap = lv.cart || 1; // how many items you can carry
    game.forkSpeed = lv.forkSpeed || FORK_SPEED;
    game.waves = lv.waves || [{ grade: null, products: lv.products, boxes: lv.boxes }];
    game.timeLeft = lv.time;
    game.lastTick = Math.ceil(lv.time);
    game.hurry = false; // low-time music speed-up
    game.player = { x: 150, y: 78, dir: 1, step: 0, cart: [] };
    game.floaters = [];
    game.queue = []; // boxes flagged ready, waiting for the forklift
    game.staging = []; // boss order: pallets waiting in the dock, pickup order
    game.fork = { x: HOME.x, y: HOME.y, dir: -1, lift: 0, load: null, steps: [] };
    game.loaded = []; // pallets in the trailer: { slot, tier }
    game.loadIndex = 0; // next trailer spot to fill
    game.departing = null; // seconds since the truck started pulling away
    game.splash = lv.boss ? 3 : 0; // boss intro
    game.banner = null;

    game.boxes = [];
    game.waves.forEach((wv, wi) => wv.boxes.forEach((b) => {
      const packed = {};
      Object.keys(b.need).forEach((k) => { packed[k] = 0; });
      game.boxes.push({ to: b.to, need: b.need, packed, wave: wi, slot: null, placed: false, slide: 0,
        sealed: false, ready: false, picked: false, shipped: false, y: 118, h: 70, iy: 112 });
    }));
    // Packing stations. Small orders get one per box; the boss order rotates sites through a few.
    const m = lv.stations || game.waves[0].boxes.length;
    const boxW = m === 3 ? 72 : 54;
    const bGap = (232 - m * boxW) / (m + 1);
    game.stations = Array.from({ length: m }, (_, i) => {
      const bx = Math.round(4 + bGap + i * (boxW + bGap));
      return { x: bx, w: boxW, ix: bx + boxW / 2, box: null };
    });
    setWave(0);
    mode = 'play';
    music(currentTrack());
  }

  /** Switch the shelves to a wave's aisle and fill free stations with its boxes. */
  function setWave(i) {
    game.wave = i;
    const wv = game.waves[i];
    const n = wv.products.length;
    const shelfW = n <= 4 ? 46 : 32;
    const sGap = (220 - n * shelfW) / (n + 1);
    game.shelves = wv.products.map((id, k) => {
      const sx = Math.round(8 + sGap + k * (shelfW + sGap));
      return { id, x: sx, y: 24, w: shelfW, h: 32, ix: sx + shelfW / 2, iy: 66 };
    });
    if (game.boss) {
      game.banner = { text: `WAVE ${i + 1}/${game.waves.length} · GRADE ${wv.grade} AISLE`, t: 0 };
      if (game.player.cart.length) { game.player.cart = []; float('CART RETURNED', C.dim); }
    }
    fillStations(i > 0);
  }

  /** Slide the next waiting boxes into any empty stations (a later grade's box waits, locked, until its aisle opens). */
  function fillStations(slide) {
    game.stations.forEach((st) => {
      if (st.box) return;
      const next = game.boxes.find((b) => !b.placed);
      if (!next) return;
      Object.assign(next, { placed: true, x: st.x, w: st.w, ix: st.ix, slide: slide ? 60 : 0 });
      st.box = next;
    });
  }

  // ---------- Input ----------
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (mode === 'labels') {
      if (e.key === 'Enter' && document.activeElement === document.body) { e.preventDefault(); continueFromLabels(); }
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (DEMO && window.Chip) Chip.resume(); // browsers start audio only after a key press or click
    if (DEMO && !['p', 'P', 'Escape', 'm', 'M', 'n', 'N'].includes(e.key)) return;
    keys[e.key.toLowerCase()] = true;
    if (e.repeat) return;
    if (e.key === 'm' || e.key === 'M') { muted = !muted; float(muted ? 'SOUND OFF' : 'SOUND ON', C.dim); music(currentTrack()); }
    if (e.key === 'n' || e.key === 'N') { musicOn = !musicOn; float(musicOn ? 'MUSIC ON' : 'MUSIC OFF', C.dim); music(currentTrack()); }
    // Browsers only allow audio after a key press, so the title music starts on the first one.
    if (mode === 'title' && e.key !== 'Enter' && window.Chip && !Chip.playing) music('title');
    if (mode === 'title' && e.key === 'Enter') openSelect();
    else if (mode === 'select') selectKey(e.key);
    else if (mode === 'play' && e.key === ' ') act();
    else if (mode === 'play' && e.key === 'Shift') callForklift();
    else if (mode === 'play' && (e.key === 'r' || e.key === 'R')) returnItem();
    else if ((mode === 'play' || mode === 'paused') && (e.key === 'p' || e.key === 'P' || e.key === 'Escape')) {
      mode = mode === 'play' ? 'paused' : 'play';
      if (window.Chip) (mode === 'paused' ? Chip.pause : Chip.resume)();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    if (mode === 'play') { mode = 'paused'; if (window.Chip) Chip.pause(); }
  });

  // ---------- Game logic ----------
  const center = (p) => ({ cx: p.x + 6, cy: p.y + 10 });

  /** The shelf or box within reach of the player, nearest first. */
  function target() {
    const { cx, cy } = center(game.player);
    const spots = [
      ...game.shelves.map((s) => ({ kind: 'shelf', obj: s })),
      ...game.stations.filter((st) => st.box && !st.box.picked && st.box.wave <= game.wave).map((st) => ({ kind: 'box', obj: st.box }))
    ];
    let best = null;
    spots.forEach((s) => {
      const d = Math.hypot(s.obj.ix - cx, s.obj.iy - cy);
      if (d <= REACH && (!best || d < best.d)) best = { ...s, d };
    });
    return best;
  }

  function floatAt(text, color, fx, fy) { game.floaters.push({ text, color, x: fx, y: fy, t: 0 }); }

  function float(text, color = C.text) {
    const { cx } = center(game ? game.player : { x: 150, y: 78 });
    if (game) game.floaters.push({ text, color, x: cx, y: game.player.y - 4, t: 0 });
  }

  function addScore(n) { game.score = Math.max(0, game.score + n); }

  function act() {
    if (game.splash > 0) return;
    const p = game.player;
    const t = target();
    if (!t) { if (p.cart.length) float('FIND A BOX!', C.dim); return; }

    if (t.kind === 'shelf') {
      const id = t.obj.id;
      if (p.cart.length < game.cap) {
        p.cart.push(id); sfx.pick();
        if (game.cap > 1) float(`CART ${p.cart.length}/${game.cap}`, C.dim);
        return;
      }
      const i = p.cart.lastIndexOf(id);
      if (i >= 0) { p.cart.splice(i, 1); sfx.pick(); return; } // put one back
      if (game.cap === 1) { p.cart = [id]; sfx.pick(); return; } // swap
      float('CART FULL · R RETURNS ONE', C.yellow);
      return;
    }

    const box = t.obj;
    if (box.sealed) { float(box.ready ? 'FORKLIFT ON THE WAY' : 'SHIFT CALLS THE FORKLIFT', box.ready ? C.dim : C.yellow); return; }
    if (!p.cart.length) { float(game.cap > 1 ? 'LOAD YOUR CART' : 'GRAB A PRODUCT', C.dim); return; }
    // Everything in hand that this box still needs goes in; the rest stays with you.
    const first = p.cart[0];
    let packedNow = 0;
    p.cart = p.cart.filter((id) => {
      if (box.need[id] && box.packed[id] < box.need[id]) { box.packed[id] += 1; packedNow += 1; return false; }
      return true;
    });
    if (!packedNow) {
      addScore(-50); sfx.wrong();
      float(box.need[first] ? 'ALREADY HAS ENOUGH -50' : 'NOT FOR THIS BOX -50', C.red);
      return;
    }
    addScore(100 * packedNow); sfx.drop(); float(`+${100 * packedNow}`, C.green);
    if (Object.keys(box.need).every((k) => box.packed[k] >= box.need[k])) {
      box.sealed = true; addScore(200); setTimeout(sfx.seal, 120); float('SEALED! SHIFT = FORKLIFT', C.green);
    }
  }

  /** Shift at a sealed box: flag it ready and queue it for the forklift. */
  function callForklift() {
    if (game.splash > 0) return;
    const t = target();
    const box = t && t.kind === 'box' ? t.obj : null;
    if (!box || !box.sealed) { float(box ? 'FILL THE BOX FIRST' : 'STAND AT A SEALED BOX', C.dim); return; }
    if (box.ready) { float('FORKLIFT ON THE WAY', C.dim); return; }
    if (game.boss) {
      // Boss order: the pallet slides out to staging and the next site takes the station right away.
      if (game.staging.length >= STAGE_X.length) { float('STAGING FULL · WAIT', C.yellow); return; }
      box.staged = true; box.sx = 236;
      game.staging.push(box);
      const st = game.stations.find((s2) => s2.box === box);
      if (st) st.box = null;
      fillStations(true);
    }
    box.ready = true;
    game.queue.push(box);
    tone(880, 0.06); tone(1175, 0.1, 'square', 0.07);
    const place = game.queue.length + (game.fork.steps.length ? 1 : 0);
    float(place > 1 ? `READY! #${place} IN LINE` : 'READY! FORKLIFT COMING', C.green);
  }

  /** R: return the last item in hand to its shelf. */
  function returnItem() {
    if (!game.player.cart.length) { float('NOTHING TO RETURN', C.dim); return; }
    game.player.cart.pop();
    sfx.pick();
    float('RETURNED', C.dim);
  }

  /**
   * Forklift route for one box: forks-first to its station, lift, turn around and drive into the trailer,
   * set the pallet down, back out. Trailer fills deepest spot first, two pallets high.
   */
  function routeFor(box) {
    if (box.staged) return stagedRoute(box);
    const px = box.ix + 12;
    const py = box.y + 25;
    const k = game.loadIndex++;
    const slot = SLOTS[Math.floor(k / 2) % SLOTS.length];
    const tier = k % 2;
    const lift = tier * TIER;
    const fx = slot - 16; // facing right, the pallet sits 16px ahead of the body
    return [
      { move: { x: px, y: FLOOR_Y } }, { move: { x: px, y: py } },
      { liftTo: 3, grab: box },
      { move: { x: px, y: FLOOR_Y } },
      { move: { x: fx, y: FLOOR_Y } },
      ...(lift ? [{ liftTo: lift + 3 }] : []),
      { liftTo: lift, release: { box, slot, tier } },
      { move: { x: HOME.x, y: FLOOR_Y }, reverse: true },
      { liftTo: 0 }
    ];
  }

  /** Boss order: grab the front pallet in staging (forks right), back out, then drive up into the trailer. */
  function stagedRoute(box) {
    const k = game.loadIndex++;
    const slot = SLOTS[Math.floor(k / 2) % SLOTS.length];
    const tier = k % 2;
    const lift = tier * TIER;
    const sy = STAGE_Y - 9; // pallet top sits 9px below the forklift's y
    return [
      { move: { x: 218, y: sy } },
      { move: { x: STAGE_X[0] - 16, y: sy } },
      { liftTo: 3, grab: box },
      { move: { x: 218, y: sy }, reverse: true },
      { move: { x: 218, y: FLOOR_Y } },
      { move: { x: slot - 16, y: FLOOR_Y } },
      ...(lift ? [{ liftTo: lift + 3 }] : []),
      { liftTo: lift, release: { box, slot, tier } },
      { move: { x: HOME.x, y: FLOOR_Y }, reverse: true },
      { liftTo: 0 }
    ];
  }

  function updateForklift(dt) {
    const f = game.fork;
    if (!f.steps.length) {
      if (!game.queue.length) return;
      f.steps = routeFor(game.queue.shift());
      tone(520, 0.08); tone(520, 0.08, 'square', 0.14); // horn
    }
    const step = f.steps[0];
    if (step.move) {
      const dx = step.move.x - f.x;
      const dy = step.move.y - f.y;
      if (!step.reverse && Math.abs(dx) > 0.5) f.dir = Math.sign(dx); // faces where it drives
      if (step.reverse && !step.beeped) { step.beeped = true; [0, 0.25, 0.5].forEach((w) => tone(1000, 0.08, 'square', w, 0.03)); }
      const dist = Math.hypot(dx, dy);
      const go = game.forkSpeed * dt;
      if (dist <= go) { f.x = step.move.x; f.y = step.move.y; f.steps.shift(); }
      else { f.x += dx / dist * go; f.y += dy / dist * go; }
      return;
    }
    // Raise or lower the forks.
    if (step.from === undefined) {
      step.from = f.lift; step.t = 0;
      if (step.grab) {
        f.load = step.grab; step.grab.picked = true;
        game.staging = game.staging.filter((b) => b !== step.grab);
      }
    }
    step.t += dt;
    const k = Math.min(1, step.t / LIFT_TIME);
    f.lift = step.from + (step.liftTo - step.from) * k;
    if (k < 1) return;
    if (step.release) {
      step.release.box.shipped = true; f.load = null;
      game.loaded.push({ slot: step.release.slot, tier: step.release.tier });
      addScore(250); sfx.ship(); floatAt('LOADED +250', C.cyan, 279, 62);
    }
    f.steps.shift();
  }

  function update(dt) {
    clock += dt;
    if (!game) return;
    game.floaters.forEach((f) => { f.t += dt; f.y -= dt * 14; });
    game.floaters = game.floaters.filter((f) => f.t < 1.2);
    if (mode !== 'play') return;
    game.boxes.forEach((b) => { if (b.slide > 0) b.slide = Math.max(0, b.slide - dt * 120); });
    game.staging.forEach((b, i) => { b.sx = Math.min(STAGE_X[i], b.sx + dt * 90); }); // pallets roll up the line

    updateForklift(dt);
    // Once every box is loaded and the forklift is parked, the truck pulls away.
    if (game.departing !== null) {
      game.departing += dt;
      if (game.departing >= DEPART_TIME && !game.ending) endLevel(true);
    } else if (!game.ending && game.boxes.every((b) => b.shipped) && !game.fork.steps.length) {
      game.bonus = Math.floor(game.timeLeft) * 10;
      addScore(game.bonus);
      game.departing = 0;
      sfx.ship();
    }

    if (game.ending) return;
    if (game.splash > 0) { game.splash -= dt; return; }
    if (game.banner && (game.banner.t += dt) > 2.2) game.banner = null;

    // Boss order: when every box in this wave is flagged ready, the next grade's aisle opens.
    if (game.wave < game.waves.length - 1 && game.boxes.filter((b) => b.wave === game.wave).every((b) => b.ready)) {
      setWave(game.wave + 1);
      tone(659, 0.1); tone(988, 0.14, 'square', 0.1);
    }

    const p = game.player;
    const speed = 78;
    let dx = 0; let dy = 0;
    if (DEMO) ({ dx, dy } = botInput(dt));
    else {
      if (keys.arrowleft || keys.a) dx -= 1;
      if (keys.arrowright || keys.d) dx += 1;
      if (keys.arrowup || keys.w) dy -= 1;
      if (keys.arrowdown || keys.s) dy += 1;
    }
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      p.x = Math.min(LANE.right, Math.max(LANE.left, p.x + dx / len * speed * dt));
      p.y = Math.min(LANE.bottom, Math.max(LANE.top, p.y + dy / len * speed * dt));
      if (dx) p.dir = dx;
      p.step += dt * 8;
    }

    // The clock stops once every box is flagged ready.
    if (game.boxes.every((b) => b.ready)) return;
    game.timeLeft -= dt;
    const secs = Math.ceil(game.timeLeft);
    if (secs <= 10 && secs < game.lastTick && secs > 0) sfx.tick();
    if (secs <= 10 && !game.hurry) { game.hurry = true; if (window.Chip) Chip.setTempo(1.25); } // music speeds up
    game.lastTick = secs;
    if (game.timeLeft <= 0) { game.timeLeft = 0; sfx.over(); endLevel(false); }
  }

  function endLevel(cleared) {
    if (game.ending) return;
    game.ending = true;
    music(null);
    if (game.score > hiScore) { hiScore = game.score; localStorage.setItem(HI_KEY, String(hiScore)); }
    setTimeout(() => showLabels(cleared), cleared ? 200 : 900);
  }

  // ---------- Drawing ----------
  const rect = (px, py, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(px), Math.round(py), w, h); };
  function text(t, px, py, col = C.text, size = 7, align = 'left') {
    x.font = `bold ${size}px ui-monospace, Menlo, Consolas, monospace`; x.fillStyle = col; x.textAlign = align;
    x.fillText(t, Math.round(px), Math.round(py));
    x.textAlign = 'left';
  }
  const pad = (n, len) => String(n).padStart(len, '0');
  const blink = (rate = 4) => Math.floor(clock * rate) % 2 === 0;

  function drawFloor() {
    rect(0, 0, W, H, C.floor);
    for (let i = 0; i < W; i += 16) rect(i, 16, 1, H, C.grid);
    for (let j = 16; j < H; j += 16) rect(0, j, W, 1, C.grid);
  }

  function drawHud() {
    rect(0, 0, W, 16, C.hud);
    const lv = LEVELS[game.level];
    text(`ORDER ${lv.order}`, 4, 11, C.cyan);
    if (game.boss) text(`BOSS W${game.wave + 1}/${game.waves.length}`, 100, 11, C.red);
    else text(`LVL ${game.level + 1}`, 106, 11);
    const s = Math.ceil(game.timeLeft);
    const low = s <= 10;
    if (!low || blink()) text(`TIME ${Math.floor(s / 60)}:${pad(s % 60, 2)}`, 150, 11, low ? C.red : C.yellow);
    text(`SCORE ${pad(game.score, 6)}`, 232, 11, C.pink);
  }

  function drawShelf(s, hot) {
    const p = PRODUCTS[s.id];
    rect(s.x, s.y, s.w, s.h, C.shelfDark);
    rect(s.x, s.y, s.w, 3, C.shelf); rect(s.x, s.y + 14, s.w, 3, C.shelf); rect(s.x, s.y + 29, s.w, 3, C.shelf);
    const per = Math.floor((s.w - 4) / 12);
    for (let k = 0; k < per; k++) { rect(s.x + 4 + k * 12, s.y + 5, 9, 8, p.color); rect(s.x + 4 + k * 12, s.y + 19, 9, 8, p.color); }
    text(p.short, s.ix, s.iy + 4, p.color, s.w > 40 ? 6 : 5, 'center');
    if (hot) outline(s.x - 2, s.y - 2, s.w + 4, s.h + 4);
  }

  function drawBox(b, hot) {
    // New sites rise into the station from below, like they're coming off a conveyor.
    x.save();
    x.beginPath(); x.rect(b.x - 3, 115, b.w + 6, 75); x.clip();
    x.translate(0, b.slide);
    drawBoxBody(b, hot && !b.slide);
    x.restore();
  }

  function drawEmptyStation(st) {
    rect(st.x, 118, st.w, 70, '#1c1c30');
    const more = game.boxes.some((b) => !b.placed);
    text(more ? 'NEXT SITE…' : 'DONE', st.ix, 156, C.dim, 5, 'center');
  }

  function drawBoxBody(b, hot) {
    const place = PLACES[b.to];
    rect(b.x, b.y, b.w, b.h, C.panel);
    text(place.short, b.x + b.w / 2, b.y + 8, C.text, 6, 'center');
    const bx = b.x + b.w / 2 - 14;
    const by = b.y + 12;
    if (b.shipped) text('SHIPPED', b.x + b.w / 2, by + 14, C.cyan, 6, 'center');
    else if (b.picked) text('LOADING', b.x + b.w / 2, b.y + 18, C.yellow, 5, 'center');
    else if (b.sealed) {
      drawPalletBox(b.ix - 10, b.y + 34);
      if (b.ready) drawFlag(b.ix + 12, b.y + 14);
      else if (blink(2)) text('SHIFT: FORKLIFT', b.x + b.w / 2, b.y + 18, C.yellow, 4, 'center');
    } else drawCarton(bx, by, false);
    Object.keys(b.need).forEach((id, i) => {
      // Open lines get a bullet in the product's crate color; finished lines get a white check and go gray.
      const done = b.packed[id] >= b.need[id];
      const ly = b.y + 42 + i * 8;
      if (done) { rect(b.x + 3, ly - 2, 1, 1, C.text); rect(b.x + 4, ly - 1, 1, 1, C.text); rect(b.x + 5, ly - 2, 1, 1, C.text); rect(b.x + 6, ly - 3, 1, 1, C.text); rect(b.x + 7, ly - 4, 1, 1, C.text); }
      else rect(b.x + 3, ly - 4, 4, 4, PRODUCTS[id].color);
      text(`${PRODUCTS[id].short} ${b.packed[id]}/${b.need[id]}`, b.x + 10, ly, done ? C.dim : PRODUCTS[id].color, 5);
    });
    if (b.wave > game.wave) {
      x.globalAlpha = 0.75; rect(b.x, b.y, b.w, b.h, '#101020'); x.globalAlpha = 1;
      text(`GRADE ${game.waves[b.wave].grade}`, b.x + b.w / 2, b.y + 30, C.yellow, 6, 'center');
      text('NEXT AISLE', b.x + b.w / 2, b.y + 38, C.dim, 5, 'center');
    }
    if (hot) outline(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  }

  function drawCarton(bx, by, sealed) {
    rect(bx, by + 2, 28, 18, C.box);
    if (sealed) { rect(bx, by + 2, 28, 3, C.boxDark); rect(bx, by + 9, 28, 4, C.green); }
    else { rect(bx - 3, by, 8, 4, C.boxDark); rect(bx + 23, by, 8, 4, C.boxDark); rect(bx + 12, by + 2, 4, 18, C.boxDark); }
  }

  function drawDock() {
    const d = DOCK;
    rect(d.x, d.y, d.w, d.h, '#1a1a2e');
    for (let j = d.y + 2; j < d.y + d.h; j += 8) rect(d.x, j, 2, 4, C.yellow); // hazard edge
    text('DOCK 3', d.x + d.w / 2, 30, C.yellow, 8, 'center');
    text('OUTBOUND', d.x + d.w / 2, 38, C.dim, 5, 'center');
    const off = truckOffset();
    const tx = TRUCK.x + off;
    const inside = TRUCK.floor - TRUCK.top - 8;
    x.save(); x.beginPath(); x.rect(d.x + 2, d.y, d.w - 2, d.h); x.clip();
    // Trailer, cut away so you can see inside; rear door open toward the warehouse.
    rect(tx, TRUCK.top, TRUCK.len, 8, C.text);
    text('AMPLIFY', tx + TRUCK.len / 2, TRUCK.top + 6.5, C.pink, 6, 'center');
    rect(tx, TRUCK.top + 8, TRUCK.len, inside, '#12122a');
    rect(tx + TRUCK.len - 3, TRUCK.top + 8, 3, inside, C.text);
    rect(tx, TRUCK.floor, TRUCK.len, 3, '#9a9ab0');
    rect(tx - 4, TRUCK.top, 3, 18, '#cfcfe0'); // open door
    game.loaded.forEach((l) => drawPalletBox(l.slot + off, FLOOR_Y + 9 - l.tier * TIER));
    drawTire(tx + 6, TRUCK.floor + 3); drawTire(tx + 18, TRUCK.floor + 3);
    // Cab
    rect(tx + TRUCK.len, TRUCK.floor - 22, 18, 25, C.pink);
    rect(tx + TRUCK.len + 7, TRUCK.floor - 18, 9, 7, C.cyan);
    drawTire(tx + TRUCK.len + 6, TRUCK.floor + 3);
    x.restore();
    const cx = d.x + d.w / 2;
    if (!game.boss) {
      if (off > 0) text('ON ITS WAY!', cx, 140, C.cyan, 7, 'center');
      else text(`LOADED ${game.loaded.length}/${game.boxes.length}`, cx, 140, C.text, 6, 'center');
      return;
    }
    if (off > 0) text('ON ITS WAY!', cx, 131, C.cyan, 7, 'center');
    else text(`LOADED ${game.loaded.length}/${game.boxes.length}`, cx, 130, C.text, 6, 'center');
    text(`STAGING ${game.staging.length}/${STAGE_X.length}`, cx, 141, game.staging.length >= STAGE_X.length ? C.red : C.yellow, 5, 'center');
    STAGE_X.forEach((sx) => rect(sx, STAGE_Y + 4, 20, 1, '#3a3a5a')); // floor marks
    game.staging.forEach((b) => drawPalletBox(Math.round(b.sx), STAGE_Y));
    const waiting = game.boxes.filter((b) => !b.placed);
    text('UP NEXT', cx, 174, C.dim, 5, 'center');
    text(waiting.length ? PLACES[waiting[0].to].short + (waiting.length > 1 ? ` +${waiting.length - 1}` : '') : '—', cx, 182, C.dim, 5, 'center');
  }

  /** Gray tire with a light hub, so it reads against the dark dock floor. */
  function drawTire(tx, ty) {
    rect(tx, ty, 8, 6, '#5c5c78');
    rect(tx + 3, ty + 2, 2, 2, '#cfcfe0');
  }

  const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));

  /** The truck pulls away at the end of the order. */
  function truckOffset() {
    return game.departing === null ? 0 : Math.min(1, game.departing / DEPART_TIME) * 100;
  }

  /** A sealed carton strapped to a pallet; (px, py) is the pallet's top-left. */
  function drawPalletBox(px, py) {
    rect(px, py, 20, 3, C.shelf);
    rect(px + 1, py + 3, 3, 1, C.shelfDark); rect(px + 9, py + 3, 3, 1, C.shelfDark); rect(px + 16, py + 3, 3, 1, C.shelfDark);
    rect(px + 1, py - 12, 18, 12, C.box);
    rect(px + 1, py - 12, 18, 2, C.boxDark);
    rect(px + 1, py - 7, 18, 3, C.green);
  }

  function drawFlag(fx, fy) {
    rect(fx, fy, 1, 18, C.text);
    const wave = Math.floor(clock * 4) % 2;
    rect(fx + 1, fy + wave, 8, 3, C.green);
    rect(fx + 1, fy + 3 - wave, 8, 2, C.green);
    text('READY', fx - 22, fy + 5, C.green, 5);
  }

  /** Drawn facing left; mirrored when it drives right. Forks, mast and any load lead the way. */
  function drawForklift() {
    const f = game.fork;
    const fx = Math.round(f.x);
    const fy = Math.round(f.y);
    const lift = Math.round(f.lift);
    x.save();
    if (f.dir > 0) { x.translate(2 * fx + 14, 0); x.scale(-1, 1); } // mirror around the body's center
    if (f.load) drawPalletBox(fx - 22, fy + 9 - lift);
    rect(fx - 2, fy - 6, 2, 19, '#9a9ab0'); // mast
    rect(fx - 21, fy + 12 - lift, 19, 2, '#cfcfe0'); // forks
    rect(fx, fy + 3, 14, 8, C.yellow); // body
    rect(fx + 10, fy + 1, 4, 10, C.orange); // counterweight
    rect(fx + 2, fy - 6, 8, 1, '#000'); rect(fx + 2, fy - 5, 1, 8, '#000'); rect(fx + 9, fy - 5, 1, 8, '#000'); // cage
    rect(fx + 4, fy - 2, 4, 4, C.skin); // driver
    rect(fx + 1, fy + 11, 4, 4, '#000'); rect(fx + 9, fy + 11, 4, 4, '#000'); // wheels
    if (f.steps.length) rect(fx + 12, fy - 3, 2, 2, Math.floor(clock * 6) % 2 ? C.orange : C.red); // beacon while working
    x.restore();
  }

  function outline(ox, oy, w, h) {
    if (!blink(5)) return;
    x.strokeStyle = C.yellow; x.lineWidth = 1; x.strokeRect(Math.round(ox) + 0.5, Math.round(oy) + 0.5, w - 1, h - 1);
  }

  function drawPlayer() {
    const p = game.player;
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    const walk = Math.floor(p.step) % 2;
    drawCharacter(CHARACTERS[charIndex], px, py, p.dir, walk);
    if (game.cap > 1) {
      // Pick cart pushed ahead, with a case per slot.
      const cx0 = p.dir > 0 ? px + 12 : px - 18;
      rect(p.dir > 0 ? cx0 - 1 : cx0 + 16, py + 8, 1, 6, '#9a9ab0'); // handle
      rect(cx0, py + 12, 16, 4, '#6a6a8a');
      rect(cx0 + 1, py + 16, 3, 3, '#000'); rect(cx0 + 12, py + 16, 3, 3, '#000');
      p.cart.forEach((id, i) => rect(cx0 + 1 + i * 5, py + 7, 4, 5, PRODUCTS[id].color));
      if (p.cart.length) text(`${p.cart.length}/${game.cap}`, px + 6, py - 3, C.yellow, 6, 'center');
    } else if (p.cart.length) {
      const prod = PRODUCTS[p.cart[0]];
      rect(p.dir > 0 ? px + 11 : px - 9, py + 6, 8, 7, prod.color);
      text(prod.short, px + 6, py - 3, prod.color, 6, 'center');
    }
  }

  function drawFooter() {
    rect(0, 190, W, 10, '#000');
    const cart = game.player.cart;
    const what = cart.length ? cart.map((id) => PRODUCTS[id].short).join(' · ') : 'EMPTY';
    text(`${game.cap > 1 ? 'CART' : 'HOLDING'}: ${what}`, 4, 198, cart.length ? C.yellow : C.dim, 6);
    if (DEMO) { if (blink(2)) text('AUTOPLAY DEMO · CLICK OR PRESS A KEY FOR SOUND', W - 4, 198, C.yellow, 5, 'right'); return; }
    text(game.cap > 1 ? 'SPACE PICK/PACK  SHIFT FORKLIFT  R RETURN  P PAUSE' : 'SPACE GRAB/DROP  SHIFT FORKLIFT  R RETURN  P PAUSE  N MUSIC', W - 4, 198, C.dim, 5, 'right');
  }

  function drawFloaters() {
    game.floaters.forEach((f) => {
      x.globalAlpha = Math.max(0, 1 - f.t / 1.2);
      text(f.text, f.x, f.y, f.color, 6, 'center');
    });
    x.globalAlpha = 1;
  }

  function drawPlay() {
    const t = target();
    drawFloor();
    game.shelves.forEach((s) => drawShelf(s, t && t.obj === s));
    game.stations.forEach((st) => {
      if (!st.box || st.box.slide) drawEmptyStation(st);
      if (st.box) drawBox(st.box, t && t.obj === st.box);
    });
    drawDock();
    drawForklift();
    drawPlayer();
    drawFloaters();
    drawHud();
    drawFooter();
    if (game.banner && game.splash <= 0) {
      rect(0, 84, DOCK.x, 22, 'rgba(0,0,0,0.75)');
      text(game.banner.text, DOCK.x / 2, 99, C.yellow, 9, 'center');
    }
    if (game.splash > 0) drawBossSplash();
    if (mode === 'paused') {
      x.fillStyle = 'rgba(0,0,0,0.65)'; x.fillRect(0, 16, W, H - 16);
      text('PAUSED', W / 2, 96, C.yellow, 14, 'center');
      text('PRESS P TO KEEP PACKING', W / 2, 114, C.text, 7, 'center');
    }
  }

  function drawBossSplash() {
    const lv = LEVELS[game.level];
    const cases = game.boxes.reduce((a, b) => a + Object.values(b.need).reduce((s2, v) => s2 + v, 0), 0);
    const sites = new Set(game.boxes.map((b) => b.to)).size;
    const products = game.waves.reduce((a, wv) => a + wv.products.length, 0);
    x.fillStyle = 'rgba(8,8,18,0.92)'; x.fillRect(0, 16, W, H - 16);
    const col = blink(6) ? C.red : C.yellow;
    text('! BOSS ORDER !', W / 2 + 2, 62, C.pink, 20, 'center'); text('! BOSS ORDER !', W / 2, 60, col, 20, 'center');
    text(`${lv.order} · ${lv.title.toUpperCase()}`, W / 2, 82, C.cyan, 9, 'center');
    text(`${sites} SITES · ${products} PRODUCTS · ${cases} CASES · ${game.waves.length} WAVES`, W / 2, 104, C.text, 7, 'center');
    text('ONE GRADE AISLE PER WAVE · SHIFT STAGES A PALLET, NEXT SITE ROLLS IN', W / 2, 124, C.dim, 6, 'center');
    text(`YOUR PICK CART HOLDS ${game.cap} · R RETURNS ONE`, W / 2, 136, C.dim, 6, 'center');
    text(`GET READY… ${Math.ceil(game.splash)}`, W / 2, 162, C.yellow, 9, 'center');
  }

  /** A character sprite: map for head and torso (mirrored when facing left), then two walking legs. s = pixel size. */
  function drawCharacter(ch, ox, oy, dir, walk, s = 1) {
    ch.map.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== '.') rect(ox + (dir < 0 ? 11 - i : i) * s, oy + y * s, s, s, ch.palette[k]);
      }
    });
    rect(ox + 2 * s, oy + 14 * s, 3 * s, (walk ? 5 : 4) * s, ch.legs);
    rect(ox + 7 * s, oy + 14 * s, 3 * s, (walk ? 4 : 5) * s, ch.legs);
  }

  function openSelect() {
    mode = 'select';
    tone(988, 0.06); tone(1319, 0.1, 'square', 0.06);
  }

  /** Character select: left/right to choose, Space or Enter to clock in, Esc to go back. */
  function selectKey(key) {
    const k = key.toLowerCase();
    const n = CHARACTERS.length;
    if (k === 'arrowleft' || k === 'a') { charIndex = (charIndex + n - 1) % n; sfx.pick(); }
    else if (k === 'arrowright' || k === 'd') { charIndex = (charIndex + 1) % n; sfx.pick(); }
    else if (k === ' ' || k === 'enter') {
      localStorage.setItem(CHAR_KEY, CHARACTERS[charIndex].id);
      newGame(); sfx.ship();
    } else if (k === 'escape') mode = 'title';
  }

  function drawSelect() {
    drawFloor();
    rect(0, 0, W, H, 'rgba(13,13,26,0.6)');
    text('CHOOSE YOUR PICKER', W / 2+ 1, 37, C.pink, 12, 'center');
    text('CHOOSE YOUR PICKER', W / 2, 36, C.yellow, 12, 'center');
    const n = CHARACTERS.length;
    const s = 3; // sprite pixel size on this screen
    const slot = Math.min(64, Math.floor(300 / n));
    const x0 = W / 2 - (slot * n) / 2;
    CHARACTERS.forEach((ch, i) => {
      const cx = x0 + slot * i + slot / 2;
      const on = i === charIndex;
      if (on) { rect(cx - 26, 54, 52, 92, '#22223a'); outline(cx - 26, 54, 52, 92); }
      const bob = on ? Math.floor(clock * 4) % 2 : 0;
      drawCharacter(ch, cx - 18, 64 - bob, 1, on ? Math.floor(clock * 4) % 2 : 0, s);
      text(ch.name, cx, 138, on ? C.yellow : C.dim, 6, 'center');
    });
    text('← → CHOOSE', W / 2, 166, C.text, 6, 'center');
    if (blink(2)) text('SPACE TO CLOCK IN', W / 2, 180, C.cyan, 8, 'center');
    text('ESC BACK', W - 4, 196, C.dim, 5, 'right');
  }

  function drawTitle() {
    drawFloor();
    rect(0, 0, W, H, 'rgba(13,13,26,0.55)');
    // Stack of cartons
    drawCarton(40, 120, true); drawCarton(70, 120, false); drawCarton(55, 100, true);
    drawCarton(250, 120, false); drawCarton(220, 120, true); drawCarton(236, 100, false);
    text('PICK', W / 2 + 2, 52, C.pink, 22, 'center'); text('PICK', W / 2, 50, C.yellow, 22, 'center');
    text('PACK · SHIP!', W / 2 + 2, 76, C.pink, 16, 'center'); text('PACK · SHIP!', W / 2, 74, C.cyan, 16, 'center');
    text('GET EVERY SCHOOL THEIR MATERIALS', W / 2, 96, C.text, 6, 'center');
    if (blink(2)) text('INSERT COIN', W / 2, 120, C.yellow, 10, 'center');
    text('DRAG IN THE QUARTER · OR PRESS ENTER', W / 2, 131, C.text, 5, 'center');
    text('HOW TO PLAY: SEE THE CARD BELOW ↓', W / 2, 160, C.dim, 6, 'center');
    text(`HI SCORE ${pad(hiScore, 6)}`, W / 2, 182, C.pink, 7, 'center');
    text('M SOUND · N MUSIC', W - 4, 196, C.dim, 5, 'right');
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    update(dt);
    if (mode === 'title') drawTitle();
    else if (mode === 'select') drawSelect();
    else if (game && mode !== 'labels') drawPlay();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- Packing labels (the allocation draft) ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /** Deterministic fake barcode from the tracking number. */
  function bars(code) {
    let seed = 0;
    for (const ch of code) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
    let html = '';
    for (let i = 0; i < 64; i++) {
      seed = (seed * 37 + 11) % 9973;
      html += `<span style="width:${1 + (seed % 3)}px"></span><span class="gap" style="width:${1 + ((seed >> 3) % 2)}px"></span>`;
    }
    return html;
  }

  /** One record per ship-to: its boxes' needs and packed counts added together. */
  function siteGroups() {
    const bySite = new Map();
    game.boxes.forEach((b) => {
      const g = bySite.get(b.to) || { to: b.to, need: {}, packed: {}, boxes: [] };
      Object.keys(b.need).forEach((k) => { g.need[k] = (g.need[k] || 0) + b.need[k]; g.packed[k] = (g.packed[k] || 0) + b.packed[k]; });
      g.boxes.push(b);
      bySite.set(b.to, g);
    });
    return [...bySite.values()].map((g) => ({ ...g, shipped: g.boxes.every((b) => b.shipped) }));
  }

  function labelHtml(g, i, total, lv) {
    const place = PLACES[g.to];
    const trk = `1Z ${lv.order.slice(3)} ${pad(i + 1, 2)} ${pad((lv.order.charCodeAt(5) * (i + 7) * 7919) % 100000, 5)} ${pad(i * 431 + 7, 4)}`;
    const ids = Object.keys(g.need);
    const packedCount = ids.reduce((a, k) => a + g.packed[k], 0);
    const short = ids.reduce((a, k) => a + Math.max(0, g.need[k] - g.packed[k]), 0);
    const tilt = [-0.6, 0.5, -0.3, 0.7][i % 4];
    const shippedBoxes = g.boxes.filter((b) => b.shipped).length;
    const stamp = g.shipped ? '<div class="stamp stamp--ok">SHIPPED</div>'
      : shippedBoxes ? `<div class="stamp stamp--short">PARTIAL ${shippedBoxes}/${g.boxes.length}</div>`
        : `<div class="stamp stamp--short">${short ? `SHORT ${short}` : 'NOT SHIPPED'}</div>`;
    return `<article class="label" style="--tilt:${tilt}deg" aria-label="Packing label for ${esc(place.name)}">
      <div class="label__row label__from"><div><small>From</small>Amplify Fulfillment<br>Dock 3</div><div class="label__svc" aria-hidden="true">A</div></div>
      <div class="label__row label__to"><small>Ship to</small><strong>${esc(place.name)}</strong>${esc(place.street)}<br>${esc(CITY)}<br><span class="label__type">${esc(place.type)}</span></div>
      <div class="label__row label__barcode"><div class="bars" aria-hidden="true">${bars(trk)}</div><div class="label__trk">TRK# ${trk}</div></div>
      <div class="label__row"><table class="contents"><thead><tr><th>Contents</th><th class="n">Packed</th><th class="n">Ordered</th></tr></thead>
        <tbody>${ids.map((k) => `<tr class="${g.packed[k] < g.need[k] ? 'short' : ''}"><td>${esc(PRODUCTS[k].name)}</td><td class="n">${g.packed[k]}</td><td class="n">${g.need[k]}</td></tr>`).join('')}</tbody></table></div>
      <div class="label__row label__foot"><span>Order ${lv.order}</span><span>Ship-to ${i + 1} of ${total}</span><span>${g.boxes.length > 1 ? `${g.boxes.length} pallets · ` : ''}Wt ${packedCount * 4} lb</span></div>
      ${stamp}
    </article>`;
  }

  /** Boss order manifest: one grid per wave, sites down the side, the aisle's products across. */
  function manifestHtml(lv) {
    const tables = game.waves.map((wv, wi) => {
      const boxes = game.boxes.filter((b) => b.wave === wi);
      const cell = (b, id) => {
        if (!b.need[id]) return '<td class="n dim">·</td>';
        return `<td class="n${b.packed[id] < b.need[id] ? ' short' : ''}">${b.packed[id]}/${b.need[id]}</td>`;
      };
      const totals = wv.products.map((id) => {
        const need = boxes.reduce((a, b) => a + (b.need[id] || 0), 0);
        const packed = boxes.reduce((a, b) => a + (b.packed[id] || 0), 0);
        return need ? `<td class="n${packed < need ? ' short' : ''}">${packed}/${need}</td>` : '<td class="n dim">·</td>';
      });
      return `<table class="manifest__table">
        <caption>Wave ${wi + 1} · Grade ${esc(wv.grade)} aisle</caption>
        <thead><tr><th>Ship to</th>${wv.products.map((id) => `<th class="n">${esc(PRODUCTS[id].short.replace(/^G\S+ /, ''))}</th>`).join('')}<th>Status</th></tr></thead>
        <tbody>${boxes.map((b) => `<tr><td>${esc(PLACES[b.to].name)}</td>${wv.products.map((id) => cell(b, id)).join('')}<td>${b.shipped ? 'Shipped' : b.sealed ? 'Not loaded' : 'Short'}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td>Total cases</td>${totals.join('')}<td></td></tr></tfoot>
      </table>`;
    }).join('');
    return `<section class="manifest" aria-label="Manifest">
      <div class="manifest__head"><strong>Manifest · Bill of lading</strong><span>${lv.order} · ${esc(lv.title)} · Oak Valley USD</span></div>
      ${tables}
    </section>`;
  }

  function showLabels(cleared) {
    const lv = LEVELS[game.level];
    const groups = siteGroups();
    const shippedBoxes = game.boxes.filter((b) => b.shipped).length;
    const last = game.level === LEVELS.length - 1;
    game.cleared = cleared;
    const next = cleared && !last ? 'Next order ▶' : 'Play again ▶';
    const headline = cleared ? (last ? 'All orders shipped!' : 'Order shipped!') : "Time's up!";
    const counts = game.boss
      ? `${shippedBoxes} of ${game.boxes.length} pallets to ${groups.length} sites`
      : `${shippedBoxes} of ${game.boxes.length} boxes shipped`;
    labelsEl.innerHTML = `<div class="sheet">
      <header class="sheet__head">
        <div><h1>Allocation draft · ${lv.order}</h1><p>${headline} Oak Valley USD · ${counts}${cleared && game.bonus ? ` · time bonus +${game.bonus}` : ''}</p></div>
        <div class="sheet__score">SCORE ${pad(game.score, 6)}<span>HI ${pad(hiScore, 6)}</span></div>
      </header>
      ${game.boss ? manifestHtml(lv) : ''}
      <div class="labels">${groups.map((g, i) => labelHtml(g, i, groups.length, lv)).join('')}</div>
      <div class="sheet__actions">
        <span class="sheet__note">Each label is one ship-to on the order. Saving keeps it as a draft; nothing ships for real.</span>
        <button type="button" class="arcade-btn" data-act="save">Save draft</button>
        <button type="button" class="arcade-btn arcade-btn--go" data-act="next">${next}</button>
      </div></div>`;
    labelsEl.hidden = false;
    mode = 'labels';
    labelsEl.querySelector('[data-act="next"]').focus();
  }

  function continueFromLabels() {
    labelsEl.hidden = true;
    const last = game.level === LEVELS.length - 1;
    if (DEMO) { startDemo(); return; }
    if (game.cleared && !last) { game.ending = false; game.bonus = 0; startLevel(game.level + 1); }
    else { mode = 'title'; game = null; music('title'); }
    cv.focus();
  }

  // ---------- Autoplay demo (index.html?demo) ----------
  // Plays the boss order by itself at normal walking speed, using the same moves a player has.
  function startDemo() {
    game = { level: 0, score: 0 };
    startLevel(LEVELS.length - 1);
  }

  const bot = { wait: 0 };

  /** Steering for the autopilot: returns { dx, dy } and presses Space/Shift when it arrives. */
  function botInput(dt) {
    const p = game.player;
    if (bot.wait > 0) { bot.wait -= dt; return { dx: 0, dy: 0 }; }
    const open = game.stations.map((st) => st.box).filter((b) => b && !b.picked && !b.slide && b.wave <= game.wave);
    const room = !game.boss || game.staging.length < STAGE_X.length;
    const sealed = room && open.find((b) => b.sealed && !b.ready);
    const focus = open.find((b) => !b.sealed);
    // Cases the focus box still needs that aren't already in the cart.
    const missing = [];
    if (focus) {
      const inCart = {};
      p.cart.forEach((id) => { inCart[id] = (inCart[id] || 0) + 1; });
      Object.keys(focus.need).forEach((id) => {
        const left = focus.need[id] - focus.packed[id] - (inCart[id] || 0);
        for (let i = 0; i < left; i++) missing.push(id);
      });
    }
    let goal = null;
    let key = 'space';
    if (sealed && !p.cart.length) { goal = { obj: sealed, y: LANE.bottom }; key = 'shift'; }
    else if (focus && p.cart.length && (p.cart.length >= game.cap || !missing.length)) goal = { obj: focus, y: LANE.bottom };
    else if (focus && missing.length) goal = { obj: game.shelves.find((s2) => s2.id === missing[0]), y: LANE.top };
    else if (sealed) { goal = { obj: sealed, y: LANE.bottom }; key = 'shift'; }
    if (!goal || !goal.obj) return { dx: 0, dy: 0 };

    const gx = goal.obj.ix - 6;
    const ddx = gx - p.x;
    const ddy = goal.y - p.y;
    if (Math.abs(ddx) < 1.5 && Math.abs(ddy) < 1.5) {
      const t = target();
      if (t && t.obj === goal.obj) { (key === 'shift' ? callForklift : act)(); bot.wait = 0.2; }
      return { dx: 0, dy: 0 };
    }
    return { dx: Math.abs(ddx) < 1.5 ? 0 : Math.sign(ddx), dy: Math.abs(ddy) < 1.5 ? 0 : Math.sign(ddy) };
  }

  // Testing hook: index.html?debug exposes the game so a playtest can teleport and act.
  if (location.search.includes('debug')) {
    window.__pps = { get game() { return game; }, act, setTime: (s) => { game.timeLeft = s; }, level: (i) => { newGame(); startLevel(i); } };
  }

  if (DEMO) {
    startDemo();
    window.addEventListener('pointerdown', () => { if (window.Chip) Chip.resume(); });
  }

  // ---------- Quarter: drag it into the cabinet's coin slot to start ----------
  const quarter = document.querySelector('.quarter');
  const slot = document.querySelector('.coin');
  if (quarter && slot) {
    let drag = null;
    const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const moveTo = (dx, dy, extra = '') => { quarter.style.transform = `translate(${dx}px, ${dy}px) ${extra}`; };
    const goHome = () => { quarter.classList.remove('quarter--drag', 'quarter--in'); quarter.style.transform = ''; };

    quarter.addEventListener('pointerdown', (e) => {
      if (quarter.classList.contains('quarter--in')) return;
      drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      quarter.setPointerCapture(e.pointerId);
      quarter.classList.add('quarter--drag');
    });
    quarter.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
      moveTo(drag.dx, drag.dy);
    });
    quarter.addEventListener('pointerup', () => {
      if (!drag) return;
      const { dx, dy } = drag;
      drag = null;
      quarter.classList.remove('quarter--drag');
      const q = mid(quarter.getBoundingClientRect());
      const s = slot.getBoundingClientRect();
      const hit = q.x > s.left - 12 && q.x < s.right + 12 && q.y > s.top - 12 && q.y < s.bottom + 12;
      if (!hit || mode !== 'title' || DEMO) {
        if (hit) tone(110, 0.2, 'sawtooth', 0, 0.05); // slot's closed mid-game
        goHome();
        return;
      }
      // Drop it in edge-first at the slit, then start the order.
      const slit = mid(slot.querySelector('i').getBoundingClientRect());
      quarter.classList.add('quarter--in');
      moveTo(dx + slit.x - q.x, dy + slit.y - q.y, 'scaleX(0.15)');
      slot.classList.add('coin--clink');
      tone(1568, 0.05, 'square', 0, 0.05); tone(2093, 0.14, 'square', 0.06, 0.05);
      setTimeout(() => {
        slot.classList.remove('coin--clink');
        if (mode === 'title') openSelect();
      }, 380);
      setTimeout(goHome, 1500); // a fresh quarter for next time
    });
    quarter.addEventListener('pointercancel', () => { drag = null; goHome(); });
  }

  labelsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    if (btn.dataset.act === 'save') { btn.textContent = 'Draft saved ✓'; btn.disabled = true; sfx.drop(); }
    else continueFromLabels();
  });
})();
