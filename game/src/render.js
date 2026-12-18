// TIDEBANK renderer: one 1280x720 canvas, a lantern-lit harbour drawn from shapes, no image assets.
import { SUITS, suitOf, HARBORS, CAPTAINS, FEATS } from "./cards.js";

export const W = 1280, H = 720;
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, fill) {
  c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 10; c.shadowOffsetY = 3;
  rr(c, x, y, w, h, 14); c.fillStyle = fill || "rgba(13,27,48,.88)"; c.fill(); c.restore();
  rr(c, x, y, w, h, 14); c.strokeStyle = "rgba(255,196,92,.55)"; c.lineWidth = 2; c.stroke();
}
function txt(c, s, x, y, size, color, align, weight) {
  c.fillStyle = color || "#f4ead2"; c.font = (weight || 700) + " " + size + "px Georgia, 'Times New Roman', serif";
  c.textAlign = align || "left"; c.textBaseline = "middle"; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, color, lh, align) {
  c.font = "600 " + size + "px Georgia, serif";
  const words = String(s).split(" "); let line = "", yy = y;
  for (const w of words) {
    if (c.measureText(line + " " + w).width > maxW && line) { txt(c, line, x, yy, size, color, align, 600); line = w; yy += lh; }
    else line = line ? line + " " + w : w;
  }
  if (line) txt(c, line, x, yy, size, color, align, 600);
  return yy;
}
function bar(c, x, y, w, h, frac, color, label) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = "rgba(255,255,255,.14)"; c.fill();
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 4) { rr(c, x, y, fw, h, h / 2); c.fillStyle = color; c.fill(); }
  if (label) txt(c, label, x + w / 2, y + h / 2 + 1, 14, "#fff", "center", 800);
}
function harbour(c, t, floodFrac) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#0b1836"); sky.addColorStop(0.55, "#173a5e"); sky.addColorStop(1, "#0e4d5c");
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // moon + stars (fixed pseudo-random field so screenshots are stable)
  c.fillStyle = "#f7e8b8"; c.beginPath(); c.arc(1175, 78, 34, 0, 7); c.fill();
  c.fillStyle = "rgba(247,232,184,.25)"; c.beginPath(); c.arc(1175, 78, 52, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 90; i++) { const x = (i * 173) % W, y = (i * 97) % 300; c.fillRect(x, y, i % 3 ? 2 : 3, 2); }
  // rooftops and lit windows along the quay
  for (let i = 0; i < 9; i++) {
    const x = i * 150 - 20, bh = 90 + ((i * 53) % 70), by = 470 - bh;
    c.fillStyle = i % 2 ? "#10233f" : "#0c1c33"; c.fillRect(x, by, 132, bh + 60);
    c.fillStyle = "#081426"; c.beginPath(); c.moveTo(x - 6, by); c.lineTo(x + 66, by - 34); c.lineTo(x + 138, by); c.closePath(); c.fill();
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++)
      if ((i + wx + wy) % 3) { c.fillStyle = "rgba(255,180,60,.85)"; c.fillRect(x + 18 + wx * 38, by + 18 + wy * 30, 14, 18); }
  }
  // lantern strings
  for (let row = 0; row < 2; row++) {
    c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x <= W; x += 40) { const y = 66 + row * 44 + Math.sin(x / 180 + row) * 16; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    for (let i = 0; i < 16; i++) {
      const x = 40 + i * 80, y = 66 + row * 44 + Math.sin(x / 180 + row) * 16 + 14;
      const cols = ["#ffb43c", "#ff7d9c", "#39d0a5", "#8f7bff"];
      c.fillStyle = cols[(i + row) % 4]; c.beginPath(); c.ellipse(x, y, 9, 12, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(255,220,150,.35)"; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill();
    }
  }
  // masted ship silhouette, left
  c.fillStyle = "#071222";
  c.beginPath(); c.moveTo(30, 505); c.lineTo(210, 505); c.lineTo(178, 538); c.lineTo(62, 538); c.closePath(); c.fill();
  c.fillRect(112, 330, 7, 178); c.fillRect(160, 372, 6, 136);
  c.fillStyle = "rgba(244,234,210,.92)";
  c.beginPath(); c.moveTo(122, 338); c.lineTo(122, 452); c.lineTo(188, 452); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(109, 352); c.lineTo(109, 452); c.lineTo(52, 452); c.closePath(); c.fill();
  c.fillStyle = "#c23b3b"; c.beginPath(); c.moveTo(119, 330); c.lineTo(152, 340); c.lineTo(119, 352); c.closePath(); c.fill();
  // sea + flood water rising from the bottom
  const seaY = 528;
  c.fillStyle = "rgba(10,70,96,.85)"; c.fillRect(0, seaY, W, H - seaY);
  const floodH = floodFrac * 300;
  if (floodH > 2) {
    c.fillStyle = "rgba(38,140,190,.5)";
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 32) c.lineTo(x, H - floodH + Math.sin(x / 55 + t / 380) * 7);
    c.lineTo(W, H); c.closePath(); c.fill();
  }
  c.strokeStyle = "rgba(160,225,255,.55)"; c.lineWidth = 3;
  for (let r = 0; r < 4; r++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 32) { const y = seaY + 22 + r * 42 + Math.sin(x / 60 + t / 420 + r * 2) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
}
function drawCard(c, card, x, y, w, h, opts) {
  opts = opts || {};
  const s = suitOf(card.suit);
  c.save();
  if (opts.lift) { c.shadowColor = "rgba(255,196,92,.9)"; c.shadowBlur = 22; }
  else { c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 8; c.shadowOffsetY = 4; }
  rr(c, x, y, w, h, 12); c.fillStyle = opts.dim ? "#cfc4ab" : "#fdf6e0"; c.fill(); c.restore();
  rr(c, x, y, w, h, 12); c.strokeStyle = opts.lift ? "#ffc45c" : s.dark; c.lineWidth = opts.lift ? 4 : 3; c.stroke();
  rr(c, x + 6, y + 6, w - 12, h - 12, 9); c.strokeStyle = s.color; c.lineWidth = 2; c.stroke();
  txt(c, String(card.rank), x + 24, y + 30, 34, s.dark, "center", 900);
  txt(c, s.icon, x + w - 24, y + 30, 28, s.color, "center", 900);
  // crew portrait: simple named sailor bust in suit colours
  const cx = x + w / 2, cy = y + h * 0.44;
  c.fillStyle = s.color; c.beginPath(); c.arc(cx, cy, w * 0.21, 0, 7); c.fill();
  c.fillStyle = "#f0c8a0"; c.beginPath(); c.arc(cx, cy - 4, w * 0.13, 0, 7); c.fill();
  c.fillStyle = s.dark; c.beginPath(); c.arc(cx, cy - w * 0.13, w * 0.14, Math.PI, 0); c.fill();
  c.fillRect(cx - w * 0.19, cy - w * 0.14, w * 0.38, 6);
  c.fillStyle = "#26324a"; c.beginPath(); c.arc(cx - w * 0.05, cy - 2, 3, 0, 7); c.arc(cx + w * 0.05, cy - 2, 3, 0, 7); c.fill();
  c.strokeStyle = "#26324a"; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy + 5, w * 0.055, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  txt(c, s.icon + " " + s.name.toUpperCase(), cx, y + h - 52, 15, s.dark, "center", 900);
  wrap(c, card.name, cx, y + h - 30, w - 16, 15, "#26324a", 17, "center");
  if (opts.trump) { rr(c, x + w / 2 - 34, y - 11, 68, 22, 11); c.fillStyle = "#ffc45c"; c.fill(); txt(c, "★ TRUMP", cx, y, 13, "#5c3a00", "center", 900); }
  if (opts.key) { c.fillStyle = "#173a5e"; c.beginPath(); c.arc(x + 16, y + h - 16, 13, 0, 7); c.fill(); txt(c, opts.key, x + 16, y + h - 15, 15, "#fff", "center", 900); }
}
function cardBack(c, x, y, w, h, label) {
  rr(c, x, y, w, h, 10); c.fillStyle = "#1d3a6e"; c.fill();
  rr(c, x, y, w, h, 10); c.strokeStyle = "#ffc45c"; c.lineWidth = 2.5; c.stroke();
  rr(c, x + 6, y + 6, w - 12, h - 12, 8); c.strokeStyle = "rgba(255,196,92,.6)"; c.lineWidth = 2; c.stroke();
  txt(c, "≋", x + w / 2, y + h / 2 - 8, 34, "#ffc45c", "center", 900);
  if (label) txt(c, label, x + w / 2, y + h - 16, 13, "#f4ead2", "center", 800);
}
function captainFace(c, cap, x, y, r) {
  c.fillStyle = cap.skin; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = "#3a2a1c"; c.beginPath(); c.arc(x, y + r * 0.55, r * 0.72, 0.1 * Math.PI, 0.9 * Math.PI); c.fill(); // beard
  c.fillStyle = cap.hat; c.beginPath(); c.arc(x, y - r * 0.35, r * 0.95, Math.PI, 0); c.fill();
  c.fillRect(x - r * 1.25, y - r * 0.42, r * 2.5, r * 0.22);
  txt(c, "☠", x, y - r * 0.72, r * 0.7, "#f4ead2", "center", 900);
  c.fillStyle = "#1c2436"; c.beginPath(); c.arc(x - r * 0.34, y - r * 0.05, r * 0.09, 0, 7); c.arc(x + r * 0.34, y - r * 0.05, r * 0.09, 0, 7); c.fill();
  c.strokeStyle = "#1c2436"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 0.52, y - r * 0.3); c.lineTo(x - r * 0.16, y - r * 0.22);
  c.moveTo(x + r * 0.52, y - r * 0.3); c.lineTo(x + r * 0.16, y - r * 0.22); c.stroke();
}
function button(c, hits, x, y, w, h, label, sub, fill, act, data) {
  c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill(); c.restore();
  rr(c, x, y, w, h, 14); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2.5; c.stroke();
  txt(c, label, x + w / 2, y + (sub ? h / 2 - 13 : h / 2), sub ? 26 : 24, "#fff", "center", 900);
  if (sub) txt(c, sub, x + w / 2, y + h / 2 + 17, 16, "#fff8e6", "center", 700);
  hits.push({ x, y, w, h, act, data });
}

