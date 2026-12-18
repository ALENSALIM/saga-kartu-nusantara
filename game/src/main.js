// Saga Kartu Nusantara — Duel Penjaga Selat (UI layer).
// Renders the pure engine state as a teak-and-batik table, turns clicks and
// keys into engine actions, animates the events dispatch() returns, and
// steps Raja Arus (ai.js) one visible move at a time. Fully offline:
// every picture is inline SVG from art.js, every sound is WebAudio synth.

import { CARD_BY_ID, RARITY_COLOR, RARITY_LABEL, KIND_LABEL } from './cards.js';
import { newGame, dispatch, canAttack, effectiveAtk, guardsOf, BOARD_SLOTS, START_LIFE } from './engine.js';
import { chooseAction, takeTurn } from './ai.js';
import { cardArt, cardBack, heroArt, titleScene } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const tableEl = document.getElementById('table');
const fxEl = document.getElementById('fx');
const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 100000);
let state = newGame(seed);
let screen = 'title';            // 'title' | 'duel' | 'won' | 'lost' | 'paused'
let selectedHand = -1;           // hand index awaiting a target / confirmation
let selectedAttacker = -1;       // board slot awaiting an attack target
let focusedHand = 0;             // keyboard focus within the hand
let kbFocus = false;             // only show the focus lift after arrow keys
let aiBusy = false;
let toastTimer = 0;

// Fit the fixed 1280x720 stage into whatever window hosts it.
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- card / hero markup ---------------------------------------------------

function cardFace(cardId, opts = {}) {
  const card = CARD_BY_ID[cardId];
  const unit = opts.unit;
  const hp = unit ? unit.hp : card.hp;
  const atk = opts.atk !== undefined ? opts.atk : card.atk;
  const badges = [];
  if (card.keyword === 'guard') badges.push('<div class="badge guard">PENJAGA</div>');
  if (unit && unit.sick && card.kind === 'creature') badges.push('<div class="badge">BARU TIBA</div>');
  if (unit && unit.asleep > 0) badges.push('<div class="badge sleep">TERLELAP</div>');
  const stats = card.kind === 'spell' ? '' :
    `<div class="stats"><div class="atk" title="Serangan">${atk}</div>
     <div class="hp${unit && hp < unit.maxHp ? ' hurt' : ''}" title="Nyawa">${hp}</div></div>`;
  return `<div class="cost"><span>${card.cost}</span></div>
    <div class="gem" style="background:${RARITY_COLOR[card.rarity]}" title="${RARITY_LABEL[card.rarity]}"></div>
    <div class="art">${cardArt(card)}</div>
    <div class="name">${esc(card.name)}</div>
    <div class="kindline">${KIND_LABEL[card.kind]} · ${RARITY_LABEL[card.rarity]}</div>
    ${badges.join('')}
    <div class="text">${esc(card.text)}</div>
    ${card.kind === 'spell' ? `<div class="flavor">${esc(card.flavor)}</div>` : ''}
    ${stats}`;
}

function heroPanel(side) {
  const me = state[side];
  const isPlayer = side === 'player';
  const pips = Array.from({ length: Math.max(me.maxEnergy, me.energy) }, (_, i) =>
    `<span class="pip${i < me.energy ? ' on' : ''}"></span>`).join('');
  const targetable = selectedHand >= 0 && needsTarget() && !isPlayer;
  return `<section class="hero ${side}${targetable ? ' targetable' : ''}" data-hero="${side}"
      ${targetable ? 'data-action="target-hero"' : ''}>
    <div class="portrait">${heroArt(side)}</div>
    <div>
      <h2>${isPlayer ? 'Penjaga Selat' : 'Raja Arus'}</h2>
      <div class="role">${isPlayer ? 'Kamu · penjaga mercusuar' : 'Musuh · penguasa arus'}</div>
      <div class="life${me.life <= 8 ? ' low' : ''}"><span class="heart">♥</span>${me.life}
        <small style="font-size:15px;color:#bfe9ff">/ ${START_LIFE}</small></div>
      <div class="energy">${pips} ${me.energy}/${me.maxEnergy} energi</div>
      <div class="deckcount">Dek ${me.deck.length} kartu · Tangan ${me.hand.length}</div>
    </div>
  </section>`;
}

