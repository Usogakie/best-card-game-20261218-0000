// TIDEBANK entry point: canvas setup, input, seeded screenshot scenes (?shot=duel|title|victory|defeat).
import { Game } from "./state.js";
import { draw, W, H } from "./render.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || "20261218", 10);
const game = new Game(seed);
const shot = params.get("shot");
let hits = [];
let foeTimer = 0;

function preset(name) {
  if (name === "title") { game.screen = "title"; game.unlocked = Math.max(game.unlocked, 2); [0, 1, 4, 6].forEach((i) => game.feats.add(i)); }
  if (name === "duel") {
    game.startCampaign(0);
    game.charms = [{ id: "gilded", name: "Gilded Hook", icon: "⚓", text: "" }, { id: "sluice", name: "Open Sluice", icon: "≋", text: "" }];
    game.coins = 38; game.flood = 7; game.life = 17; game.foeLife = 19;
    game.tricksWon = 5; game.tricksLost = 3; game.round = 2;
    game.storm = { id: "double", name: "GOLDEN GALE", text: "BANK pays double coins this round!" };
    // Mid-trick: foe led, your winning card is down, BANK vs RELEASE choice is open.
    const foeCard = game.foeHand.find((c) => c.suit === "lantern") || game.foeHand[0];
    game.foeHand = game.foeHand.filter((c) => c !== foeCard);
    const yourCard = game.hand.filter((c) => c.suit === foeCard.suit).sort((a, b) => b.rank - a.rank)[0]
      || game.hand.slice().sort((a, b) => b.rank - a.rank)[0];
    game.hand = game.hand.filter((c) => c !== yourCard);
    game.played = { you: yourCard, foe: foeCard };
    game.leader = "foe"; game.pendingTrick = yourCard.rank + foeCard.rank; game.phase = "choice";
    game.log = ["⚓ BANKED +18 coins, flood +3, Captain Brine −5 life.", "≋ RELEASED: flood −3, life +2, +2 coins.",
      "ϟ GOLDEN GALE — BANK pays double coins this round!", "Captain Brine takes the trick (14). You lose 3 life, flood +1."];
    [0, 1, 4, 5, 16].forEach((i) => game.feats.add(i));
    game.message = "Trick won! BANK or RELEASE?";
  }
  if (name === "victory") {
    game.startCampaign(0);
    game.coins = 64; game.flood = 9; game.life = 14; game.tricksWon = 11; game.tricksLost = 5;
    [0, 1, 4, 6, 16].forEach((i) => game.feats.add(i));
    game.victory();
  }
  if (name === "defeat") {
    game.startCampaign(4);
    game.coins = 87; game.flood = game.floodMax; game.life = 5; game.tricksWon = 9; game.tricksLost = 8;
    game.stats.banked = 8; game.stats.released = 2;
    [0, 1, 2, 4, 5, 6, 7, 11, 16].forEach((i) => game.feats.add(i));
    game.defeat("The flood took Stormcaller Spit. Eight banks, two releases — greed drowns, Captain Wren.");
  }
}
if (shot) preset(shot);

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = Math.round(W * scale) + "px";
  canvas.style.height = Math.round(H * scale) + "px";
}
addEventListener("resize", resize);
resize();

function act(hit) {
  if (!hit) return;
  if (game.showRules && hit.act !== "closeRules") return;
  switch (hit.act) {
    case "rules": game.showRules = true; sfx.click(); break;
    case "closeRules": game.showRules = false; sfx.click(); break;
    case "title": game.screen = "title"; sfx.click(); break;
    case "start": game.startCampaign(hit.data); sfx.storm(); break;
    case "retry": game.startHarbor(game.harborIdx); sfx.click(); break;
    case "play": if (game.playCard(game.hand[hit.data])) { sfx.card(); if (game.phase === "choice") sfx.bank(); } break;
    case "bank": game.chooseBank(); sfx.bank(); break;
    case "release": game.chooseRelease(); sfx.release(); break;
    case "charm": game.takeCharm(hit.data >= 0 ? game.draft[hit.data] : null); sfx.win(); break;
  }
  if (game.screen === "victory") sfx.win();
  if (game.screen === "defeat") sfx.lose();
  status.textContent = game.message || game.screen;
}
canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  act(hits.slice().reverse().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h));
});
addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "8") act({ act: "play", data: Number(e.key) - 1 });
  else if (e.key === "b" || e.key === "B") act({ act: "bank" });
  else if (e.key === "r" || e.key === "R") act({ act: "release" });
  else if (e.key === "Escape") { game.showRules = false; }
});

function frame(now) {
  // The captain leads after a readable beat, never instantly.
  if (game.screen === "duel" && game.phase === "foeLead" && !shot) {
    if (!foeTimer) foeTimer = now + 900;
    if (now >= foeTimer) { foeTimer = 0; game.foeLeadNow(); sfx.card(); }
  } else foeTimer = 0;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  hits = draw(ctx, game, shot ? 1200 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
