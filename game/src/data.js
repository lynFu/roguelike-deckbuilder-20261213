// Card, enemy and relic definitions for Ashen Arcana.
// Card effect fields are read by the battle engine in main.js:
// dmg/hits, block, draw, energy, burn, weak, vuln, strength, dex, heal,
// selfDmg, exhaust, thorns. target: 'enemy' | 'all' | 'self'.
export const CARDS = {
  strike:      { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'sword',  dmg: 6, text: 'Deal 6 damage.' },
  guard:       { name: 'Candle Guard', cost: 1, type: 'Skill',  rarity: 'starter', target: 'self',  icon: 'shield', block: 5, text: 'Gain 5 Block.' },
  dart:        { name: 'Ember Dart',   cost: 0, type: 'Attack', rarity: 'common',  target: 'enemy', icon: 'flame',  dmg: 3, burn: 2, text: 'Deal 3 damage. Apply 2 Burn.' },
  veil:        { name: 'Ash Veil',     cost: 1, type: 'Skill',  rarity: 'common',  target: 'self',  icon: 'moon',   block: 7, draw: 1, text: 'Gain 7 Block. Draw 1 card.' },
  twin:        { name: 'Twin Fangs',   cost: 1, type: 'Attack', rarity: 'common',  target: 'enemy', icon: 'sword',  dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  kindle:      { name: 'Kindle',       cost: 0, type: 'Skill',  rarity: 'common',  target: 'self',  icon: 'bolt',   energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  flicker:     { name: 'Flicker Step', cost: 1, type: 'Skill',  rarity: 'common',  target: 'self',  icon: 'wind',   block: 4, draw: 2, text: 'Gain 4 Block. Draw 2 cards.' },
  cinder:      { name: 'Cinder Arc',   cost: 1, type: 'Attack', rarity: 'common',  target: 'all',   icon: 'flame',  dmg: 5, text: 'Deal 5 damage to ALL enemies.' },
  ward:        { name: 'Wax Ward',     cost: 2, type: 'Skill',  rarity: 'common',  target: 'self',  icon: 'shield', block: 13, text: 'Gain 13 Block.' },
  siphon:      { name: 'Soul Siphon',  cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'drop',  dmg: 7, heal: 3, text: 'Deal 7 damage. Heal 3 HP.' },
  shatter:     { name: 'Shatter',      cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'star',  dmg: 14, vuln: 2, text: 'Deal 14 damage. Apply 2 Vulnerable.' },
  chant:       { name: 'Iron Chant',   cost: 1, type: 'Power',  rarity: 'uncommon', target: 'self',  icon: 'bell',   strength: 2, text: 'Gain 2 Strength.' },
  bloom:       { name: 'Grave Bloom',  cost: 1, type: 'Skill',  rarity: 'uncommon', target: 'enemy', icon: 'thorn',  weak: 2, vuln: 2, text: 'Apply 2 Weak and 2 Vulnerable.' },
  pyre:        { name: 'Pyre Offering', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all',  icon: 'flame',  dmg: 9, burn: 3, text: 'Deal 9 damage and 3 Burn to ALL enemies.' },
  tithe:       { name: 'Blood Tithe',  cost: 0, type: 'Skill',  rarity: 'uncommon', target: 'self',  icon: 'drop',   selfDmg: 3, draw: 2, energy: 1, text: 'Lose 3 HP. Gain 1 Energy. Draw 2.' },
  quill:       { name: 'Storm Quill',  cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'bolt',   dmg: 5, hits: 3, text: 'Deal 5 damage 3 times.' },
  liturgy:     { name: 'Thorn Liturgy', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self',  icon: 'thorn',  thorns: 3, block: 4, text: 'Gain 4 Block and 3 Thorns.' },
  mirror:      { name: 'Mirror Ash',   cost: 1, type: 'Skill',  rarity: 'uncommon', target: 'self',  icon: 'eye',    dex: 2, block: 3, text: 'Gain 3 Block and 2 Dexterity.' },
  vow:         { name: 'Vow of Coals', cost: 1, type: 'Power',  rarity: 'rare',    target: 'self',  icon: 'flame',  strength: 1, dex: 1, draw: 1, text: 'Gain 1 Strength, 1 Dexterity. Draw 1.' },
  requiem:     { name: 'Requiem',      cost: 3, type: 'Attack', rarity: 'rare',    target: 'all',   icon: 'bell',   dmg: 18, weak: 1, text: 'Deal 18 damage to ALL enemies. Apply 1 Weak.' },
  nova:        { name: 'Nova Reliquary', cost: 2, type: 'Attack', rarity: 'rare',  target: 'enemy', icon: 'star',   dmg: 22, burn: 4, exhaust: true, text: 'Deal 22 damage. Apply 4 Burn. Exhaust.' },
  sanctuary:   { name: 'Sanctuary',    cost: 2, type: 'Skill',  rarity: 'rare',    target: 'self',  icon: 'heart',  block: 10, heal: 6, text: 'Gain 10 Block. Heal 6 HP.' },
  execution:   { name: 'Final Verse',  cost: 2, type: 'Attack', rarity: 'rare',    target: 'enemy', icon: 'sword',  dmg: 10, execute: 12, text: 'Deal 10 damage. +12 if the enemy is below half HP.' },
  wildfire:    { name: 'Wildfire Psalm', cost: 2, type: 'Power', rarity: 'rare',   target: 'all',   icon: 'flame',  burn: 6, draw: 1, text: 'Apply 6 Burn to ALL enemies. Draw 1.' },
};
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'dart'];

// Enemy intent patterns cycle through these moves; the battle engine rolls
// the shown intent from the pattern so the player can always plan around it.
export const ENEMIES = {
  imp:     { name: 'Wax Imp',       hp: [24, 30], scale: 0.92, pattern: [
    { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'debuff', weak: 1, label: 'Soot' }] },
  hound:   { name: 'Ash Hound',     hp: [32, 40], scale: 1.0, pattern: [
    { kind: 'attack', dmg: 8 }, { kind: 'buff', strength: 2, label: 'Howl' }, { kind: 'attack', dmg: 5, hits: 2 }] },
  wraith:  { name: 'Bell Wraith',   hp: [28, 36], scale: 1.05, pattern: [
    { kind: 'debuff', vuln: 2, label: 'Toll' }, { kind: 'attack', dmg: 11 }, { kind: 'block', block: 9 }] },
  acolyte: { name: 'Thorn Acolyte', hp: [38, 46], scale: 1.02, pattern: [
    { kind: 'attack', dmg: 7 }, { kind: 'block', block: 8, strength: 1 }, { kind: 'attack', dmg: 13 }] },
  knight:  { name: 'Mirror Knight', hp: [55, 68], scale: 1.18, elite: true, pattern: [
    { kind: 'attack', dmg: 12 }, { kind: 'block', block: 14 }, { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'buff', strength: 2, label: 'Polish' }] },
  abbess:  { name: 'The Cinder Abbess', hp: [150, 150], scale: 1.55, boss: true, pattern: [
    { kind: 'attack', dmg: 14 }, { kind: 'debuff', weak: 2, vuln: 1, label: 'Confession' },
    { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'block', block: 18, strength: 2 },
    { kind: 'attack', dmg: 20 }] },
};
export const RELICS = {
  heart:  { name: 'Ember Heart',   icon: 'heart',  text: '+12 Max HP, heal 12.' },
  bell:   { name: 'Brass Bell',    icon: 'bell',   text: '+1 Energy on turn 1 of each battle.' },
  seal:   { name: 'Wax Seal',      icon: 'shield', text: 'Start each battle with 8 Block.' },
  rosary: { name: 'Thorn Rosary',  icon: 'thorn',  text: 'Attackers take 2 damage.' },
  vial:   { name: 'Moon Vial',     icon: 'moon',   text: 'Heal 4 HP after each battle.' },
  quill:  { name: 'Pilgrim Quill', icon: 'wind',   text: 'Draw 1 extra card on turn 1.' },
};
export const RARITY_COLORS = { starter: 0x9a8f7a, common: 0xb8c4ce, uncommon: 0x4fc3c7, rare: 0xf6c453 };