function drawDuel(c, g, t, hits) {
  const trumpSuit = suitOf(g.trump);
  // top HUD
  panel(c, 12, 10, 1256, 62, "rgba(10,24,46,.94)");
  txt(c, "TIDEBANK", 28, 32, 27, "#ffc45c", "left", 900);
  txt(c, g.harbor.name, 28, 56, 15, "#f4ead2", "left", 700);
  rr(c, 244, 18, 214, 46, 12); c.fillStyle = trumpSuit.dark; c.fill();
  txt(c, "★ TRUMP " + trumpSuit.icon + " " + trumpSuit.name.toUpperCase(), 351, 41, 18, "#fff", "center", 900);
  txt(c, "● COINS " + g.coins + " / " + g.target, 472, 28, 19, "#ffd76a", "left", 900);
  bar(c, 472, 44, 210, 16, g.coins / g.target, "#ffb43c");
  txt(c, "≋ FLOOD " + g.flood + " / " + g.floodMax, 706, 28, 19, g.flood >= g.floodMax - 3 ? "#ff8a8a" : "#8fd8ff", "left", 900);
  bar(c, 706, 44, 180, 16, g.flood / g.floodMax, g.flood >= g.floodMax - 3 ? "#e5484d" : "#2e9fd8");
  txt(c, "♥ YOU " + Math.max(0, g.life) + "/" + g.maxLife, 910, 28, 18, "#ff9db4", "left", 900);
  bar(c, 910, 44, 150, 16, Math.max(0, g.life) / g.maxLife, "#e5487d");
  txt(c, "☠ FOE " + Math.max(0, g.foeLife) + "/" + g.foeMax, 1080, 28, 18, "#c9b8ff", "left", 900);
  bar(c, 1080, 44, 160, 16, Math.max(0, g.foeLife) / g.foeMax, "#8f7bff");

  // left: captain card
  panel(c, 12, 84, 252, 424);
  captainFace(c, g.captain, 138, 158, 52);
  txt(c, g.captain.name, 138, 232, 21, "#ffc45c", "center", 900);
  wrap(c, g.captain.blurb, 138, 260, 228, 15, "#bfe3ff", 19, "center");
  wrap(c, g.captain.line, 138, 306, 228, 15, "#f4ead2", 19, "center");
  txt(c, "TRICKS  YOU " + g.tricksWon + " — " + g.tricksLost + " FOE", 138, 356, 17, "#fff", "center", 900);
  txt(c, "ROUND " + g.round + " · DECK " + g.deckLeft, 138, 382, 15, "#bfe3ff", "center", 700);
  txt(c, "YOUR CHARMS (" + g.charms.length + ")", 28, 408, 15, "#ffc45c", "left", 900);
  if (!g.charms.length) txt(c, "Win a harbor to draft one.", 28, 430, 14, "#cfd8e6", "left", 600);
  g.charms.slice(0, 2).forEach((ch, i) => txt(c, ch.icon + " " + ch.name, 28, 430 + i * 21, 15, "#f4ead2", "left", 700));
  if (g.charms.length > 2) txt(c, "+ " + (g.charms.length - 2) + " more charms", 150, 408, 14, "#bfe3ff", "left", 700);
  button(c, hits, 28, 468, 100, 30, "? RULES", null, "#2e5f8a", "rules");
  button(c, hits, 140, 468, 108, 30, "⌂ TITLE", null, "#44506b", "title");

  // right: log + feats
  panel(c, 1016, 84, 252, 424);
  txt(c, "★ FEATS " + g.feats.size + " / 20", 1032, 108, 18, "#ffc45c", "left", 900);
  const recent = [...g.feats].slice(-4);
  recent.forEach((fi, i) => wrap(c, "★ " + FEATS[fi], 1032, 134 + i * 34, 222, 14, "#ffe9b0", 17));
  if (!recent.length) txt(c, "Bank a trick to earn one.", 1032, 136, 14, "#cfd8e6", "left", 600);
  txt(c, "HARBOUR LOG", 1032, 282, 16, "#8fd8ff", "left", 900);
  let ly = 308;
  for (const line of g.log.slice(0, 5)) { ly = wrap(c, "• " + line, 1032, ly, 222, 14, "#e8eef7", 18) + 24; if (ly > 492) break; }

  // centre table
  panel(c, 276, 84, 728, 424, "rgba(16,42,66,.9)");
  if (g.storm) {
    rr(c, 420, 94, 440, 40, 12); c.fillStyle = "#4a2d8f"; c.fill();
    txt(c, "ϟ " + g.storm.name + " — " + g.storm.text, 640, 114, 16, "#fff", "center", 900);
  } else txt(c, "ROUND " + g.round + " · " + (g.leader === "you" ? "YOU LEAD" : g.captain.name.toUpperCase() + " LEADS") + " · FOLLOW SUIT IF YOU CAN", 640, 112, 16, "#bfe3ff", "center", 800);
  // foe hand
  txt(c, g.captain.name.split(" ").slice(-1)[0].toUpperCase() + "'S HAND ×" + g.foeHand.length, 640, 150, 15, "#cfd8e6", "center", 800);
  const bw = 52, bh = 72, totalW = g.foeHand.length * (bw + 8) - 8;
  g.foeHand.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * (bw + 8);
    if (g.hasCharm("spyglass")) drawCard(c, card, x, 164, bw, bh, {});
    else cardBack(c, x, 164, bw, bh);
  });
  // played cards
  if (g.played.foe) { drawCard(c, g.played.foe, 500, 252, 118, 158, { trump: g.played.foe.suit === g.trump }); txt(c, g.captain.name.toUpperCase(), 559, 428, 15, "#c9b8ff", "center", 900); }
  else { rr(c, 500, 252, 118, 158, 12); c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([8, 7]); c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); txt(c, "FOE", 559, 331, 20, "rgba(255,255,255,.5)", "center", 900); }
  txt(c, "VS", 640, 331, 30, "#ffc45c", "center", 900);
  if (g.played.you) { drawCard(c, g.played.you, 662, 252, 118, 158, { trump: g.played.you.suit === g.trump, lift: g.phase === "choice" }); txt(c, "CAPTAIN WREN (YOU)", 721, 428, 15, "#ffd76a", "center", 900); }
  else { rr(c, 662, 252, 118, 158, 12); c.strokeStyle = "rgba(255,196,92,.6)"; c.setLineDash([8, 7]); c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); txt(c, "PLAY →", 721, 331, 20, "rgba(255,196,92,.85)", "center", 900); }
  // message / choice
  if (g.phase === "choice") {
    const b = g.bankPreview(), r = g.releasePreview();
    button(c, hits, 316, 442, 316, 56, "⚓ BANK  +" + b.coins + " COINS", "flood +" + b.flood + " · foe takes damage", "#b8860b", "bank");
    button(c, hits, 648, 442, 316, 56, "≋ RELEASE", "flood −" + r.drain + " · life +" + r.heal + " · +" + r.coins + " coins", "#1f7a8c", "release");
  } else {
    rr(c, 300, 446, 680, 48, 12); c.fillStyle = "rgba(8,20,38,.85)"; c.fill();
    wrap(c, g.message, 640, 470, 656, 18, "#fff3d6", 22, "center");
  }

  // player hand
  const legal = g.phase === "play" ? g.legal() : [];
  txt(c, "YOUR CREW — click a glowing card or press 1–8", 24, 532, 16, "#fff", "left", 900);
  const cw = 138, chh = 164, gap = 12, x0 = (W - (g.hand.length * cw + (g.hand.length - 1) * gap)) / 2;
  g.hand.forEach((card, i) => {
    const x = x0 + i * (cw + gap), ok = legal.includes(card);
    const y = 548 - (ok ? 10 : 0);
    drawCard(c, card, x, y, cw, chh, { lift: ok, dim: g.phase === "play" && !ok, trump: card.suit === g.trump, key: String(i + 1) });
    if (ok) hits.push({ x, y, w: cw, h: chh, act: "play", data: i });
  });
}

