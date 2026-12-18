// Saga Kartu Nusantara — pure rules engine.
// The whole game state is plain JSON and every change goes through
// dispatch(state, action), which returns a NEW state plus a list of events
// for the UI to animate. Illegal actions return { error } with the state
// untouched, so a headless driver can verify energy, summoning sickness,
// guard, combat math, fatigue and lethal without guessing at pixels.
// The shuffle is seeded (mulberry32) so ?seed= replays a duel exactly.

import { CARDS, CARD_BY_ID } from './cards.js';

export const BOARD_SLOTS = 4;
export const START_LIFE = 30;
export const START_HAND = 5;
export const MAX_ENERGY_CAP = 6;

export const other = side => (side === 'player' ? 'enemy' : 'player');

/** Deterministic PRNG step; rng state lives inside the game state. */
export function nextRandom(state) {
  state.rng = (state.rng + 0x6D2B79F5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffledDeck(state) {
  const deck = CARDS.map(c => c.id);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(state) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function freshSide(state) {
  return {
    life: START_LIFE,
    deck: shuffledDeck(state),
    hand: [],
    board: Array(BOARD_SLOTS).fill(null),
    energy: 0,
    maxEnergy: 3,
    fatigue: 0,
    turnsTaken: 0,
  };
}

/** A new duel. Player moves first; both heroes start at 30 life, 5 cards. */
export function newGame(seed = 1) {
  const state = {
    seed: seed >>> 0,
    rng: (seed >>> 0) || 1,
    phase: 'playing',          // 'playing' | 'won' | 'lost' (from player's view)
    active: 'player',
    round: 1,
    player: null,
    enemy: null,
    log: [],
    stats: { cardsPlayed: 0, damageDealt: 0, creaturesSlain: 0, spellsCast: 0 },
  };
  state.player = freshSide(state);
  state.enemy = freshSide(state);
  for (let i = 0; i < START_HAND; i++) {
    state.player.hand.push(state.player.deck.pop());
    state.enemy.hand.push(state.enemy.deck.pop());
  }
  startTurn(state, 'player', []);
  pushLog(state, 'Duel dimulai. Penjaga Selat melawan Raja Arus!');
  return state;
}

function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

const heroName = side => (side === 'player' ? 'Penjaga Selat' : 'Raja Arus');

/** Effective attack: printed attack plus a Keris Pusaka aura if present. */
export function effectiveAtk(state, side, slot) {
  const unit = state[side].board[slot];
  if (!unit) return 0;
  const card = CARD_BY_ID[unit.cardId];
  let atk = card.atk || 0;
  if (card.kind === 'creature' &&
      state[side].board.some(u => u && CARD_BY_ID[u.cardId].effect === 'aura')) atk += 1;
  return atk;
}

export function guardsOf(state, side) {
  return state[side].board
    .map((u, i) => (u && CARD_BY_ID[u.cardId].keyword === 'guard' ? i : -1))
    .filter(i => i >= 0);
}

export function canAttack(state, side, slot) {
  const unit = state[side].board[slot];
  if (!unit) return false;
  const card = CARD_BY_ID[unit.cardId];
  return card.kind === 'creature' && !unit.sick && !unit.attacked && unit.asleep === 0;
}

function drawCards(state, side, count, events) {
  const me = state[side];
  for (let i = 0; i < count; i++) {
    if (me.deck.length === 0) {
      me.fatigue += 1;
      me.life -= me.fatigue;
      events.push({ type: 'fatigue', side, amount: me.fatigue });
      pushLog(state, `${heroName(side)} kehabisan kartu — lelah ${me.fatigue}!`);
    } else if (me.hand.length < 10) {
      me.hand.push(me.deck.pop());
      events.push({ type: 'draw', side });
    }
  }
}

function startTurn(state, side, events) {
  const me = state[side];
  me.turnsTaken += 1;
  // 3 energy, +1 max every other round, capped at 6 (brief rule).
  me.maxEnergy = Math.min(MAX_ENERGY_CAP, 3 + Math.floor((me.turnsTaken - 1) / 2));
  let bonus = 0;
  for (const u of me.board) if (u && CARD_BY_ID[u.cardId].effect === 'energy') bonus += 1;
  me.energy = me.maxEnergy + bonus;
  for (const u of me.board) {
    if (!u) continue;
    u.sick = false;
    u.attacked = false;
  }
  // First player does not draw on the very first turn.
  if (!(side === 'player' && me.turnsTaken === 1)) drawCards(state, side, 1, events);
  events.push({ type: 'turnStart', side, energy: me.energy });
}

function checkEnd(state, events) {
  if (state.phase !== 'playing') return;
  if (state.enemy.life <= 0 && state.player.life > 0) {
    state.phase = 'won';
    events.push({ type: 'gameOver', result: 'won' });
    pushLog(state, 'Raja Arus tumbang. Selat kembali tenang!');
  } else if (state.player.life <= 0) {
    state.phase = 'lost';
    events.push({ type: 'gameOver', result: 'lost' });
    pushLog(state, 'Penjaga Selat gugur. Arus menguasai selat…');
  }
}

function killIfDead(state, side, slot, events, bySide) {
  const unit = state[side].board[slot];
  if (unit && unit.hp <= 0) {
    events.push({ type: 'death', side, slot, cardId: unit.cardId });
    pushLog(state, `${CARD_BY_ID[unit.cardId].name} gugur.`);
    state[side].board[slot] = null;
    if (bySide === 'player' && side === 'enemy') state.stats.creaturesSlain += 1;
    return true;
  }
  return false;
}

function damageHero(state, side, amount, events, bySide) {
  state[side].life -= amount;
  events.push({ type: 'heroDamage', side, amount });
  if (bySide === 'player' && side === 'enemy') state.stats.damageDealt += amount;
}

function damageUnit(state, side, slot, amount, events, bySide) {
  const unit = state[side].board[slot];
  if (!unit) return;
  unit.hp -= amount;
  events.push({ type: 'unitDamage', side, slot, amount });
  if (bySide === 'player' && side === 'enemy') state.stats.damageDealt += amount;
  killIfDead(state, side, slot, events, bySide);
}

/**
 * Apply one action. Actions:
 *   { type:'play', side, handIndex, target? }  target: {side, slot} slot -1 = hero
 *   { type:'attack', side, slot, targetSlot }  targetSlot -1 = enemy hero
 *   { type:'endTurn', side }
 * Returns { state, events } or { state (unchanged), events: [], error }.
 */
export function dispatch(prev, action) {
  const fail = error => ({ state: prev, events: [], error });
  if (prev.phase !== 'playing') return fail('Duel sudah selesai.');
  if (action.side !== prev.active) return fail('Bukan giliranmu.');

  const state = structuredClone(prev);
  const events = [];
  const side = action.side;
  const foe = other(side);
  const me = state[side];

  if (action.type === 'endTurn') {
    for (const u of me.board) if (u && u.asleep > 0) u.asleep -= 1;
    state.active = foe;
    if (foe === 'player') state.round += 1;
    pushLog(state, `${heroName(side)} mengakhiri giliran.`);
    events.push({ type: 'endTurn', side });
    startTurn(state, foe, events);
    checkEnd(state, events);
    return { state, events };
  }

  if (action.type === 'play') {
    const cardId = me.hand[action.handIndex];
    if (!cardId) return fail('Kartu tidak ada di tangan.');
    const card = CARD_BY_ID[cardId];
    if (card.cost > me.energy) return fail(`Energi kurang: butuh ${card.cost}, punya ${me.energy}.`);

    if (card.kind === 'creature' || card.kind === 'relic') {
      const slot = me.board.indexOf(null);
      if (slot < 0) return fail('Papan penuh (4 slot).');
      me.energy -= card.cost;
      me.hand.splice(action.handIndex, 1);
      me.board[slot] = {
        cardId, hp: card.hp, maxHp: card.hp,
        sick: card.keyword !== 'swift', attacked: false, asleep: 0,
      };
      events.push({ type: 'play', side, slot, cardId });
      pushLog(state, `${heroName(side)} memainkan ${card.name}.`);
    } else {
      // spell
      if (card.target === 'any') {
        const t = action.target;
        if (!t || (t.slot >= 0 && !state[t.side].board[t.slot])) return fail('Mantra ini butuh sasaran.');
      }
      me.energy -= card.cost;
      me.hand.splice(action.handIndex, 1);
      events.push({ type: 'spell', side, cardId, target: action.target || null });
      pushLog(state, `${heroName(side)} merapal ${card.name}!`);
      if (side === 'player') state.stats.spellsCast += 1;
      if (card.effect === 'damage') {
        const t = action.target;
        if (t.slot < 0) damageHero(state, t.side, card.amount, events, side);
        else damageUnit(state, t.side, t.slot, card.amount, events, side);
      } else if (card.effect === 'aoe') {
        for (let s = 0; s < BOARD_SLOTS; s++)
          if (state[foe].board[s]) damageUnit(state, foe, s, card.amount, events, side);
      } else if (card.effect === 'heal') {
        const healed = Math.min(card.amount, START_LIFE - me.life);
        me.life += healed;
        events.push({ type: 'heal', side, amount: healed });
      } else if (card.effect === 'draw') {
        drawCards(state, side, card.amount, events);
      } else if (card.effect === 'sleep') {
        for (const u of state[foe].board) if (u) u.asleep = Math.max(u.asleep, card.amount);
        events.push({ type: 'sleep', side: foe });
      }
    }
    if (side === 'player') state.stats.cardsPlayed += 1;
    checkEnd(state, events);
    return { state, events };
  }

  if (action.type === 'attack') {
    const unit = me.board[action.slot];
    if (!unit) return fail('Tidak ada makhluk di slot itu.');
    const card = CARD_BY_ID[unit.cardId];
    if (card.kind !== 'creature') return fail('Relik tidak bisa menyerang.');
    if (unit.sick) return fail(`${card.name} baru dimainkan — tunggu giliran berikutnya.`);
    if (unit.asleep > 0) return fail(`${card.name} terlelap kabut.`);
    if (unit.attacked) return fail(`${card.name} sudah menyerang giliran ini.`);
    const guards = guardsOf(state, foe);
    const targetSlot = action.targetSlot;
    if (guards.length > 0 && !guards.includes(targetSlot))
      return fail('Ada Penjaga — serang Penjaga itu dulu.');
    const atk = effectiveAtk(state, side, action.slot);
    unit.attacked = true;
    events.push({ type: 'attack', side, slot: action.slot, targetSlot, amount: atk });

    if (targetSlot < 0) {
      damageHero(state, foe, atk, events, side);
      pushLog(state, `${card.name} menghantam ${heroName(foe)} sebesar ${atk}!`);
      if (card.keyword === 'drain' && atk > 0) {
        const healed = Math.min(atk, START_LIFE - me.life);
        me.life += healed;
        if (healed > 0) events.push({ type: 'heal', side, amount: healed });
      }
    } else {
      const defender = state[foe].board[targetSlot];
      if (!defender) return fail('Sasaran sudah tidak ada.');
      const defCard = CARD_BY_ID[defender.cardId];
      const defAtk = effectiveAtk(state, foe, targetSlot);
      pushLog(state, `${card.name} menyerang ${defCard.name}.`);
      damageUnit(state, foe, targetSlot, atk, events, side);
      if (card.keyword === 'drain' && atk > 0) {
        const healed = Math.min(atk, START_LIFE - me.life);
        me.life += healed;
        if (healed > 0) events.push({ type: 'heal', side, amount: healed });
      }
      // Defender strikes back with its own attack (relics: 0).
      if (defAtk > 0) damageUnit(state, side, action.slot, defAtk, events, foe);
    }
    checkEnd(state, events);
    return { state, events };
  }

  return fail('Aksi tidak dikenal.');
}

/** Every currently-legal play/attack for a side — used by AI and hints. */
export function legalActions(state, side) {
  const out = [];
  if (state.phase !== 'playing' || state.active !== side) return out;
  const me = state[side];
  const foe = other(side);
  me.hand.forEach((cardId, handIndex) => {
    const card = CARD_BY_ID[cardId];
    if (card.cost > me.energy) return;
    if ((card.kind === 'creature' || card.kind === 'relic') && !me.board.includes(null)) return;
    if (card.kind === 'spell' && card.target === 'any') {
      out.push({ type: 'play', side, handIndex, target: { side: foe, slot: -1 } });
      state[foe].board.forEach((u, slot) => {
        if (u) out.push({ type: 'play', side, handIndex, target: { side: foe, slot } });
      });
      state[side].board.forEach((u, slot) => {
        if (u) out.push({ type: 'play', side, handIndex, target: { side, slot } });
      });
    } else {
      out.push({ type: 'play', side, handIndex });
    }
  });
  for (let slot = 0; slot < BOARD_SLOTS; slot++) {
    if (!canAttack(state, side, slot)) continue;
    const guards = guardsOf(state, foe);
    if (guards.length > 0) {
      for (const g of guards) out.push({ type: 'attack', side, slot, targetSlot: g });
    } else {
      out.push({ type: 'attack', side, slot, targetSlot: -1 });
      state[foe].board.forEach((u, targetSlot) => {
        if (u) out.push({ type: 'attack', side, slot, targetSlot });
      });
    }
  }
  out.push({ type: 'endTurn', side });
  return out;
}
