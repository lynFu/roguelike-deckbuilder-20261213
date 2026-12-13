// Ashen Arcana — a roguelike deckbuilder. Carry the last candle through the
// reliquary: read enemy intents, spend energy, build your deck room by room,
// and face the Cinder Abbess at the top of the map.
import { CARDS, ENEMIES, RELICS, REWARD_POOL, STARTER_DECK } from './data.js';
import { makeRng, clamp } from './random.js';
import { PAL, g, text, panel, button, bar, chip, drawIcon, background, drawHero, drawEnemy, drawCard, drawCardBack } from './art.js';
import { sfx } from './sound.js';

const P = window.PIXI;
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const app = new P.Application({ width: W, height: H, background: 0x0d0a1a, antialias: true, resolution: 1 });
document.getElementById('stage').appendChild(app.view);
function fitCanvas() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  app.view.style.width = `${Math.floor(W * s)}px`;
  app.view.style.height = `${Math.floor(H * s)}px`;
}
addEventListener('resize', fitCanvas); fitCanvas();

const world = new P.Container(); app.stage.addChild(world);
const ui = new P.Container(); ui.sortableChildren = true; world.addChild(ui);
const fxLayer = new P.Container(); world.addChild(fxLayer);
const fxG = g(); fxLayer.addChild(fxG);

let animatables = [];   // {c, baseY, phase, amp} gentle bobbing
let floaters = [];      // rising damage / info numbers
let particles = [];     // ember sparks
let shake = 0;
let elapsed = 0;
app.ticker.add((delta) => {
  const dt = Math.min(0.05, delta / 60);
  elapsed += dt;
  for (const a of animatables) {
    a.c.y = a.baseY + Math.sin(elapsed * 2.1 + a.phase) * a.amp;
    if (a.pulse) { const s = a.baseScale * (1 + Math.sin(elapsed * 4 + a.phase) * 0.09); a.c.scale.set(s); }
  }
  fxG.clear();
  particles = particles.filter((p) => (p.life -= dt) > 0);
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.vx *= 0.985;
    fxG.beginFill(p.color, clamp(p.life / p.maxLife, 0, 1) * 0.95);
    fxG.drawCircle(p.x, p.y, p.r * clamp(p.life / p.maxLife, 0.25, 1));
    fxG.endFill();
  }
  floaters = floaters.filter((f) => (f.life -= dt) > 0);
  for (const f of floaters) {
    f.c.y -= 46 * dt;
    f.c.alpha = clamp(f.life / 0.45, 0, 1);
    const s = f.baseScale * (1 + Math.max(0, f.life - f.maxLife + 0.18) * 1.6);
    f.c.scale.set(s);
  }
  if (shake > 0.2) {
    world.position.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= Math.pow(0.001, dt);
  } else world.position.set(0, 0);
  // ambient candle motes
  if (!SHOT && Math.random() < 0.25) {
    particles.push({ x: Math.random() * W, y: H - 60 - Math.random() * 160, vx: (Math.random() - 0.5) * 14,
      vy: -18 - Math.random() * 26, grav: -6, r: 1.6 + Math.random() * 2, color: 0xffc46b, life: 2.4, maxLife: 2.4 });
  }
});
const sleep = (ms) => new Promise((r) => setTimeout(r, SHOT ? 0 : ms));
function floater(x, y, str, color = 0xffe9a8, size = 30, life = 1.15) {
  const t = text(str, size, color, { bold: true, anchor: 0.5, shadow: true, strokeThickness: 4 });
  t.position.set(x + (Math.random() - 0.5) * 26, y);
  fxLayer.addChild(t);
  floaters.push({ c: t, life, maxLife: life, baseScale: 1 });
}
function burst(x, y, color = PAL.ember, n = 22, speed = 210, life = 0.8) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.25 + Math.random() * 0.95);
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, grav: 320,
      r: 2 + Math.random() * 3.4, color: Math.random() < 0.3 ? 0xffe9a8 : color,
      life: life * (0.6 + Math.random() * 0.7), maxLife: life });
  }
}

// ---------------------------------------------------------------- state
let G = null;
function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng, screen: 'title',
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], floor: 0, map: genMap(rng), currentNode: null, visited: new Set(),
    battle: null, reward: null, shop: null, event: null, message: '',
    stats: { turns: 0, cards: 0, damage: 0, slain: 0, goldEarned: 0 },
  };
  return G;
}
function genMap(rng) {
  const rows = [];
  const rowCount = 8;
  for (let r = 0; r < rowCount; r++) {
    const cols = r === rowCount - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < cols; i++) {
      let type = 'battle';
      if (r === rowCount - 1) type = 'boss';
      else if (r === rowCount - 2) type = 'rest';
      else if (r > 0) {
        const roll = rng.next();
        type = roll < 0.52 ? 'battle' : roll < 0.66 ? 'event' : roll < 0.78 ? 'shop'
          : roll < 0.9 && r >= 2 ? 'elite' : 'rest';
      }
      nodes.push({
        id: `${r}-${i}`, row: r, col: i, type,
        x: cols === 1 ? 640 : 400 + (i / (cols - 1)) * 480 + rng.range(-22, 22),
        y: 614 - r * 57, edges: [],
      });
    }
    rows.push(nodes);
  }
  for (let r = 0; r < rowCount - 1; r++) {
    for (const node of rows[r]) {
      const sorted = rows[r + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    for (const next of rows[r + 1]) {
      if (!rows[r].some((n) => n.edges.includes(next.id))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.x - next.x) - Math.abs(b.x - next.x))[0];
        nearest.edges.push(next.id);
      }
    }
  }
  return rows;
}
const allNodes = () => G.map.flat();
const nodeById = (id) => allNodes().find((n) => n.id === id);
function availableNodes() {
  if (!G.currentNode) return G.map[0];
  return G.currentNode.edges.map(nodeById).filter(Boolean);
}
function effCard(inst) {
  const base = CARDS[inst.id];
  const def = { ...base, id: inst.id, upgraded: inst.up };
  if (inst.up) {
    if (def.dmg) def.dmg += 3;
    if (def.block) def.block += 3;
    if (def.burn) def.burn += 1;
    def.text = base.text.replace(/\d+/, (m) => String(Number(m) + 3));
  }
  return def;
}
const hasRelic = (id) => G.relics.includes(id);
function gainRelic(id) {
  if (hasRelic(id)) { G.gold += 40; return; }
  G.relics.push(id);
  if (id === 'heart') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
}
function randomRelic() {
  const left = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return left.length ? G.rng.pick(left) : null;
}
function rollRewardCards(n = 3) {
  const out = [];
  while (out.length < n) {
    const roll = G.rng.next();
    const rarity = roll < 0.55 ? 'common' : roll < 0.87 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(G.rng.pick(pool));
  }
  return out;
}