function drawTitle(c, g, t, hits) {
  txt(c, "TIDEBANK", 640, 88, 72, "#ffc45c", "center", 900);
  txt(c, "Win the trick. BANK it for coins as the flood rises — or RELEASE it and breathe. Greed drowns.", 640, 142, 21, "#f4ead2", "center", 700);
  txt(c, "6 Harbors · 5 Captains · 48 Crew Cards · 12 Charms · 9 Storms · 20 Feats", 640, 172, 18, "#8fd8ff", "center", 800);
  // campaign map
  panel(c, 90, 192, 1100, 196);
  txt(c, "CAPTAIN WREN'S ROUTE — clear each harbor before the flood tide", 640, 218, 19, "#ffc45c", "center", 900);
  c.strokeStyle = "rgba(255,196,92,.7)"; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath();
  HARBORS.forEach((h, i) => { const x = 190 + i * 180, y = 282 + (i % 2 ? -18 : 18); i ? c.lineTo(x, y) : c.moveTo(x, y); });
  c.stroke(); c.setLineDash([]);
  HARBORS.forEach((h, i) => {
    const x = 190 + i * 180, y = 282 + (i % 2 ? -18 : 18), open = i <= g.unlocked;
    c.fillStyle = open ? "#ffb43c" : "#44506b"; c.beginPath(); c.arc(x, y, 28, 0, 7); c.fill();
    c.strokeStyle = "#fff3d6"; c.lineWidth = 3; c.stroke();
    txt(c, open ? String(i + 1) : "🔒", x, y + 1, 24, "#173a5e", "center", 900);
    txt(c, h.name.split("· ")[1], x, 338, 15, "#f4ead2", "center", 800);
    txt(c, suitOf(h.trump).icon + " trump · " + h.target + " coins", x, 362, 13, "#bfe3ff", "center", 700);
    if (open) hits.push({ x: x - 44, y: y - 40, w: 88, h: 104, act: "start", data: i });
  });
  // captains row
  CAPTAINS.forEach((cap, i) => {
    const x = 110 + i * 216;
    panel(c, x, 400, 200, 124, "rgba(13,27,48,.85)");
    captainFace(c, cap, x + 42, 444, 30);
    wrap(c, cap.name, x + 128, 432, 128, 16, "#ffc45c", 19, "center");
    wrap(c, cap.blurb, x + 100, 492, 184, 13, "#cfd8e6", 16, "center");
  });
  button(c, hits, 430, 544, 420, 68, "▶  SET SAIL — HARBOR " + (g.unlocked + 1), "click a harbor above to start there instead", "#b8860b", "start", g.unlocked);
  button(c, hits, 880, 544, 220, 68, "? HOW TO PLAY", null, "#2e5f8a", "rules");
  txt(c, "★ Feats earned: " + g.feats.size + " / 20 · Follow suit if you can · Trump beats the led suit · Highest card of the led suit wins otherwise", 640, 646, 16, "#e8eef7", "center", 700);
  txt(c, "Keyboard 1–8 plays a card · B banks · R releases · Progress saves in your browser", 640, 676, 15, "#bfe3ff", "center", 600);
}

