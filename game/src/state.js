// TIDEBANK game state and rules. Win a trick, then BANK it (coins up, flood up) or RELEASE it
// (flood drains, life returns). Greed drowns you: flood full or life empty loses the harbor.
import { buildDeck, HARBORS, CAPTAINS, CHARMS, STORMS, FEATS } from "./cards.js";
import { legalCards, beats, chooseAiCard } from "./ai.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SAVE_KEY = "tidebank-save-v1";
export function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; }
}
export function storeSave(save) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

export class Game {
  constructor(seed) {
    this.rng = mulberry32(seed || 20261218);
    this.screen = "title"; // title | duel | draft | victory | defeat
    this.showRules = false;
    this.save = loadSave();
    this.unlocked = this.save.unlocked || 0;
    this.feats = new Set(this.save.feats || []);
    this.harborIdx = 0;
    this.charms = [];
    this.log = [];
    this.message = "";
    this.resetCampaignStats();
  }
  resetCampaignStats() {
    this.stats = { banked: 0, released: 0, followed: 0, storms: 0, streak: 0, bestStreak: 0 };
  }
  hasCharm(id) { return this.charms.some((c) => c.id === id); }
  unlockFeat(i) {
    if (!this.feats.has(i)) {
      this.feats.add(i);
      this.log.unshift("★ FEAT: " + FEATS[i]);
      this.save.feats = [...this.feats]; storeSave(this.save);
    }
  }
  startCampaign(fromHarbor) {
    this.harborIdx = fromHarbor || 0;
    this.charms = [];
    this.resetCampaignStats();
    this.startHarbor(this.harborIdx);
  }
  startHarbor(idx) {
    this.harborIdx = idx;
    const h = HARBORS[idx];
    this.harbor = h;
    this.captain = CAPTAINS[h.captain];
    this.trump = h.trump;
    this.coins = 0;
    this.target = h.target;
    this.flood = this.hasCharm("tideBell") ? 0 : 2;
    this.floodMax = h.floodMax;
    this.maxLife = 24 + (this.hasCharm("ironHull") ? 8 : 0);
    this.life = this.maxLife;
    this.foeLife = h.foeLife;
    this.foeMax = h.foeLife;
    this.round = 0;
    this.tricksWon = 0; this.tricksLost = 0;
    this.log = [this.captain.name + ": " + this.captain.line];
    this.newRound();
    this.screen = "duel";
  }
  newRound() {
    this.round++;
    const deck = buildDeck();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.hand = deck.slice(0, 8).sort((a, b) => a.suit.localeCompare(b.suit) || a.rank - b.rank);
    this.foeHand = deck.slice(8, 16);
    this.deckLeft = deck.length - 16;
    this.played = { you: null, foe: null };
    this.leader = this.round % 2 === 1 ? "you" : "foe";
    this.phase = this.leader === "you" ? "play" : "foeLead";
    this.pendingTrick = null;
    // A seeded storm event every round after the first.
    this.storm = this.round === 1 ? null : STORMS[Math.floor(this.rng() * STORMS.length)];
    if (this.storm) {
      this.stats.storms++;
      if (this.stats.storms >= 5) this.unlockFeat(11);
      this.log.unshift("ϟ " + this.storm.name + " — " + this.storm.text);
      if (this.storm.id === "lowtide") this.flood = Math.max(0, this.flood - 3);
    }
    if (new Set(this.hand.map((c) => c.suit)).size === 4) this.unlockFeat(18);
    this.message = this.leader === "you" ? "Your lead — click a card (keys 1–8)." : this.captain.name + " leads…";
  }
  cardBonus(card) {
    let b = 0;
    if (card.suit === "lantern" && this.hasCharm("lanternOil")) b += 2;
    if (card.suit === "storm" && this.hasCharm("stormRod")) b += 2;
    if (card.suit === this.trump && this.hasCharm("captainsLuck")) b += 1;
    return b;
  }
  legal() { return legalCards(this.hand, this.played.foe); }
  playCard(card) {
    if (this.screen !== "duel" || this.phase !== "play") return false;
    if (!this.legal().includes(card)) { this.message = "You must follow suit if you can!"; return false; }
    if (this.played.foe && card.suit === this.played.foe.suit) {
      this.stats.followed++;
      if (this.stats.followed >= 10) this.unlockFeat(5);
    }
    this.hand = this.hand.filter((c) => c !== card);
    this.played.you = card;
    if (this.played.foe) this.resolveTrick();
    else {
      this.phase = "foeReply";
      const reply = chooseAiCard(this.captain.style, this.foeHand, card, this.trump, this.storm && this.storm.id, this.rng);
      this.foeHand = this.foeHand.filter((c) => c !== reply);
      this.played.foe = reply;
      this.resolveTrick();
    }
    return true;
  }
  foeLeadNow() {
    if (this.phase !== "foeLead") return;
    const card = chooseAiCard(this.captain.style, this.foeHand, null, this.trump, this.storm && this.storm.id, this.rng);
    this.foeHand = this.foeHand.filter((c) => c !== card);
    this.played.foe = card;
    this.phase = "play";
    this.message = this.captain.name + " led " + card.rank + " " + card.suit + ". Follow suit if you can!";
  }
  resolveTrick() {
    const led = this.leader === "you" ? this.played.you : this.played.foe;
    const youWin = beats(this.played.you, this.played.foe, led.suit, this.trump,
      this.storm && this.storm.id, this.cardBonus(this.played.you), 0);
    const value = this.played.you.rank + this.played.foe.rank;
    if (youWin) {
      this.tricksWon++;
      this.stats.streak++; this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
      if (this.stats.bestStreak >= 8) this.unlockFeat(10);
      if (this.played.you.suit === this.trump) this.unlockFeat(4);
      if (this.played.you.rank === 1) this.unlockFeat(15);
      if (this.storm && this.storm.id === "squall") this.coins += 6;
      this.pendingTrick = value;
      this.phase = "choice";
      const bank = this.bankPreview(), rel = this.releasePreview();
      this.message = "Trick won (" + value + ")! BANK +" + bank.coins + " coins, flood +" + bank.flood +
        " — or RELEASE flood −" + rel.drain + ", life +" + rel.heal + "?";
    } else {
      this.tricksLost++;
      this.stats.streak = 0;
      let dmg = Math.ceil(value / 6);
      if (this.storm && this.storm.id === "bloodmoon") dmg *= 2;
      this.life -= dmg;
      if (!this.hasCharm("drainCharm")) this.flood += 1;
      this.log.unshift(this.captain.name + " takes the trick (" + value + "). You lose " + dmg + " life, flood +1.");
      this.message = this.captain.name + " wins that trick. −" + dmg + " life.";
      this.afterTrick("foe");
    }
  }
  bankPreview() {
    let coins = this.pendingTrick + (this.hasCharm("gilded") ? 4 : 0);
    if (this.storm && this.storm.id === "double") coins *= 2;
    let flood = Math.max(1, Math.ceil(this.pendingTrick / 8));
    if (this.hasCharm("sandbag")) flood = Math.max(0, flood - 1);
    if (this.storm && this.storm.id === "headwind") flood = 0;
    return { coins, flood };
  }
  releasePreview() {
    let drain = 4 + (this.hasCharm("sluice") ? 2 : 0);
    if (this.storm && this.storm.id === "calm") drain *= 2;
    let heal = 2 + (this.hasCharm("secondWind") ? 2 : 0);
    if (this.storm && this.storm.id === "stillwater") heal *= 2;
    return { drain, heal, coins: 2 + (this.hasCharm("pearlPurse") ? 5 : 0) };
  }
  chooseBank() {
    if (this.phase !== "choice") return;
    const p = this.bankPreview();
    this.coins += p.coins;
    this.flood += p.flood;
    let dmg = Math.ceil(this.pendingTrick / 3);
    if (this.storm && this.storm.id === "bloodmoon") dmg *= 2;
    this.foeLife -= dmg;
    this.stats.banked++;
    this.unlockFeat(0);
    if (this.stats.banked >= 5) this.unlockFeat(1);
    if (this.pendingTrick >= 20) this.unlockFeat(16);
    if (this.coins >= 100) this.unlockFeat(9);
    this.log.unshift("⚓ BANKED +" + p.coins + " coins, flood +" + p.flood + ", " + this.captain.name + " −" + dmg + " life.");
    this.pendingTrick = null;
    this.afterTrick("you", true);
  }
  chooseRelease() {
    if (this.phase !== "choice") return;
    const p = this.releasePreview();
    this.flood = Math.max(0, this.flood - p.drain);
    this.life = Math.min(this.maxLife, this.life + p.heal);
    this.coins += p.coins;
    this.stats.released++;
    if (this.stats.released >= 5) this.unlockFeat(3);
    this.log.unshift("≋ RELEASED: flood −" + p.drain + ", life +" + p.heal + ", +" + p.coins + " coins.");
    this.pendingTrick = null;
    this.afterTrick("you", false);
  }
  afterTrick(winner, banked) {
    if (this.flood >= this.floodMax) return this.defeat("The flood took the harbor. Greed drowns, Captain Wren.");
    if (this.life <= 0) return this.defeat("Your crew is spent and the tide keeps the rest.");
    if (this.coins >= this.target || this.foeLife <= 0) {
      if (banked) this.unlockFeat(19);
      if (this.flood >= 10) this.unlockFeat(2);
      if (this.flood === 0) this.unlockFeat(17);
      if (this.life < 6) this.unlockFeat(13);
      return this.victory();
    }
    this.leader = winner;
    this.played = { you: null, foe: null };
    if (this.hand.length === 0) { this.newRound(); return; }
    if (winner === "foe") { this.phase = "foeLead"; this.message = this.captain.name + " leads the next trick…"; }
    else { this.phase = "play"; this.message = "You lead. Click a card (keys 1–8)."; }
  }
  victory() {
    this.screen = "victory";
    if (this.harborIdx === 0) this.unlockFeat(6);
    if (this.harborIdx === 2) this.unlockFeat(7);
    if (this.harborIdx === 5) this.unlockFeat(8);
    if (this.captain.style === "storm") this.unlockFeat(14);
    this.unlocked = Math.max(this.unlocked, Math.min(5, this.harborIdx + 1));
    this.save.unlocked = this.unlocked; storeSave(this.save);
    // Draft pool: three charms you do not own yet.
    const pool = CHARMS.filter((c) => !this.hasCharm(c.id));
    this.draft = [];
    while (this.draft.length < Math.min(3, pool.length)) {
      const pick = pool[Math.floor(this.rng() * pool.length)];
      if (!this.draft.includes(pick)) this.draft.push(pick);
    }
  }
  defeat(reason) {
    this.screen = "defeat";
    this.defeatReason = reason;
  }
  takeCharm(charm) {
    if (charm) {
      this.charms.push(charm);
      if (charm.id === "ironHull") this.life += 8;
      if (this.charms.length >= 3) this.unlockFeat(12);
      this.log.unshift("✦ Charm taken: " + charm.name);
    }
    if (this.harborIdx >= 5) { this.screen = "title"; return; }
    this.startHarbor(this.harborIdx + 1);
  }
}
export { HARBORS, CAPTAINS, CHARMS, STORMS, FEATS };