// ---------------------------------------------------------------- battle
function makeEnemy(kind, floor) {
  const def = ENEMIES[kind];
  const hp = G.rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : floor * 2);
  return { kind, name: def.name, hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0,
    strength: 0, intent: null, patternIdx: G.rng.int(0, def.pattern.length - 1), dead: false, flash: 0 };
}
function rollIntent(enemy) {
  const def = ENEMIES[enemy.kind];
  const move = def.pattern[enemy.patternIdx % def.pattern.length];
  enemy.patternIdx++;
  enemy.intent = { ...move };
  if (move.dmg) enemy.intent.dmg = move.dmg + Math.floor(G.floor / 3);
}
function battleEnemiesFor(node) {
  const f = G.floor;
  if (node.type === 'boss') return ['abbess'];
  if (node.type === 'elite') return f >= 4 ? ['knight', 'imp'] : ['knight'];
  const combos = [['imp'], ['imp', 'imp'], ['hound'], ['wraith', 'imp'], ['acolyte'],
    ['hound', 'imp'], ['wraith', 'hound'], ['acolyte', 'imp'], ['hound', 'wraith']];
  return combos[Math.min(combos.length - 1, Math.floor(f * 1.15) + G.rng.int(0, 1))];
}
function startBattle(node, kinds) {
  const enemies = (kinds || battleEnemiesFor(node)).map((k) => makeEnemy(k, G.floor));
  enemies.forEach(rollIntent);
  G.battle = {
    node, enemies, turn: 1, energy: 3, maxEnergy: 3, block: hasRelic('seal') ? 8 : 0,
    strength: 0, dex: 0, weak: 0, vuln: 0, thorns: hasRelic('rosary') ? 2 : 0,
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    selected: -1, hoverEnemy: -1, busy: false, over: false,
  };
  if (hasRelic('bell')) G.battle.energy += 1;
  drawCards(5 + (hasRelic('quill') ? 1 : 0));
  G.screen = 'battle';
  G.message = node.type === 'boss' ? 'The Cinder Abbess rises from her throne of candles.'
    : node.type === 'elite' ? 'An elite guardian bars the way!' : 'Read their intents. Spend your energy well.';
}
function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n && b.hand.length < 10; i++) {
    if (!b.drawPile.length) {
      if (!b.discard.length) break;
      b.drawPile = G.rng.shuffle(b.discard); b.discard = [];
      floater(96, 500, 'Reshuffled!', PAL.teal, 21);
    }
    b.hand.push(b.drawPile.pop());
  }
}
function enemyPos(i) {
  const n = G.battle.enemies.length;
  const xs = n === 1 ? [880] : n === 2 ? [795, 1025] : [665, 855, 1045];
  return { x: xs[i] ?? 880, y: 472 };
}
function heroPos() { return { x: 248, y: 512 }; }
function damageEnemy(enemy, raw, opts = {}) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (!opts.pierce) {
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked; dmg -= blocked;
    if (blocked > 0) floater(enemyPos(G.battle.enemies.indexOf(enemy)).x, 330, `Blocked ${blocked}`, PAL.blue, 20);
  }
  enemy.hp -= dmg;
  G.stats.damage += dmg;
  const pos = enemyPos(G.battle.enemies.indexOf(enemy));
  if (dmg > 0) {
    floater(pos.x, 300, `-${dmg}`, opts.burn ? PAL.ember : 0xff6b6b, opts.big ? 42 : 32);
    burst(pos.x, 400, opts.burn ? PAL.ember : 0xff8a94, opts.big ? 34 : 20);
    shake = Math.max(shake, opts.big ? 13 : 7);
    sfx.hit();
  }
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0; G.stats.slain++;
    burst(pos.x, 410, PAL.amber, 46, 300, 1.1);
    floater(pos.x, 250, 'Slain!', PAL.amber, 30);
    sfx.death();
  }
  return dmg;
}
function damagePlayer(raw) {
  const b = G.battle;
  let dmg = raw;
  const blocked = Math.min(b.block, dmg);
  b.block -= blocked; dmg -= blocked;
  const pos = heroPos();
  if (blocked > 0) { floater(pos.x, 300, `Blocked ${blocked}`, PAL.blue, 21); sfx.block(); }
  if (dmg > 0) {
    G.hp -= dmg;
    floater(pos.x, 262, `-${dmg}`, 0xff6b6b, 36);
    burst(pos.x, 400, 0xff8a94, 24);
    shake = Math.max(shake, 11);
    sfx.hurt();
  }
  return dmg;
}
function calcHit(base, attackerWeak, targetVuln, strength) {
  let dmg = base + strength;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
async function playCard(handIdx, targetIdx) {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  const inst = b.hand[handIdx];
  if (!inst) return;
  const def = effCard(inst);
  if (def.cost > b.energy) { floater(640, 452, 'Not enough energy!', 0xff8a94, 24); sfx.click(); return; }
  b.busy = true; b.selected = -1;
  b.energy -= def.cost;
  b.hand.splice(handIdx, 1);
  G.stats.cards++;
  sfx.play();
  // ghost card flies to its target
  const from = handCardPos(handIdx, b.hand.length + 1);
  const to = def.target === 'self' ? heroPos()
    : def.target === 'all' ? { x: 880, y: 400 } : enemyPos(targetIdx);
  const ghost = drawCard(def, 128, 179, {});
  ghost.position.set(from.x, from.y); ghost.rotation = from.rot;
  fxLayer.addChild(ghost);
  render();
  const t0 = performance.now();
  await new Promise((resolve) => {
    const step = () => {
      const t = Math.min(1, (performance.now() - t0) / (SHOT ? 1 : 300));
      const e = 1 - Math.pow(1 - t, 3);
      ghost.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e - Math.sin(e * Math.PI) * 90);
      ghost.rotation = from.rot * (1 - e);
      ghost.scale.set(1 - e * 0.45);
      ghost.alpha = 1 - e * e * 0.55;
      if (Math.random() < 0.8) particles.push({ x: ghost.x, y: ghost.y + 60, vx: (Math.random() - 0.5) * 40,
        vy: 30, grav: -40, r: 2.6, color: PAL.amber, life: 0.5, maxLife: 0.5 });
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    step();
  });
  fxLayer.removeChild(ghost);
  // resolve effects
  const targets = def.target === 'all' ? b.enemies.filter((e) => !e.dead)
    : def.target === 'enemy' ? [b.enemies[targetIdx]].filter((e) => e && !e.dead) : [];
  if (def.dmg) {
    for (const enemy of targets) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        let base = def.dmg;
        if (def.execute && enemy.hp < enemy.maxHp / 2) base += def.execute;
        damageEnemy(enemy, calcHit(base, b.weak, enemy.vuln, b.strength), { big: base >= 14 });
        render(); await sleep(150);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.dead) continue;
    const pos = enemyPos(b.enemies.indexOf(enemy));
    if (def.burn) { enemy.burn += def.burn; floater(pos.x, 338, `Burn ${def.burn}`, PAL.ember, 21); sfx.burn(); }
    if (def.weak) { enemy.weak += def.weak; floater(pos.x, 338, `Weak ${def.weak}`, PAL.green, 21); }
    if (def.vuln) { enemy.vuln += def.vuln; floater(pos.x, 366, `Vulnerable ${def.vuln}`, PAL.violet, 21); }
  }
  const hp2 = heroPos();
  if (def.block) { const v = def.block + b.dex; b.block += v; floater(hp2.x, 306, `+${v} Block`, PAL.blue, 24); sfx.block(); burst(hp2.x, 420, PAL.blue, 14, 150); }
  if (def.strength) { b.strength += def.strength; floater(hp2.x, 276, `+${def.strength} Strength`, PAL.amber, 23); }
  if (def.dex) { b.dex += def.dex; floater(hp2.x, 276, `+${def.dex} Dexterity`, PAL.teal, 23); }
  if (def.thorns) { b.thorns += def.thorns; floater(hp2.x, 246, `+${def.thorns} Thorns`, PAL.green, 23); }
  if (def.energy) { b.energy += def.energy; floater(196, 520, `+${def.energy} Energy`, 0xbfeef2, 23); }
  if (def.heal) { G.hp = Math.min(G.maxHp, G.hp + def.heal); floater(hp2.x, 246, `+${def.heal} HP`, PAL.green, 25); sfx.heal(); }
  if (def.selfDmg) { G.hp -= def.selfDmg; floater(hp2.x, 246, `-${def.selfDmg} HP`, 0xff6b6b, 25); }
  if (def.draw) { drawCards(def.draw); sfx.draw(); }
  (def.exhaust ? b.exhaust : b.discard).push(inst);
  b.busy = false;
  render();
  checkBattleEnd();
}
function checkBattleEnd() {
  const b = G.battle;
  if (!b || b.over) return;
  if (G.hp <= 0) {
    b.over = true; G.hp = 0; sfx.lose();
    setTimeout(() => { G.screen = 'defeat'; render(); }, SHOT ? 0 : 900);
    return;
  }
  if (b.enemies.every((e) => e.dead)) {
    b.over = true;
    const node = b.node;
    if (hasRelic('vial')) G.hp = Math.min(G.maxHp, G.hp + 4);
    if (node.type === 'boss') {
      sfx.win();
      setTimeout(() => { G.screen = 'victory'; render(); }, SHOT ? 0 : 900);
      return;
    }
    const gold = node.type === 'elite' ? G.rng.int(42, 58) : G.rng.int(16, 30);
    G.gold += gold; G.stats.goldEarned += gold;
    G.reward = { cards: rollRewardCards(3), gold, relic: node.type === 'elite' ? randomRelic() : null, picked: false };
    if (G.reward.relic) gainRelic(G.reward.relic);
    sfx.coin();
    setTimeout(() => { G.screen = 'reward'; render(); }, SHOT ? 0 : 800);
  }
}
async function endTurn() {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  b.busy = true; b.selected = -1;
  b.discard.push(...b.hand); b.hand = [];
  G.stats.turns++;
  render();
  await sleep(320);
  for (const enemy of b.enemies) {
    if (enemy.dead || G.hp <= 0) continue;
    const pos = enemyPos(b.enemies.indexOf(enemy));
    if (enemy.burn > 0) {
      damageEnemy(enemy, enemy.burn, { pierce: true, burn: true });
      enemy.burn = Math.max(0, enemy.burn - 1);
      render(); await sleep(420);
      if (enemy.dead) continue;
    }
    const intent = enemy.intent;
    enemy.block = 0;
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        const dmg = calcHit(intent.dmg, enemy.weak, b.vuln, enemy.strength);
        burst(heroPos().x + 30, 400, 0xff8a94, 16);
        damagePlayer(dmg);
        if (b.thorns > 0 && dmg >= 0) damageEnemy(enemy, b.thorns, { pierce: true });
        render(); await sleep(430);
        if (G.hp <= 0) break;
      }
    } else if (intent.kind === 'block') {
      enemy.block += intent.block;
      if (intent.strength) enemy.strength += intent.strength;
      floater(pos.x, 300, `+${intent.block} Block`, PAL.blue, 23);
      sfx.block(); render(); await sleep(380);
    } else if (intent.kind === 'buff') {
      enemy.strength += intent.strength || 0;
      floater(pos.x, 300, `${intent.label || 'Buff'}! +${intent.strength} Str`, PAL.amber, 23);
      sfx.bell(); render(); await sleep(380);
    } else if (intent.kind === 'debuff') {
      if (intent.weak) b.weak += intent.weak;
      if (intent.vuln) b.vuln += intent.vuln;
      floater(heroPos().x, 280, intent.label || 'Cursed!', PAL.violet, 26);
      burst(heroPos().x, 400, PAL.violet, 22, 170);
      sfx.bell(); render(); await sleep(420);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    rollIntent(enemy);
    render();
    await sleep(160);
  }
  if (G.hp <= 0) { b.busy = false; checkBattleEnd(); render(); return; }
  if (b.enemies.every((e) => e.dead)) { b.busy = false; checkBattleEnd(); render(); return; }
  // new player turn
  b.turn++;
  b.block = 0;
  if (b.weak > 0) b.weak--;
  if (b.vuln > 0) b.vuln--;
  b.energy = b.maxEnergy;
  drawCards(5);
  sfx.draw();
  G.message = `Turn ${b.turn} — their intents are shown. Plan around them.`;
  b.busy = false;
  render();
}
function handCardPos(i, n) {
  const spacing = Math.min(122, 660 / Math.max(1, n - 0.4));
  const x = 622 + (i - (n - 1) / 2) * spacing;
  const rot = (i - (n - 1) / 2) * 0.055;
  const y = 614 + Math.abs(i - (n - 1) / 2) * 6;
  return { x, y, rot };
}