function drawVictory(c, g, t, hits) {
  panel(c, 140, 70, 1000, 580, "rgba(10,34,40,.94)");
  txt(c, "★ HARBOR CLEARED! ★", 640, 128, 54, "#ffd76a", "center", 900);
  txt(c, g.harbor.name + " — Captain Wren outran the flood tide.", 640, 172, 21, "#f4ead2", "center", 700);
  txt(c, "● " + g.coins + " coins banked   ♥ " + Math.max(0, g.life) + " life left   ≋ flood " + g.flood + "/" + g.floodMax +
    "   tricks " + g.tricksWon + "–" + g.tricksLost + "   ★ feats " + g.feats.size + "/20", 640, 210, 20, "#bfe3ff", "center", 800);
  if (g.harborIdx >= 5) {
    txt(c, "THE DROWNED VAULT IS YOURS, CAPTAIN WREN!", 640, 300, 34, "#ffc45c", "center", 900);
    wrap(c, "Six harbors, five captains, one very smug crew. The tide salutes you — this time.", 640, 352, 760, 20, "#f4ead2", 26, "center");
    button(c, hits, 470, 440, 340, 66, "⌂ BACK TO TITLE", null, "#b8860b", "title");
    return;
  }
  txt(c, "DRAFT A CHARM — pick 1 of 3 for the next harbor", 640, 258, 24, "#ffc45c", "center", 900);
  (g.draft || []).forEach((ch, i) => {
    const x = 230 + i * 290;
    panel(c, x, 292, 260, 220, "rgba(23,58,94,.95)");
    txt(c, ch.icon, x + 130, 348, 56, "#ffd76a", "center", 900);
    wrap(c, ch.name, x + 130, 402, 232, 24, "#fff", 28, "center");
    wrap(c, ch.text, x + 130, 452, 224, 17, "#bfe3ff", 22, "center");
    hits.push({ x, y: 292, w: 260, h: 220, act: "charm", data: i });
  });
  txt(c, "Next: " + HARBORS[g.harborIdx + 1].name + " · trump " + suitOf(HARBORS[g.harborIdx + 1].trump).name +
    " · target " + HARBORS[g.harborIdx + 1].target + " coins", 640, 552, 19, "#f4ead2", "center", 800);
  button(c, hits, 490, 578, 300, 48, "SAIL ON, NO CHARM →", null, "#44506b", "charm", -1);
}

