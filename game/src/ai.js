// Raja Arus — the AI opponent. Deterministic given the game state:
// no randomness of its own, so a seeded duel replays exactly.
// It looks for lethal first, removes big threats with spells, develops
// its board, then attacks: favourable trades when they exist, face
// otherwise, always respecting Penjaga (guard).

import { CARD_BY_ID } from './cards.js';
import { dispatch, other, effectiveAtk, canAttack, guardsOf, BOARD_SLOTS } from './engine.js';

function boardAttack(state, side) {
  let sum = 0;
  for (let s = 0; s < BOARD_SLOTS; s++)
    if (canAttack(state, side, s)) sum += effectiveAtk(state, side, s);
  return sum;
}

/** Choose the AI's next single action for `side`, or endTurn when done. */
export function chooseAction(state, side) {
  const me = state[side];
  const foe = other(side);
  const foeSide = state[foe];

  // 1) Lethal: ready attackers + burn spells reach the enemy hero.
  const guards = guardsOf(state, foe);
  if (guards.length === 0) {
    let reach = boardAttack(state, side);
    for (const id of me.hand) {
      const c = CARD_BY_ID[id];
      if (c.kind === 'spell' && c.effect === 'damage' && c.cost <= me.energy) reach += c.amount;
    }
    if (reach >= foeSide.life) {
      // Send burn at the face first, then swing.
      const burn = me.hand.findIndex(id => {
        const c = CARD_BY_ID[id];
        return c.kind === 'spell' && c.effect === 'damage' && c.cost <= me.energy;
      });
      if (burn >= 0) return { type: 'play', side, handIndex: burn, target: { side: foe, slot: -1 } };
      for (let s = 0; s < BOARD_SLOTS; s++)
        if (canAttack(state, side, s)) return { type: 'attack', side, slot: s, targetSlot: -1 };
    }
  }

  // 2) Removal: a damage spell that kills the biggest enemy creature.
  for (let i = 0; i < me.hand.length; i++) {
    const c = CARD_BY_ID[me.hand[i]];
    if (c.kind !== 'spell' || c.effect !== 'damage' || c.cost > me.energy) continue;
    let best = -1, bestValue = 3; // only spend removal on real threats
    foeSide.board.forEach((u, slot) => {
      if (!u) return;
      const value = effectiveAtk(state, foe, slot) + u.hp;
      if (u.hp <= c.amount && value > bestValue) { best = slot; bestValue = value; }
    });
    if (best >= 0) return { type: 'play', side, handIndex: i, target: { side: foe, slot: best } };
  }

  // 3) Area spell when it kills at least two, or clears a wide board.
  for (let i = 0; i < me.hand.length; i++) {
    const c = CARD_BY_ID[me.hand[i]];
    if (c.kind !== 'spell' || c.effect !== 'aoe' || c.cost > me.energy) continue;
    const units = foeSide.board.filter(Boolean);
    const kills = units.filter(u => u.hp <= c.amount).length;
    if (kills >= 2 || units.length >= 3) return { type: 'play', side, handIndex: i };
  }

  // 4) Fog when the enemy board threatens heavy damage next turn.
  for (let i = 0; i < me.hand.length; i++) {
    const c = CARD_BY_ID[me.hand[i]];
    if (c.kind !== 'spell' || c.effect !== 'sleep' || c.cost > me.energy) continue;
    let threat = 0;
    foeSide.board.forEach((u, slot) => { if (u) threat += effectiveAtk(state, foe, slot); });
    if (threat >= 7) return { type: 'play', side, handIndex: i };
  }

  // 5) Heal when hurt, draw when hand is thin.
  for (let i = 0; i < me.hand.length; i++) {
    const c = CARD_BY_ID[me.hand[i]];
    if (c.kind !== 'spell' || c.cost > me.energy) continue;
    if (c.effect === 'heal' && me.life <= 14) return { type: 'play', side, handIndex: i };
    if (c.effect === 'draw' && me.hand.length <= 3) return { type: 'play', side, handIndex: i };
  }

  // 6) Develop: play the most expensive affordable creature/relic.
  if (me.board.includes(null)) {
    let best = -1, bestCost = -1;
    me.hand.forEach((id, i) => {
      const c = CARD_BY_ID[id];
      if ((c.kind === 'creature' || c.kind === 'relic') && c.cost <= me.energy && c.cost > bestCost) {
        best = i; bestCost = c.cost;
      }
    });
    if (best >= 0) return { type: 'play', side, handIndex: best };
  }

  // 7) Leftover spells: heal/draw/fog/aoe if nothing better, burn a big
  //    creature even without the kill when energy would be wasted.
  for (let i = 0; i < me.hand.length; i++) {
    const c = CARD_BY_ID[me.hand[i]];
    if (c.kind !== 'spell' || c.cost > me.energy) continue;
    if (c.effect === 'draw') return { type: 'play', side, handIndex: i };
    if (c.effect === 'heal' && me.life <= 20) return { type: 'play', side, handIndex: i };
    if (c.effect === 'aoe' && foeSide.board.some(Boolean)) return { type: 'play', side, handIndex: i };
    if (c.effect === 'sleep' && foeSide.board.some(u => u && CARD_BY_ID[u.cardId].kind === 'creature'))
      return { type: 'play', side, handIndex: i };
    if (c.effect === 'damage') {
      let best = -1, bestValue = 6;
      foeSide.board.forEach((u, slot) => {
        if (!u) return;
        const value = effectiveAtk(state, foe, slot) + u.hp;
        if (value > bestValue) { best = slot; bestValue = value; }
      });
      if (best >= 0) return { type: 'play', side, handIndex: i, target: { side: foe, slot: best } };
    }
  }

  // 8) Attacks: favourable trade (kill and survive, or trade up), else face.
  for (let s = 0; s < BOARD_SLOTS; s++) {
    if (!canAttack(state, side, s)) continue;
    const myAtk = effectiveAtk(state, side, s);
    const myUnit = me.board[s];
    const targets = guards.length > 0 ? guards
      : foeSide.board.map((u, i) => (u ? i : -1)).filter(i => i >= 0);
    let bestTrade = -1, bestScore = 0;
    for (const t of targets) {
      const defender = foeSide.board[t];
      const defAtk = effectiveAtk(state, foe, t);
      const kills = myAtk >= defender.hp;
      const survives = defAtk < myUnit.hp;
      let score = 0;
      if (kills && survives) score = 10 + defAtk + defender.hp;
      else if (kills && defAtk + defender.hp > myAtk + myUnit.hp) score = 5 + defAtk;
      else if (guards.length > 0) score = 1; // must chew through the guard
      if (score > bestScore) { bestScore = score; bestTrade = t; }
    }
    if (bestTrade >= 0) return { type: 'attack', side, slot: s, targetSlot: bestTrade };
    if (guards.length === 0) return { type: 'attack', side, slot: s, targetSlot: -1 };
  }

  return { type: 'endTurn', side };
}

/**
 * Play a whole turn for `side` instantly (headless drivers, staging).
 * Returns { state, events, actions } — the UI instead steps chooseAction
 * one at a time so the player can watch Raja Arus move.
 */
export function takeTurn(state, side) {
  let current = state;
  const events = [];
  const actions = [];
  for (let guard = 0; guard < 60; guard++) {
    if (current.phase !== 'playing' || current.active !== side) break;
    const action = chooseAction(current, side);
    const result = dispatch(current, action);
    if (result.error) break;
    current = result.state;
    events.push(...result.events);
    actions.push(action);
    if (action.type === 'endTurn') break;
  }
  return { state: current, events, actions };
}