// ---------------------------------------------------------------- rendering
function add(c, x, y, z = 0) { c.position.set(x, y); c.zIndex = z; ui.addChild(c); return c; }
function bob(c, amp = 5, phase = Math.random() * 6) {
  animatables.push({ c, baseY: c.y, phase, amp });
  return c;
}
function hud() {
  const gr = g();
  gr.beginFill(0x0d0a1a, 0.82); gr.drawRect(0, 0, W, 46); gr.endFill();
  gr.lineStyle(2, PAL.amber, 0.4); gr.moveTo(0, 46); gr.lineTo(W, 46);
  ui.addChild(gr);
  const title = text('ASHEN ARCANA', 19, PAL.amber, { bold: true, spacing: 2.5, shadow: true });
  title.position.set(20, 11); ui.addChild(title);
  const items = [
    ['heart', `${G.hp} / ${G.maxHp}`, PAL.crimson],
    ['star', `${G.gold} gold`, PAL.amber],
    ['flame', `Deck ${G.deck.length}`, PAL.ember],
    ['moon', `Floor ${Math.min(8, G.floor + 1)} / 8`, PAL.teal],
  ];
  let x = 330;
  for (const [icon, label, color] of items) {
    const ig = g(); drawIcon(ig, icon, x, 23, 12, color); ui.addChild(ig);
    const t = text(label, 17, PAL.parchment, { bold: true });
    t.position.set(x + 18, 12); ui.addChild(t);
    x += 18 + t.width + 42;
  }
  // relics
  let rx = W - 24;
  for (const id of G.relics.slice().reverse()) {
    const c = new P.Container(), cg = g();
    cg.beginFill(0x2e2148, 0.95); cg.lineStyle(2, PAL.amber, 0.85);
    cg.drawCircle(0, 0, 16); cg.endFill();
    drawIcon(cg, RELICS[id].icon, 0, 0, 10, PAL.amber);
    c.addChild(cg); c.position.set(rx - 16, 23);
    c.eventMode = 'static'; c.cursor = 'help';
    c.on('pointerover', () => { G.message = `${RELICS[id].name}: ${RELICS[id].text}`; render(); });
    ui.addChild(c); rx -= 40;
  }
  if (G.relics.length) {
    const t = text('Relics', 13, PAL.muted, { bold: true });
    t.anchor.set(1, 0.5); t.position.set(rx - 2, 23); ui.addChild(t);
  }
}
function statusChips(list, x, y) {
  let cx = x;
  for (const [label, color] of list) {
    if (!label) continue;
    const c = chip(label, color);
    c.position.set(cx + c.chipWidth / 2, y);
    ui.addChild(c);
    cx += c.chipWidth + 7;
  }
  return cx;
}
function intentBadge(enemy, x, y) {
  const c = new P.Container(), gr = g();
  const intent = enemy.intent;
  let label, icon, color;
  if (intent.kind === 'attack') {
    label = intent.hits ? `${intent.dmg} x ${intent.hits}` : `${intent.dmg}`;
    icon = 'sword'; color = 0x8a2a34;
  } else if (intent.kind === 'block') { label = `${intent.block}`; icon = 'shield'; color = 0x1f4a5e; }
  else if (intent.kind === 'buff') { label = intent.label || 'Buff'; icon = 'bolt'; color = 0x6a4a14; }
  else { label = intent.label || 'Curse'; icon = 'eye'; color = 0x4a3577; }
  const t = text(label, 19, 0xffffff, { bold: true, anchor: 0.5, shadow: true });
  const w = Math.max(74, t.width + 52);
  gr.beginFill(0x000000, 0.45); gr.drawRoundedRect(-w / 2 + 3, -17, w, 38, 19); gr.endFill();
  gr.beginFill(color, 0.96); gr.lineStyle(2.5, 0xffe9a8, 0.9);
  gr.drawRoundedRect(-w / 2, -20, w, 38, 19); gr.endFill();
  gr.beginFill(0xffffff, 0.18); gr.drawRoundedRect(-w / 2 + 4, -17, w - 8, 14, 8); gr.endFill();
  gr.beginFill(color); gr.drawPolygon([-8, 17, 8, 17, 0, 29]); gr.endFill();
  drawIcon(gr, icon, -w / 2 + 22, -1, 12, 0xffe9a8);
  t.position.set(13, -1);
  c.addChild(gr, t);
  c.position.set(x, y);
  ui.addChild(c);
  bob(c, 3.5);
  return c;
}
const ENEMY_HEIGHT = { imp: 158, hound: 140, wraith: 212, acolyte: 232, knight: 248, abbess: 306 };
function enemyScale(enemy) { return enemy.kind === 'abbess' ? 1.08 : ENEMIES[enemy.kind].scale; }