function drawDefeat(c, g, t, hits) {
  panel(c, 140, 56, 1000, 608, "rgba(24,16,44,.92)");
  txt(c, "≋ THE TIDE TAKES " + g.harbor.name.split("· ")[1].toUpperCase() + " ≋", 640, 112, 42, "#8fd8ff", "center", 900);
  wrap(c, g.defeatReason || "The flood wins this round.", 640, 158, 860, 21, "#f4ead2", 26, "center");
  txt(c, "● " + g.coins + " / " + g.target + " coins   ≋ flood " + g.flood + "/" + g.floodMax +
    "   ♥ life " + Math.max(0, g.life) + "   tricks " + g.tricksWon + "–" + g.tricksLost +
    "   banked " + g.stats.banked + " · released " + g.stats.released, 640, 206, 20, "#bfe3ff", "center", 800);
  txt(c, "★ FEATS " + g.feats.size + " / 20", 640, 248, 22, "#ffc45c", "center", 900);
  FEATS.forEach((f, i) => {
    const x = 210 + (i % 2) * 450, y = 286 + Math.floor(i / 2) * 30;
    txt(c, (g.feats.has(i) ? "★ " : "☆ ") + f, x, y, 16, g.feats.has(i) ? "#ffe9b0" : "rgba(207,216,230,.55)", "left", 700);
  });
  button(c, hits, 330, 596, 280, 54, "↻ RETRY HARBOR", null, "#b8860b", "retry");
  button(c, hits, 670, 596, 280, 54, "⌂ TITLE", null, "#44506b", "title");
}