function boardRow(side) {
  const slots = state[side].board.map((unit, slot) => {
    if (!unit) return '<div class="slot"></div>';
    const card = CARD_BY_ID[unit.cardId];
    const classes = ['card'];
    if (side === 'player' && state.active === 'player' && canAttack(state, side, slot)) classes.push('ready');
    if (side === 'player' && selectedAttacker === slot) classes.push('selected');
    if (side === 'enemy' && (selectedAttacker >= 0 || (selectedHand >= 0 && needsTarget()))) classes.push('targetable');
    if (unit.sick && card.kind === 'creature') classes.push('sick');
    if (unit.asleep > 0) classes.push('asleep');
    return `<div class="slot"><div class="${classes.join(' ')}" data-board="${side}:${slot}"
      data-action="board">${cardFace(unit.cardId, { unit, atk: effectiveAtk(state, side, slot) })}</div></div>`;
  }).join('');
  return `<div class="board ${side}">${slots}</div>`;
}

function handRow(side) {
  if (side === 'enemy') {
    const backs = state.enemy.hand.map(() => `<div class="card back">${cardBack()}</div>`).join('');
    return `<div class="hand enemy">${backs}</div>`;
  }
  const cards = state.player.hand.map((cardId, i) => {
    const card = CARD_BY_ID[cardId];
    const classes = ['card'];
    if (card.cost > state.player.energy || state.active !== 'player') classes.push('unaffordable');
    if (i === selectedHand) classes.push('selected');
    if (kbFocus && i === focusedHand) classes.push('focused');
    return `<div class="${classes.join(' ')}" data-hand="${i}" data-action="hand"
      title="${esc(card.name)} — ${esc(card.flavor)}">${cardFace(cardId)}</div>`;
  }).join('');
  return `<div class="hand player">${cards}</div>`;
}

function needsTarget() {
  if (selectedHand < 0) return false;
  const card = CARD_BY_ID[state.player.hand[selectedHand]];
  return card && card.kind === 'spell' && card.target === 'any';
}

function render() {
  const lastLog = state.log.slice(-3);
  const logHtml = lastLog.map((line, i) =>
    `<div class="${i < lastLog.length - 1 ? 'old' : ''}">${esc(line)}</div>`).join('');
  const myTurn = state.active === 'player' && state.phase === 'playing' && !aiBusy;
  tableEl.innerHTML = `
    ${heroPanel('enemy')}
    ${handRow('enemy')}
    ${boardRow('enemy')}
    <div id="centre">
      <div id="round">Ronde ${state.round}<small>${state.active === 'player' ? 'Giliranmu' : 'Giliran Raja Arus'}</small></div>
      <div id="log">${logHtml}</div>
    </div>
    ${boardRow('player')}
    ${heroPanel('player')}
    ${handRow('player')}
    <div id="controls">
      <button id="end-turn" ${myTurn ? '' : 'disabled'}>Akhiri Giliran ⏎</button>
      <button class="small" id="pause-btn">Jeda (P)</button>
      <button class="small" id="mute-btn">${isMuted() ? 'Suara: Mati (M)' : 'Suara: Nyala (M)'}</button>
      <button class="small" id="restart-btn">Duel Baru</button>
    </div>
    <div id="hint"><b>Cara main:</b> klik kartu untuk memainkan, klik makhluk hijau lalu
      sasarannya untuk menyerang. <b>E</b> akhiri giliran, <b>Esc</b> batal.</div>`;
  document.getElementById('end-turn').addEventListener('click', endPlayerTurn);
  document.getElementById('pause-btn').addEventListener('click', pauseGame);
  document.getElementById('mute-btn').addEventListener('click', toggleMute);
  document.getElementById('restart-btn').addEventListener('click', () => startDuel(seed + 1));
  tableEl.querySelectorAll('[data-action]').forEach(el =>
    el.addEventListener('click', () => onTableClick(el)));
}