function renderBattle() {
  const b = G.battle;
  ui.addChild(background(b.node.type === 'boss' ? 'boss' : 'battle'));
  hud();
  const msg = text(G.message, 17, PAL.parchment, { italic: true, anchor: 0.5, shadow: true });
  msg.position.set(492, 66); ui.addChild(msg);
  // hero
  const hp = heroPos();
  const hero = drawHero(); hero.scale.set(1.08);
  add(hero, hp.x, hp.y, 5); bob(hero, 4);
  const heroBar = bar(168, 20, G.hp / G.maxHp, G.hp / G.maxHp > 0.35 ? 0xd64550 : 0xff3b30);
  add(heroBar, hp.x, hp.y + 26, 6);
  const heroHp = text(`${G.hp} / ${G.maxHp}`, 15, 0xffffff, { bold: true, anchor: 0.5, shadow: true });
  add(heroHp, hp.x, hp.y + 26, 7);
  const heroName = text('Candle-Keeper', 16, PAL.parchment, { bold: true, anchor: 0.5, shadow: true });
  add(heroName, hp.x - 2, hp.y + 50, 7);
  const heroChips = [];
  if (b.block > 0) heroChips.push([`Block ${b.block}`, 0x2a5e8a]);
  if (b.strength) heroChips.push([`Str ${b.strength}`, 0x8a5a14]);
  if (b.dex) heroChips.push([`Dex ${b.dex}`, 0x1f6a72]);
  if (b.thorns) heroChips.push([`Thorns ${b.thorns}`, 0x2e6a3a]);
  if (b.weak) heroChips.push([`Weak ${b.weak}`, 0x5e7a3a]);
  if (b.vuln) heroChips.push([`Vuln ${b.vuln}`, 0x6a3a8a]);
  const chipsW = heroChips.reduce((s, [l]) => s + l.length * 8 + 26, 0);
  statusChips(heroChips, hp.x - chipsW / 2, hp.y - 268);
  // enemies
  b.enemies.forEach((enemy, i) => {
    const pos = enemyPos(i);
    if (enemy.dead) {
      const ash = g();
      ash.beginFill(0x4a4258, 0.8); ash.drawEllipse(pos.x, pos.y + 2, 56, 13); ash.endFill();
      ash.beginFill(PAL.ember, 0.5); ash.drawCircle(pos.x - 18, pos.y - 4, 5); ash.drawCircle(pos.x + 22, pos.y - 2, 4); ash.endFill();
      ui.addChild(ash);
      return;
    }
    const scale = enemyScale(enemy);
    const sprite = drawEnemy(enemy.kind);
    sprite.scale.set(scale);
    add(sprite, pos.x, pos.y, 5);
    bob(sprite, enemy.kind === 'wraith' ? 9 : 4, i * 1.7);
    sprite.eventMode = 'static';
    sprite.cursor = b.selected >= 0 ? 'crosshair' : 'default';
    sprite.hitArea = new P.Rectangle(-85, -ENEMY_HEIGHT[enemy.kind] - 10, 170, ENEMY_HEIGHT[enemy.kind] + 16);
    sprite.on('pointerover', () => { if (b.hoverEnemy !== i) { b.hoverEnemy = i; if (b.selected >= 0) render(); } });
    sprite.on('pointerdown', () => {
      if (b.selected >= 0 && !b.busy) playCard(b.selected, i);
    });
    const topY = pos.y - ENEMY_HEIGHT[enemy.kind] * scale - 34;
    intentBadge(enemy, pos.x, Math.max(96, topY));
    const ebar = bar(158, 19, enemy.hp / enemy.maxHp, 0xd64550);
    add(ebar, pos.x, pos.y + 26, 6);
    const ehp = text(`${enemy.hp} / ${enemy.maxHp}`, 14.5, 0xffffff, { bold: true, anchor: 0.5, shadow: true });
    add(ehp, pos.x, pos.y + 26, 7);
    const ename = text(enemy.name, 16.5, PAL.parchment, { bold: true, anchor: 0.5, shadow: true });
    add(ename, pos.x, pos.y + 50, 7);
    if (enemy.block > 0) {
      const bc = chip(`Block ${enemy.block}`, 0x2a5e8a);
      bc.position.set(pos.x + 96, pos.y + 26); ui.addChild(bc);
    }
    const echips = [];
    if (enemy.burn) echips.push([`Burn ${enemy.burn}`, 0xa64a14]);
    if (enemy.weak) echips.push([`Weak ${enemy.weak}`, 0x5e7a3a]);
    if (enemy.vuln) echips.push([`Vuln ${enemy.vuln}`, 0x6a3a8a]);
    if (enemy.strength) echips.push([`Str ${enemy.strength}`, 0x8a5a14]);
    const ew = echips.reduce((s, [l]) => s + l.length * 8 + 26, 0);
    statusChips(echips, pos.x - ew / 2, Math.max(96, topY) - 38);
    if (b.selected >= 0 && (b.hoverEnemy === i || b.hoverEnemy < 0)) {
      const ring = g();
      ring.lineStyle(3.5, 0xffe9a8, 0.95);
      ring.drawEllipse(pos.x, pos.y + 4, 84 * scale, 20 * scale);
      ring.lineStyle(2, PAL.crimson, 0.9);
      ring.drawCircle(pos.x, pos.y - ENEMY_HEIGHT[enemy.kind] * scale * 0.55, 30);
      ring.moveTo(pos.x - 44, pos.y - ENEMY_HEIGHT[enemy.kind] * scale * 0.55);
      ring.lineTo(pos.x - 16, pos.y - ENEMY_HEIGHT[enemy.kind] * scale * 0.55);
      ring.moveTo(pos.x + 16, pos.y - ENEMY_HEIGHT[enemy.kind] * scale * 0.55);
      ring.lineTo(pos.x + 44, pos.y - ENEMY_HEIGHT[enemy.kind] * scale * 0.55);
      ui.addChild(ring);
    }
  });
  // targeting arrow from selected card
  if (b.selected >= 0) {
    const from = handCardPos(b.selected, b.hand.length);
    const ti = b.hoverEnemy >= 0 && !b.enemies[b.hoverEnemy].dead ? b.hoverEnemy
      : b.enemies.findIndex((e) => !e.dead);
    if (ti >= 0) {
      const pos = enemyPos(ti);
      const tx = pos.x, ty = pos.y - ENEMY_HEIGHT[b.enemies[ti].kind] * enemyScale(b.enemies[ti]) * 0.55;
      const gr = g();
      gr.lineStyle(4, 0xffe9a8, 0.95);
      gr.moveTo(from.x, from.y - 110);
      gr.quadraticCurveTo((from.x + tx) / 2, Math.min(from.y - 260, ty - 130), tx, ty);
      gr.beginFill(0xffe9a8);
      gr.drawPolygon([tx, ty + 14, tx - 11, ty - 8, tx + 11, ty - 8]);
      gr.endFill();
      gr.zIndex = 40; ui.addChild(gr);
    }
  }
  // draw pile + energy + discard
  const pile = drawCardBack(76, 106);
  add(pile, 82, 614, 20);
  const pileCount = text(String(b.drawPile.length), 24, 0xffffff, { bold: true, anchor: 0.5, shadow: true, strokeThickness: 4 });
  add(pileCount, 82, 614, 21);
  const pileLabel = text('DRAW', 13, PAL.parchment, { bold: true, anchor: 0.5, spacing: 2, shadow: true });
  add(pileLabel, 82, 682, 21);
  const discard = drawCardBack(76, 106);
  discard.alpha = b.discard.length ? 0.92 : 0.4;
  add(discard, 1198, 614, 20);
  const discCount = text(String(b.discard.length), 24, 0xffffff, { bold: true, anchor: 0.5, shadow: true, strokeThickness: 4 });
  add(discCount, 1198, 614, 21);
  const discLabel = text('DISCARD', 13, PAL.parchment, { bold: true, anchor: 0.5, spacing: 2, shadow: true });
  add(discLabel, 1198, 682, 21);
  // energy orb + pips
  const eg = g();
  eg.beginFill(PAL.teal, 0.22); eg.drawCircle(196, 598, 52); eg.endFill();
  eg.beginFill(0x14424e); eg.lineStyle(3, 0xbfeef2, 0.95); eg.drawCircle(196, 598, 40); eg.endFill();
  eg.beginFill(0x1f7a8a); eg.drawCircle(196, 598, 33); eg.endFill();
  eg.beginFill(0xffffff, 0.3); eg.drawEllipse(182, 580, 15, 9); eg.endFill();
  drawIcon(eg, 'flame', 196, 586, 15, 0xbfeef2);
  ui.addChild(eg);
  const energyText = text(`${b.energy}/${b.maxEnergy}`, 25, 0xffffff, { bold: true, anchor: 0.5, shadow: true, strokeThickness: 3 });
  add(energyText, 196, 616, 21);
  const energyLabel = text('ENERGY', 12.5, 0xbfeef2, { bold: true, anchor: 0.5, spacing: 2, shadow: true });
  add(energyLabel, 196, 654, 21);
  const pips = g();
  for (let i = 0; i < b.maxEnergy; i++) {
    const px = 196 + (i - (b.maxEnergy - 1) / 2) * 24;
    pips.beginFill(i < b.energy ? 0x7fe8f2 : 0x2a3a4a, 0.98);
    pips.lineStyle(1.5, 0xbfeef2, 0.8);
    pips.drawPolygon([px, 668, px + 8, 678, px, 688, px - 8, 678]);
    pips.endFill();
  }
  ui.addChild(pips);
  // end turn
  const endBtn = button(b.busy ? 'Enemies act…' : 'End Turn  ⏎', 196, 54, {
    fill: 0x5e2430, edge: 0xffb0b8, size: 20,
    onClick: () => { if (!b.busy) { sfx.click(); endTurn(); } },
  });
  add(endBtn, 1160, 428, 30);
  const turnLabel = text(`Turn ${b.turn}`, 16, PAL.muted, { bold: true, anchor: 0.5, shadow: true });
  add(turnLabel, 1160, 470, 30);
  // hand
  b.hand.forEach((inst, i) => {
    const def = effCard(inst);
    const pos = handCardPos(i, b.hand.length);
    const card = drawCard(def, 130, 182, {
      affordable: def.cost <= b.energy, selected: b.selected === i,
    });
    card.position.set(pos.x, pos.y);
    card.rotation = pos.rot;
    card.zIndex = 24 + i;
    card.eventMode = 'static'; card.cursor = 'pointer';
    const baseY = pos.y, baseRot = pos.rot;
    card.on('pointerover', () => {
      if (b.busy) return;
      card.y = baseY - 52; card.rotation = 0; card.scale.set(1.14); card.zIndex = 60;
      sfx.click();
    });
    card.on('pointerout', () => {
      card.y = baseY; card.rotation = baseRot; card.scale.set(1); card.zIndex = 24 + i;
    });
    card.on('pointerdown', () => {
      if (b.busy || b.over) return;
      if (def.cost > b.energy) { floater(pos.x, pos.y - 150, 'Not enough energy!', 0xff8a94, 23); return; }
      if (def.target === 'enemy') {
        if (b.selected === i) { b.selected = -1; render(); }
        else { b.selected = i; G.message = `Choose a target for ${def.name}.`; sfx.click(); render(); }
      } else {
        playCard(i, -1);
      }
    });
    ui.addChild(card);
  });
  if (!b.hand.length && !b.busy) {
    const t = text('No cards in hand — end your turn.', 19, PAL.muted, { anchor: 0.5, shadow: true });
    add(t, 648, 622, 24);
  }
}