function drawRules(c, hits) {
  c.fillStyle = "rgba(4,10,22,.72)"; c.fillRect(0, 0, W, H);
  panel(c, 290, 90, 700, 540, "rgba(13,27,48,.98)");
  txt(c, "? HOW TIDEBANK PLAYS", 640, 140, 36, "#ffc45c", "center", 900);
  const lines = [
    "1 · You and the captain each hold 8 crew cards (48-card deck: Lantern ◆, Rope ◎, Shell ◉, Storm ϟ, ranks 1–12).",
    "2 · Follow the led suit if you can. Highest card of the led suit wins — unless a ★ TRUMP card is played; trump beats everything.",
    "3 · Win a trick, then choose: ⚓ BANK for coins (but the flood rises and the captain takes damage) or ≋ RELEASE to drain flood and heal.",
    "4 · Clear the harbor by reaching the coin target or dropping the captain to 0 life. Flood full or your life at 0 = the tide wins.",
    "5 · Between harbors draft 1 of 3 charms (12 total). Each new round a Storm event bends one rule — read the purple banner!",
    "6 · Five captains play five ways: aggressive, hoarder, bluffer, defensive, storm-caller. Keys 1–8 play, B banks, R releases.",
  ];
  let y = 196;
  for (const line of lines) y = wrap(c, line, 640, y, 620, 18, "#f4ead2", 24, "center") + 44;
  button(c, hits, 520, 556, 240, 52, "✕ CLOSE", null, "#b8860b", "closeRules");
}

export function draw(c, g, t) {
  const hits = [];
  const floodFrac = g.screen === "defeat" ? 0.92 : g.screen === "duel" || g.screen === "victory" ? (g.flood / g.floodMax) * 0.55 : 0.12;
  harbour(c, t, floodFrac);
  if (g.screen === "title") drawTitle(c, g, t, hits);
  else if (g.screen === "duel") drawDuel(c, g, t, hits);
  else if (g.screen === "victory") drawVictory(c, g, t, hits);
  else if (g.screen === "defeat") drawDefeat(c, g, t, hits);
  if (g.showRules) drawRules(c, hits);
  return hits;
}