// ---- floating numbers / bursts ---------------------------------------------

function anchorPoint(selector) {
  const el = tableEl.querySelector(selector);
  if (!el) return { x: 640, y: 360 };
  const stage = document.getElementById('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = stage.width / 1280 || 1;
  return { x: (r.left + r.width / 2 - stage.left) / scale, y: (r.top + r.height / 2 - stage.top) / scale };
}

function floatNum(selector, text, kind) {
  const { x, y } = anchorPoint(selector);
  const el = document.createElement('div');
  el.className = `floatnum ${kind}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  fxEl.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function burst(selector) {
  const { x, y } = anchorPoint(selector);
  const el = document.createElement('div');
  el.className = 'burst';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  fxEl.appendChild(el);
  setTimeout(() => el.remove(), 550);
}

function markCard(selector, cls) {
  const el = tableEl.querySelector(selector);
  if (el) el.classList.add(cls);
}

/** Animate + sonify the events one dispatch produced (after re-render). */
function playEvents(events) {
  for (const ev of events) {
    if (ev.type === 'play') { sfx.play(); markCard(`[data-board="${ev.side}:${ev.slot}"]`, 'played'); burst(`[data-board="${ev.side}:${ev.slot}"]`); }
    else if (ev.type === 'spell') { sfx.spell(); if (ev.target) burst(ev.target.slot < 0 ? `[data-hero="${ev.target.side}"]` : `[data-board="${ev.target.side}:${ev.target.slot}"]`); }
    else if (ev.type === 'attack') { sfx.attack(); markCard(`[data-board="${ev.side}:${ev.slot}"]`, 'shake'); }
    else if (ev.type === 'unitDamage') { sfx.hurt(); floatNum(`[data-board="${ev.side}:${ev.slot}"]`, `−${ev.amount}`, 'damage'); markCard(`[data-board="${ev.side}:${ev.slot}"]`, 'flash'); }
    else if (ev.type === 'heroDamage') { sfx.hurt(); floatNum(`[data-hero="${ev.side}"]`, `−${ev.amount}`, 'damage'); markCard(`[data-hero="${ev.side}"]`, 'shake'); }
    else if (ev.type === 'heal' && ev.amount > 0) { sfx.heal(); floatNum(`[data-hero="${ev.side}"]`, `+${ev.amount}`, 'heal'); }
    else if (ev.type === 'fatigue') { floatNum(`[data-hero="${ev.side}"]`, `−${ev.amount} lelah`, 'damage'); }
    else if (ev.type === 'death') { sfx.death(); }
    else if (ev.type === 'draw' && ev.side === 'player') { sfx.draw(); }
    else if (ev.type === 'sleep') { toast('Kabut Selat menyelimuti papan musuh…'); }
  }
}

// ---- applying actions --------------------------------------------------------

function apply(action) {
  const result = dispatch(state, action);
  if (result.error) {
    sfx.error();
    toast(result.error);
    return false;
  }
  state = result.state;
  selectedHand = -1;
  selectedAttacker = -1;
  render();
  playEvents(result.events);
  if (state.phase === 'won') setTimeout(showWin, 650);
  if (state.phase === 'lost') setTimeout(showLoss, 650);
  return true;
}

function onTableClick(el) {
  if (screen !== 'duel' || aiBusy || state.active !== 'player' || state.phase !== 'playing') return;
  const action = el.dataset.action;

  if (action === 'hand') {
    const i = Number(el.dataset.hand);
    focusedHand = i;
    const card = CARD_BY_ID[state.player.hand[i]];
    if (card.cost > state.player.energy) {
      sfx.error();
      toast(`Energi kurang: ${card.name} butuh ${card.cost}, kamu punya ${state.player.energy}.`);
      render();
      return;
    }
    if (card.kind === 'spell' && card.target === 'any') {
      selectedHand = selectedHand === i ? -1 : i;
      selectedAttacker = -1;
      if (selectedHand >= 0) toast(`${card.name}: pilih sasaran (makhluk atau Raja Arus).`);
      render();
      return;
    }
    apply({ type: 'play', side: 'player', handIndex: i });
    return;
  }

  if (action === 'target-hero') {
    if (selectedHand >= 0)
      apply({ type: 'play', side: 'player', handIndex: selectedHand, target: { side: 'enemy', slot: -1 } });
    return;
  }

  if (action === 'board') {
    const [side, slotText] = el.dataset.board.split(':');
    const slot = Number(slotText);
    if (side === 'enemy') {
      if (selectedHand >= 0 && needsTarget()) {
        apply({ type: 'play', side: 'player', handIndex: selectedHand, target: { side: 'enemy', slot } });
      } else if (selectedAttacker >= 0) {
        apply({ type: 'attack', side: 'player', slot: selectedAttacker, targetSlot: slot });
      } else {
        toast('Pilih dulu makhlukmu yang bercahaya hijau, atau mantra bersasaran.');
      }
      return;
    }
    // own board: select an attacker
    if (canAttack(state, 'player', slot)) {
      selectedAttacker = selectedAttacker === slot ? -1 : slot;
      selectedHand = -1;
      if (selectedAttacker >= 0) {
        const guards = guardsOf(state, 'enemy');
        toast(guards.length > 0
          ? 'Ada Penjaga musuh — serang Penjaga itu dulu.'
          : 'Pilih sasaran: makhluk musuh, atau klik Raja Arus untuk menghantam langsung.');
      }
      render();
      // Clicking the enemy hero portrait attacks face directly.
      if (selectedAttacker >= 0) {
        const hero = tableEl.querySelector('[data-hero="enemy"]');
        if (hero) {
          hero.classList.add('targetable');
          hero.addEventListener('click', () => {
            if (selectedAttacker >= 0)
              apply({ type: 'attack', side: 'player', slot: selectedAttacker, targetSlot: -1 });
          }, { once: true });
        }
      }
    } else {
      const unit = state.player.board[slot];
      const card = CARD_BY_ID[unit.cardId];
      toast(card.kind === 'relic' ? `${card.name} adalah relik — ia tidak menyerang.`
        : unit.sick ? `${card.name} baru tiba — bisa menyerang giliran berikutnya.`
        : unit.asleep > 0 ? `${card.name} terlelap kabut.`
        : `${card.name} sudah menyerang giliran ini.`);
    }
  }
}

function endPlayerTurn() {
  if (screen !== 'duel' || aiBusy || state.active !== 'player') return;
  if (!apply({ type: 'endTurn', side: 'player' })) return;
  if (state.phase === 'playing') runAiTurn();
}

/** Step Raja Arus one visible action at a time. */
function runAiTurn() {
  aiBusy = true;
  render();
  const step = () => {
    if (state.phase !== 'playing' || state.active !== 'enemy') { aiBusy = false; render(); return; }
    const action = chooseAction(state, 'enemy');
    const result = dispatch(state, action);
    if (result.error) { aiBusy = false; render(); return; }
    state = result.state;
    render();
    playEvents(result.events);
    if (state.phase === 'lost') { aiBusy = false; setTimeout(showLoss, 650); return; }
    if (state.phase === 'won') { aiBusy = false; setTimeout(showWin, 650); return; }
    if (action.type === 'endTurn') {
      aiBusy = false;
      sfx.turn();
      toast('Giliranmu, Penjaga Selat.');
      render();
      return;
    }
    setTimeout(step, 620);
  };
  setTimeout(step, 620);
}

// ---- screens -----------------------------------------------------------------

function showTitle() {
  screen = 'title';
  overlayEl.innerHTML = `<div class="screen">
    <div class="scene">${titleScene()}</div>
    <div class="panel">
      <h1>Saga Kartu Nusantara<span class="sub">Duel Penjaga Selat</span></h1>
      <p class="lede">Raja Arus bangkit dari dasar selat dan menantang penjaga mercusuar.
        Panggil Garuda, Naga Laut, dan para leluhur — turunkan nyawanya dari
        <b>30</b> menjadi nol sebelum ia menenggelamkanmu.</p>
      <div class="howto">
        <div><b>1 · Mainkan kartu</b>Energi terisi tiap giliran (3, naik sampai 6).
          Makhluk masuk ke 4 slot papan; mantra dan relik membantumu.</div>
        <div><b>2 · Serang dengan bijak</b>Makhluk menyerang giliran berikutnya
          (yang <i>Cepat</i> langsung bisa). <i>Penjaga</i> harus diserang dulu.</div>
        <div><b>3 · Jaga nyawamu</b>Hisap memulihkan nyawa, kabut menidurkan musuh,
          dan dek yang habis membuatmu lelah. Bertahanlah!</div>
      </div>
      <button class="big" id="start-btn">Mulai Duel ⚔</button>
      <div class="keys">Klik / sentuh kartu · <b>←→</b> pilih kartu · <b>Enter</b> mainkan ·
        <b>E</b> akhiri giliran · <b>P</b> jeda · <b>M</b> suara</div>
    </div>
  </div>`;
  document.getElementById('start-btn').addEventListener('click', () => startDuel(seed));
}

function startDuel(newSeed) {
  seed = newSeed;
  state = newGame(seed);
  screen = 'duel';
  selectedHand = -1;
  selectedAttacker = -1;
  focusedHand = 0;
  aiBusy = false;
  overlayEl.innerHTML = '';
  render();
  sfx.turn();
  toast('Giliranmu, Penjaga Selat. Mainkan kartu pertamamu!');
}

function statsHtml() {
  const s = state.stats;
  return `<div class="stats">
    <div><b>${state.round}</b>Ronde</div>
    <div><b>${s.cardsPlayed}</b>Kartu dimainkan</div>
    <div><b>${s.damageDealt}</b>Kerusakan</div>
    <div><b>${s.creaturesSlain}</b>Makhluk ditumbangkan</div>
    <div><b>${Math.max(0, state.player.life)}</b>Nyawa tersisa</div>
  </div>`;
}

function showWin() {
  screen = 'won';
  toastEl.classList.remove('show');
  sfx.win();
  const stars = state.player.life >= 20 ? 3 : state.player.life >= 10 ? 2 : 1;
  const starHtml = [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
  overlayEl.innerHTML = `<div class="screen">
    <div class="scene">${titleScene()}</div>
    <div class="panel">
      <div class="trophy">🏆</div>
      <h1>Selat Kembali Tenang!<span class="sub">Raja Arus Tumbang</span></h1>
      <div class="stars">${starHtml}</div>
      <p class="lede">Mercusuar menyala lagi dan kapal-kapal berlayar aman.
        Para leluhur tersenyum melihat penjaga mereka.</p>
      ${statsHtml()}
      <button class="big" id="again-btn">Duel Lagi ⚔</button>
      <div class="keys">Tekan <b>Enter</b> untuk duel baru</div>
    </div>
  </div>`;
  document.getElementById('again-btn').addEventListener('click', () => startDuel(seed + 1));
}

function showLoss() {
  screen = 'lost';
  toastEl.classList.remove('show');
  sfx.lose();
  overlayEl.innerHTML = `<div class="screen">
    <div class="scene">${titleScene()}</div>
    <div class="panel">
      <div class="shield">🛡️</div>
      <h1>Penjaga Telah Gugur<span class="sub">Arus Menguasai Selat</span></h1>
      <p class="lede">Perisai mercusuar retak dan kabut menelan dermaga…
        tapi saga belum berakhir. Susun lagi kartumu dan tantang Raja Arus sekali lagi.</p>
      ${statsHtml()}
      <button class="big" id="rematch-btn">Tanding Ulang ⚔</button>
      <div class="keys">Tekan <b>Enter</b> untuk tanding ulang</div>
    </div>
  </div>`;
  document.getElementById('rematch-btn').addEventListener('click', () => startDuel(seed + 1));
}

function pauseGame() {
  if (screen !== 'duel') return;
  screen = 'paused';
  overlayEl.innerHTML = `<div class="screen dim-screen"><div class="panel">
    <h1>Jeda<span class="sub">Duel Penjaga Selat</span></h1>
    <p class="lede">Ronde ${state.round} · Nyawamu ${state.player.life} · Nyawa Raja Arus ${state.enemy.life}</p>
    <div class="howto">
      <div><b>Energi</b>Terisi penuh tiap giliran: 3 di awal, +1 tiap dua ronde, maks 6
        (Lentera Selat memberi +1 lagi).</div>
      <div><b>Kata kunci</b><i>Cepat</i> menyerang langsung. <i>Penjaga</i> wajib diserang dulu.
        <i>Hisap</i> memulihkan nyawamu sebesar kerusakan.</div>
      <div><b>Kelelahan</b>Dek berisi 24 kartu. Jika habis, tiap pengambilan
        melukaimu makin besar. Akhiri duel sebelum itu!</div>
    </div>
    <button class="big" id="resume-btn">Lanjut Duel</button>
    <div class="keys"><b>P</b> / <b>Esc</b> untuk lanjut · <b>M</b> suara</div>
  </div></div>`;
  document.getElementById('resume-btn').addEventListener('click', resumeGame);
}

function resumeGame() {
  if (screen !== 'paused') return;
  screen = 'duel';
  overlayEl.innerHTML = '';
  render();
}

function toggleMute() {
  setMuted(!isMuted());
  toast(isMuted() ? 'Suara dimatikan.' : 'Suara dinyalakan.');
  if (screen === 'duel') render();
}

// ---- keyboard ------------------------------------------------------------------

addEventListener('keydown', ev => {
  const key = ev.key;
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (screen === 'title' && (key === 'Enter' || key === ' ')) { ev.preventDefault(); startDuel(seed); return; }
  if ((screen === 'won' || screen === 'lost') && key === 'Enter') { startDuel(seed + 1); return; }
  if (screen === 'paused' && (key === 'p' || key === 'P' || key === 'Escape')) { resumeGame(); return; }
  if (screen !== 'duel') return;
  if (key === 'p' || key === 'P') { pauseGame(); return; }
  if (key === 'Escape') { selectedHand = -1; selectedAttacker = -1; render(); return; }
  if (aiBusy || state.active !== 'player') return;
  if (key === 'e' || key === 'E') { endPlayerTurn(); return; }
  const handSize = state.player.hand.length;
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Tab') {
    ev.preventDefault();
    const dir = key === 'ArrowLeft' ? -1 : 1;
    kbFocus = true;
    focusedHand = handSize ? (focusedHand + dir + handSize) % handSize : 0;
    render();
    return;
  }
  if (key === 'Enter' || key === ' ') {
    ev.preventDefault();
    if (focusedHand < handSize) {
      const el = tableEl.querySelector(`[data-hand="${focusedHand}"]`);
      if (el) onTableClick(el);
    }
  }
});

// ---- boot + headless hooks -------------------------------------------------------
// A driver can replay a seeded duel exactly: dispatch real actions, let the
// AI take either side, and read the plain-JSON state. ?seed= fixes the shuffle.
window.__saga = {
  get state() { return state; },
  get screen() { return screen; },
  start(newSeed) { startDuel(newSeed); return state; },
  dispatch(action) {
    const result = dispatch(state, action);
    if (!result.error) { state = result.state; render(); playEvents(result.events); }
    return result;
  },
  aiTurn(side) {
    const result = takeTurn(state, side);
    state = result.state;
    render();
    playEvents(result.events);
    return result;
  },
  choose(side) { return chooseAction(state, side); },
  showWin, showLoss, showTitle,
};

render();
if (params.get('stage') === 'duel') startDuel(seed);
else showTitle();