const NODE_STYLE = {
  battle: { icon: 'sword', color: 0x8a2a34, label: 'Battle' },
  elite: { icon: 'eye', color: 0x6a3a8a, label: 'Elite' },
  rest: { icon: 'heart', color: 0x2e6a3a, label: 'Rest' },
  shop: { icon: 'star', color: 0x8a6a14, label: 'Shop' },
  event: { icon: 'moon', color: 0x1f4a5e, label: 'Event' },
  boss: { icon: 'flame', color: 0xa64a14, label: 'BOSS' },
};
function renderMap() {
  ui.addChild(background('map'));
  hud();
  const title = text('ASHEN ARCANA', 40, PAL.parchment, { bold: true, anchor: 0.5, spacing: 6, shadow: true, strokeThickness: 5 });
  add(title, 640, 80, 10);
  const sub = text('Choose your road through the reliquary — every room ends at the Cinder Abbess.', 16.5, PAL.muted, { anchor: 0.5, shadow: true });
  add(sub, 640, 112, 10);
  // side panel: keeper + deck summary
  const side = panel(272, 520, 0x1d1530, 0.9);
  add(side, 166, 392, 4);
  const hero = drawHero(); hero.scale.set(0.82);
  add(hero, 166, 330, 6); bob(hero, 4);
  const sideTitle = text('The Candle-Keeper', 19, PAL.parchment, { bold: true, anchor: 0.5 });
  add(sideTitle, 166, 356, 7);
  const hpBar = bar(200, 18, G.hp / G.maxHp, 0xd64550);
  add(hpBar, 166, 386, 7);
  const hpT = text(`${G.hp} / ${G.maxHp} HP   ·   ${G.gold} gold`, 15, PAL.parchment, { bold: true, anchor: 0.5 });
  add(hpT, 166, 410, 7);
  const counts = {};
  for (const inst of G.deck) counts[inst.id] = (counts[inst.id] || 0) + 1;
  const deckLines = Object.entries(counts)
    .sort((a, b) => CARDS[b[0]].cost - CARDS[a[0]].cost)
    .slice(0, 9)
    .map(([id, n]) => `${n}× ${CARDS[id].name}`);
  const deckT = text(`Deck (${G.deck.length})\n${deckLines.join('\n')}`, 14.5, PAL.bone, { lineHeight: 20 });
  deckT.position.set(56, 438); deckT.zIndex = 7; ui.addChild(deckT);
  // map panel + paths
  const mapPanel = panel(700, 540, 0x17102a, 0.78, 0x6a5a8a);
  add(mapPanel, 640, 398, 2);
  const avail = new Set(availableNodes().map((n) => n.id));
  const paths = g();
  for (const node of allNodes()) {
    for (const edgeId of node.edges) {
      const to = nodeById(edgeId);
      const taken = G.visited.has(node.id) && G.visited.has(to.id);
      const open = G.currentNode && G.currentNode.id === node.id && avail.has(to.id);
      paths.lineStyle(taken ? 4.5 : open ? 4 : 2.5,
        taken ? PAL.amber : open ? 0xffe9a8 : 0x5a4a7a, taken || open ? 0.95 : 0.55);
      const mx = (node.x + to.x) / 2, my = (node.y + to.y) / 2;
      paths.moveTo(node.x, node.y);
      paths.quadraticCurveTo(mx + (node.y - to.y) * 0.12, my, to.x, to.y);
      if (open) {
        paths.beginFill(0xffe9a8, 0.9); paths.drawCircle(mx, my, 4); paths.endFill();
      }
    }
  }
  paths.zIndex = 3; ui.addChild(paths);
  for (const node of allNodes()) {
    const style = NODE_STYLE[node.type];
    const isAvail = avail.has(node.id);
    const isVisited = G.visited.has(node.id);
    const isCurrent = G.currentNode && G.currentNode.id === node.id;
    const r = node.type === 'boss' ? 40 : 27;
    const c = new P.Container(), gr = g();
    if (isAvail) { gr.beginFill(PAL.amber, 0.24); gr.drawCircle(0, 0, r + 17); gr.endFill(); }
    gr.beginFill(0x000000, 0.45); gr.drawCircle(3, 5, r); gr.endFill();
    gr.beginFill(isVisited ? 0x4a3a14 : isAvail ? style.color : 0x2a2140, isAvail || isVisited ? 1 : 0.82);
    gr.lineStyle(isCurrent ? 4 : 2.5, isCurrent ? 0xffffff : isAvail ? 0xffe9a8 : 0x6a5a8a, 0.95);
    gr.drawCircle(0, 0, r); gr.endFill();
    gr.beginFill(0xffffff, 0.16); gr.drawEllipse(-r * 0.3, -r * 0.42, r * 0.42, r * 0.24); gr.endFill();
    drawIcon(gr, style.icon, 0, 0, r * 0.52, isAvail || isVisited ? 0xffe9a8 : 0x8a7aa8);
    if (isVisited && !isCurrent) {
      gr.lineStyle(3.5, PAL.amber); gr.moveTo(-9, 1); gr.lineTo(-2, 9); gr.lineTo(12, -9);
    }
    c.addChild(gr);
    c.position.set(node.x, node.y); c.zIndex = 8;
    if (isAvail) {
      c.eventMode = 'static'; c.cursor = 'pointer';
      animatables.push({ c, baseY: node.y, phase: node.col * 1.3, amp: 0, pulse: true, baseScale: 1 });
      c.on('pointerover', () => { G.message = `${style.label} — click to enter.`; render(); });
      c.on('pointerdown', () => enterNode(node));
      const label = text(style.label, 15, 0xffe9a8, { bold: true, anchor: 0.5, shadow: true, strokeThickness: 3 });
      label.position.set(node.x, node.y - r - 14); label.zIndex = 9; ui.addChild(label);
    } else if (node.type === 'boss') {
      const label = text('THE CINDER ABBESS', 16, 0xffb0b8, { bold: true, anchor: 0.5, spacing: 2, shadow: true, strokeThickness: 3 });
      label.position.set(node.x, node.y - r - 18); label.zIndex = 9; ui.addChild(label);
    }
    ui.addChild(c);
  }
  // legend
  let lx = 1122;
  const legend = panel(284, 252, 0x1d1530, 0.88, 0x6a5a8a);
  add(legend, lx, 300, 4);
  const lt = text('The Road Ahead', 18, PAL.parchment, { bold: true, anchor: 0.5 });
  add(lt, lx, 196, 7);
  Object.values(NODE_STYLE).forEach((style, i) => {
    const y = 232 + i * 34;
    const gr = g();
    gr.beginFill(style.color); gr.lineStyle(2, 0xffe9a8, 0.8); gr.drawCircle(lx - 104, y, 15); gr.endFill();
    drawIcon(gr, style.icon, lx - 104, y, 10.5, 0xffe9a8);
    gr.zIndex = 7; ui.addChild(gr);
    const t = text(style.label === 'BOSS' ? 'Boss — end the run' : style.label, 15.5, PAL.bone);
    t.position.set(lx - 80, y - 10); t.zIndex = 7; ui.addChild(t);
  });
  const msg = text(G.message || 'Glowing rooms are open to you.', 16.5, PAL.parchment, { anchor: 0.5, shadow: true });
  add(msg, 640, 692, 10);
  const seedT = text(`Seed ${G.seed}`, 13, PAL.muted, { anchor: 0.5 });
  add(seedT, lx, 462, 7);
  const restart = button('New Run', 150, 44, { size: 16, onClick: () => { sfx.click(); newRun((Math.random() * 1e9) | 0); G.screen = 'map'; G.message = ''; render(); } });
  add(restart, lx, 512, 7);
}
function enterNode(node) {
  G.currentNode = node;
  G.visited.add(node.id);
  G.floor = node.row;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startBattle(node);
  } else if (node.type === 'rest') {
    G.screen = 'rest'; G.message = 'A quiet chapel. The candles here burn low and kind.';
  } else if (node.type === 'shop') {
    G.shop = {
      cards: rollRewardCards(3).map((id) => ({ id, price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 60, sold: false })),
      relic: randomRelic(), relicPrice: 130, relicSold: false, removed: false,
    };
    G.screen = 'shop'; G.message = 'A wax-masked merchant counts your gold by candlelight.';
  } else {
    G.event = G.rng.pick(['shrine', 'mirror', 'toll']);
    G.screen = 'event'; G.message = '';
  }
  render();
}
function bigCardChoice(id, x, y, opts = {}) {
  const def = effCard({ id, up: !!opts.up });
  const card = drawCard(def, 196, 274, { affordable: opts.affordable !== false });
  card.position.set(x, y); card.zIndex = 10;
  if (opts.onClick) {
    card.eventMode = 'static'; card.cursor = 'pointer';
    card.on('pointerover', () => { card.y = y - 16; card.scale.set(1.05); sfx.click(); });
    card.on('pointerout', () => { card.y = y; card.scale.set(1); });
    card.on('pointerdown', opts.onClick);
  }
  ui.addChild(card);
  return card;
}
function renderReward() {
  ui.addChild(background('battle'));
  hud();
  const r = G.reward;
  const title = text('VICTORY — CHOOSE A CARD', 36, PAL.parchment, { bold: true, anchor: 0.5, spacing: 3, shadow: true, strokeThickness: 5 });
  add(title, W / 2, 104, 10);
  const banner = panel(640, 58, 0x2a1c10, 0.92);
  add(banner, W / 2, 158, 9);
  const bt = text(`+${r.gold} gold${r.relic ? `   ·   Relic: ${RELICS[r.relic].name} — ${RELICS[r.relic].text}` : ''}   ·   Deck ${G.deck.length} cards`,
    17.5, PAL.amber, { bold: true, anchor: 0.5 });
  add(bt, W / 2, 158, 11);
  r.cards.forEach((id, i) => {
    bigCardChoice(id, 352 + i * 288, 392, {
      onClick: () => {
        G.deck.push({ id, up: false });
        sfx.coin();
        floater(352 + i * 288, 230, `${CARDS[id].name} added!`, PAL.amber, 26);
        G.screen = 'map'; G.message = `${CARDS[id].name} joins your deck (${G.deck.length} cards). Choose the next room.`;
        render();
      },
    });
  });
  const skip = button('Skip — keep deck lean', 280, 52, {
    onClick: () => { G.screen = 'map'; G.message = 'You leave the cards in the ash. Choose the next room.'; render(); },
  });
  add(skip, W / 2, 612, 12);
  const hint = text('A lean deck draws its best cards more often. Skipping is a real choice.', 15.5, PAL.muted, { anchor: 0.5, shadow: true });
  add(hint, W / 2, 660, 10);
}
function renderRest() {
  ui.addChild(background('map'));
  hud();
  const p = panel(880, 520);
  add(p, W / 2, 386, 4);
  const title = text('A QUIET CHAPEL', 34, PAL.parchment, { bold: true, anchor: 0.5, spacing: 3, shadow: true });
  add(title, W / 2, 176, 10);
  const msg = text(G.message, 17, PAL.muted, { anchor: 0.5 });
  add(msg, W / 2, 216, 10);
  const healAmt = Math.floor(G.maxHp * 0.3);
  const heal = button(`Rest — heal ${healAmt} HP`, 320, 58, {
    fill: 0x1f4a2e, edge: PAL.green, size: 20,
    onClick: () => {
      G.hp = Math.min(G.maxHp, G.hp + healAmt); sfx.heal();
      G.screen = 'map'; G.message = `You rest. +${healAmt} HP. Choose the next room.`; render();
    },
  });
  add(heal, 408, 292, 10);
  const upLabel = text('…or upgrade a card (+3 damage / block):', 17, PAL.parchment, { bold: true, anchor: 0.5 });
  add(upLabel, 872, 268, 10);
  const candidates = G.deck.map((inst, idx) => ({ inst, idx })).filter(({ inst }) => !inst.up).slice(0, 4);
  candidates.forEach(({ inst, idx }, i) => {
    const card = drawCard(effCard(inst), 118, 165, {});
    card.position.set(700 + i * 132 - 66, 428); card.zIndex = 10;
    card.eventMode = 'static'; card.cursor = 'pointer';
    card.on('pointerover', () => { card.y = 408; card.scale.set(1.08); });
    card.on('pointerout', () => { card.y = 428; card.scale.set(1); });
    card.on('pointerdown', () => {
      G.deck[idx].up = true; sfx.bell();
      G.screen = 'map'; G.message = `${CARDS[inst.id].name}+ upgraded. Choose the next room.`; render();
    });
    ui.addChild(card);
  });
  const hero = drawHero(); hero.scale.set(1.0);
  add(hero, 408, 560, 8); bob(hero, 4);
}
function renderShop() {
  ui.addChild(background('map'));
  hud();
  const title = text('THE WAX MERCHANT', 34, PAL.parchment, { bold: true, anchor: 0.5, spacing: 3, shadow: true, strokeThickness: 5 });
  add(title, W / 2, 100, 10);
  const msg = text(`${G.message}   You carry ${G.gold} gold.`, 17, PAL.amber, { bold: true, anchor: 0.5, shadow: true });
  add(msg, W / 2, 140, 10);
  G.shop.cards.forEach((item, i) => {
    const x = 300 + i * 272;
    if (item.sold) {
      const t = text('SOLD', 30, PAL.muted, { bold: true, anchor: 0.5, spacing: 4 });
      add(t, x, 360, 10);
    } else {
      bigCardChoice(item.id, x, 360, {
        affordable: G.gold >= item.price,
        onClick: () => {
          if (G.gold < item.price) { floater(x, 196, 'Not enough gold!', 0xff8a94, 23); return; }
          G.gold -= item.price; item.sold = true;
          G.deck.push({ id: item.id, up: false }); sfx.coin(); render();
        },
      });
      const price = text(`${item.price} gold`, 19, G.gold >= item.price ? PAL.amber : 0xff8a94, { bold: true, anchor: 0.5, shadow: true });
      add(price, x, 528, 11);
    }
  });
  const extras = [];
  if (G.shop.relic && !G.shop.relicSold) {
    extras.push(button(`Relic: ${RELICS[G.shop.relic].name} — ${G.shop.relicPrice}g`, 400, 50, {
      size: 17,
      onClick: () => {
        if (G.gold < G.shop.relicPrice) { floater(W / 2, 560, 'Not enough gold!', 0xff8a94, 23); return; }
        G.gold -= G.shop.relicPrice; G.shop.relicSold = true;
        gainRelic(G.shop.relic); sfx.bell(); render();
      },
    }));
  }
  if (!G.shop.removed) {
    extras.push(button('Remove a card — 60g', 300, 50, {
      size: 17,
      onClick: () => {
        if (G.gold < 60) { floater(W / 2, 560, 'Not enough gold!', 0xff8a94, 23); return; }
        const idx = G.deck.findIndex((c) => c.id === 'strike') >= 0
          ? G.deck.findIndex((c) => c.id === 'strike') : 0;
        const [gone] = G.deck.splice(idx, 1);
        G.gold -= 60; G.shop.removed = true; sfx.coin();
        G.message = `${CARDS[gone.id].name} burned away. Your deck is leaner.`;
        render();
      },
    }));
  }
  extras.forEach((btn, i) => add(btn, W / 2 + (i - (extras.length - 1) / 2) * 430, 592, 12));
  const leave = button('Leave the shop', 240, 52, {
    onClick: () => { G.screen = 'map'; G.message = 'The merchant bows. Choose the next room.'; render(); },
  });
  add(leave, W / 2, 664, 12);
}
function renderEvent() {
  ui.addChild(background('map'));
  hud();
  const p = panel(820, 470);
  add(p, W / 2, 392, 4);
  const events = {
    shrine: {
      title: 'THE WEEPING SHRINE',
      body: 'A shrine of melted candles. Wax tears pool in a brass bowl.\nSomething in the dark is listening.',
      choices: [
        ['Offer 8 HP — gain a relic', () => { G.hp = Math.max(1, G.hp - 8); const r = randomRelic(); if (r) gainRelic(r); return r ? `The shrine accepts. Relic gained: ${RELICS[r].name}.` : 'The shrine accepts, and gives back 40 gold.'; }],
        ['Pray — heal 12 HP', () => { G.hp = Math.min(G.maxHp, G.hp + 12); sfx.heal(); return 'Warmth returns to your hands. +12 HP.'; }],
        ['Walk away', () => 'You leave the candles to their weeping.'],
      ],
    },
    mirror: {
      title: 'THE ASH MIRROR',
      body: 'A tall mirror filmed with ash. Your reflection holds\ncards you do not remember drawing.',
      choices: [
        ['Reach in — gain a rare card', () => { const id = G.rng.pick(REWARD_POOL.filter((c) => CARDS[c].rarity === 'rare')); G.deck.push({ id, up: false }); return `${CARDS[id].name} slides into your deck.`; }],
        ['Shatter it — gain 70 gold', () => { G.gold += 70; sfx.coin(); return 'Silvered shards, worth 70 gold.'; }],
        ['Walk away', () => 'Your reflection watches you go.'],
      ],
    },
    toll: {
      title: 'THE TOLL OF BELLS',
      body: 'A bell-ringer with no face holds out a gloved hand.\n"Every road here is paid for," it says, without speaking.',
      choices: [
        ['Pay 50 gold — upgrade 2 cards', () => {
          if (G.gold < 50) return 'You cannot pay. The hand withdraws.';
          G.gold -= 50;
          let n = 0;
          for (const inst of G.deck) { if (!inst.up && n < 2) { inst.up = true; n++; } }
          sfx.bell(); return 'The bells toll twice. Two cards are upgraded.';
        }],
        ['Refuse — lose 6 HP', () => { G.hp = Math.max(1, G.hp - 6); sfx.hurt(); return 'A bell tolls inside your ribs. -6 HP.'; }],
        ['Walk away', () => 'The tolling fades behind you.'],
      ],
    },
  };
  const ev = events[G.event] || events.shrine;
  const title = text(ev.title, 32, PAL.parchment, { bold: true, anchor: 0.5, spacing: 3, shadow: true });
  add(title, W / 2, 216, 10);
  const body = text(ev.body, 18, PAL.bone, { align: 'center', lineHeight: 27 });
  body.anchor.set(0.5, 0); add(body, W / 2, 262, 10);
  ev.choices.forEach(([label, fn], i) => {
    const btn = button(label, 520, 54, {
      size: 18,
      onClick: () => { G.message = fn(); G.screen = 'map'; render(); },
    });
    add(btn, W / 2, 408 + i * 72, 10);
  });
}
function renderTitle() {
  ui.addChild(background('battle'));
  const hero = drawHero(); hero.scale.set(1.5);
  add(hero, 300, 560, 6); bob(hero, 5);
  const abbess = drawEnemy('abbess'); abbess.scale.set(1.02); abbess.alpha = 0.92;
  add(abbess, 1010, 548, 5); bob(abbess, 4, 2);
  const imp = drawEnemy('imp'); imp.scale.set(0.9);
  add(imp, 958, 556, 7); bob(imp, 6, 4);
  const title = text('ASHEN ARCANA', 84, PAL.parchment, { bold: true, anchor: 0.5, spacing: 8, shadow: true, strokeThickness: 7 });
  add(title, W / 2, 138, 10);
  const sub = text('A roguelike deckbuilder in a candle-lit reliquary', 22, PAL.amber, { anchor: 0.5, shadow: true });
  add(sub, W / 2, 196, 10);
  const p = panel(560, 196, 0x1d1530, 0.9);
  add(p, W / 2, 330, 8);
  const how = text(
    'Climb the branching map, room by room, to the Cinder Abbess.\n' +
    'Enemies show their INTENT — block the big hits, burn the rest.\n' +
    'Spend 3 Energy a turn. Click a card, then its target (keys 1–9, E ends turn).\n' +
    'Win cards, relics and upgrades; a lean deck beats a fat one. Death ends the run.',
    16.5, PAL.bone, { align: 'center', lineHeight: 26 });
  how.anchor.set(0.5); add(how, W / 2, 330, 10);
  // fanned starter cards
  ['strike', 'veil', 'nova', 'guard'].forEach((id, i) => {
    const card = drawCard(effCard({ id, up: false }), 118, 165, {});
    card.position.set(496 + i * 96, 602);
    card.rotation = (i - 1.5) * 0.13;
    card.zIndex = 12 + i;
    ui.addChild(card);
    bob(card, 4, i * 1.2);
  });
  const begin = button('Begin the Run', 280, 62, {
    size: 24, fill: 0x5e2430, edge: 0xffb0b8,
    onClick: () => { sfx.bell(); G.screen = 'map'; G.message = 'Choose your first room. Glowing rooms are open.'; render(); },
  });
  add(begin, W / 2, 486, 14);
  const seedT = text(`Seed ${G.seed} · 24 cards · 6 foes · 6 relics · one Abbess`, 14.5, PAL.muted, { anchor: 0.5, shadow: true });
  add(seedT, W / 2, 692, 10);
}
function renderEnd(victory) {
  ui.addChild(background(victory ? 'battle' : 'boss'));
  hud();
  if (victory) {
    const hero = drawHero(); hero.scale.set(1.45);
    add(hero, 320, 556, 6); bob(hero, 5);
    burst(320, 300, PAL.amber, 40, 260, 1.4);
  } else {
    const abbess = drawEnemy('abbess'); abbess.scale.set(1.1);
    add(abbess, 320, 552, 6); bob(abbess, 4);
  }
  const p = panel(620, 470, 0x1d1530, 0.94, victory ? PAL.amber : PAL.crimson);
  add(p, 830, 386, 8);
  const title = text(victory ? 'THE CANDLE ENDURES' : 'THE CANDLE GOES OUT', 36,
    victory ? PAL.amber : 0xff8a94, { bold: true, anchor: 0.5, spacing: 2, shadow: true, strokeThickness: 5 });
  add(title, 830, 206, 10);
  const body = text(victory
    ? 'The Cinder Abbess kneels in her own ash.\nDawn finds the reliquary, and your candle still burns.'
    : 'The reliquary keeps what it catches.\nSomewhere above, a bell tolls once, for you.',
    17.5, PAL.bone, { align: 'center', lineHeight: 26 });
  body.anchor.set(0.5, 0); add(body, 830, 244, 10);
  const stats = [
    ['Floors climbed', `${Math.min(8, G.floor + 1)} / 8`],
    ['Enemies slain', String(G.stats.slain)],
    ['Cards played', String(G.stats.cards)],
    ['Damage dealt', String(G.stats.damage)],
    ['Gold earned', String(G.stats.goldEarned)],
    ['Final deck', `${G.deck.length} cards · ${G.relics.length} relics`],
    ['Seed', String(G.seed)],
  ];
  stats.forEach(([k, v], i) => {
    const y = 330 + i * 32;
    const kt = text(k, 16.5, PAL.muted); kt.position.set(600, y); kt.zIndex = 10; ui.addChild(kt);
    const vt = text(v, 16.5, PAL.parchment, { bold: true }); vt.anchor.set(1, 0);
    vt.position.set(1060, y); vt.zIndex = 10; ui.addChild(vt);
  });
  const again = button('New Run', 260, 58, {
    size: 22, fill: 0x5e2430, edge: 0xffb0b8,
    onClick: () => { newRun((Math.random() * 1e9) | 0); G.screen = 'map'; G.message = 'A new candle is lit. Choose your first room.'; render(); },
  });
  add(again, 830, 586, 12);
}
function render() {
  ui.removeChildren();
  animatables = [];
  if (G.screen === 'title') renderTitle();
  else if (G.screen === 'map') renderMap();
  else if (G.screen === 'battle') renderBattle();
  else if (G.screen === 'reward') renderReward();
  else if (G.screen === 'rest') renderRest();
  else if (G.screen === 'shop') renderShop();
  else if (G.screen === 'event') renderEvent();
  else if (G.screen === 'victory') renderEnd(true);
  else if (G.screen === 'defeat') renderEnd(false);
  const status = document.getElementById('status');
  if (status) status.textContent = `Ashen Arcana — ${G.screen}. ${G.message || ''}`;
}
addEventListener('keydown', (e) => {
  if (!G) return;
  const b = G.battle;
  if (G.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    G.screen = 'map'; G.message = 'Choose your first room.'; render(); return;
  }
  if (G.screen !== 'battle' || !b || b.busy) return;
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); endTurn(); return; }
  if (e.key === 'Escape') { b.selected = -1; render(); return; }
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < b.hand.length) {
    const def = effCard(b.hand[idx]);
    if (def.target === 'enemy') { b.selected = b.selected === idx ? -1 : idx; render(); }
    else playCard(idx, -1);
  }
});

// ---------------------------------------------------------------- shots
function setupShot(kind, seed) {
  newRun(seed);
  if (kind === 'map') {
    G.hp = 58; G.gold = 137; G.relics = ['bell', 'seal'];
    G.deck.push({ id: 'twin', up: false }, { id: 'veil', up: true }, { id: 'cinder', up: false }, { id: 'chant', up: false });
    // walk a path up three rows
    let node = G.map[0][1] || G.map[0][0];
    for (let r = 0; r < 3; r++) {
      G.visited.add(node.id); G.currentNode = node; G.floor = node.row;
      node = nodeById(node.edges[0]);
    }
    G.screen = 'map';
    G.message = 'Three rooms cleared. The glowing roads are yours to choose.';
  } else if (kind === 'battle') {
    G.hp = 64; G.gold = 112; G.relics = ['seal'];
    G.floor = 2;
    G.deck.push({ id: 'twin', up: false }, { id: 'veil', up: false }, { id: 'shatter', up: false });
    startBattle({ type: 'battle', row: 2 }, ['hound', 'imp']);
    const b = G.battle;
    b.hand = [{ id: 'twin', up: false }, { id: 'veil', up: false }, { id: 'shatter', up: false },
      { id: 'dart', up: false }, { id: 'strike', up: true }];
    b.drawPile = b.drawPile.slice(0, 7);
    b.discard = [{ id: 'guard', up: false }, { id: 'strike', up: false }];
    b.block = 5; b.energy = 3; b.selected = 0; b.hoverEnemy = 0;
    b.enemies[0].intent = { kind: 'attack', dmg: 8 };
    b.enemies[1].intent = { kind: 'attack', dmg: 4, hits: 2 };
    b.enemies[1].burn = 2; b.enemies[1].hp -= 6;
    G.message = 'The hound will bite for 8. Twin Fangs is aimed — click the target.';
  } else if (kind === 'boss') {
    G.hp = 34; G.maxHp = 84; G.gold = 186; G.relics = ['heart', 'bell', 'rosary'];
    G.floor = 7;
    G.deck.push({ id: 'nova', up: false }, { id: 'requiem', up: false }, { id: 'vow', up: false },
      { id: 'ward', up: true }, { id: 'quill', up: false }, { id: 'pyre', up: false });
    startBattle({ type: 'boss', row: 7 }, ['abbess', 'imp']);
    const b = G.battle;
    b.hand = [{ id: 'nova', up: false }, { id: 'requiem', up: false }, { id: 'vow', up: false },
      { id: 'ward', up: true }, { id: 'quill', up: false }];
    b.drawPile = b.drawPile.slice(0, 9);
    b.discard = [{ id: 'strike', up: false }, { id: 'guard', up: false }, { id: 'dart', up: false }, { id: 'veil', up: false }];
    b.block = 14; b.strength = 2; b.thorns = 5; b.energy = 2; b.maxEnergy = 4; b.turn = 4;
    b.selected = 0; b.hoverEnemy = 0;
    b.enemies[0].hp = 96; b.enemies[0].burn = 6; b.enemies[0].vuln = 2;
    b.enemies[0].intent = { kind: 'attack', dmg: 8, hits: 3 };
    b.enemies[1].hp = 12; b.enemies[1].intent = { kind: 'debuff', weak: 1, label: 'Soot' };
    G.message = 'Turn 4 — she strikes 8 x 3. Nova Reliquary is aimed at the Abbess.';
    render();
    floater(880, 268, '-22', 0xff6b6b, 44, 30);
    floater(880, 330, 'Burn 4', PAL.ember, 24, 30);
    floater(248, 216, '+14 Block', PAL.blue, 26, 30);
    burst(880, 380, PAL.ember, 60, 300, 30);
    burst(248, 410, PAL.blue, 26, 180, 30);
    return;
  } else if (kind === 'reward') {
    G.hp = 51; G.gold = 178; G.relics = ['bell', 'heart'];
    G.floor = 4;
    G.deck.push({ id: 'twin', up: false }, { id: 'veil', up: false }, { id: 'cinder', up: false },
      { id: 'chant', up: false }, { id: 'siphon', up: false }, { id: 'ward', up: false });
    G.reward = { cards: ['nova', 'pyre', 'sanctuary'], gold: 46, relic: 'heart' };
    G.screen = 'reward';
  } else {
    G.screen = 'title';
  }
  render();
}
const seedParam = Number(params.get('seed')) || ((Math.random() * 1e9) | 0);
if (SHOT) setupShot(SHOT, seedParam);
else { newRun(seedParam); render(); }
