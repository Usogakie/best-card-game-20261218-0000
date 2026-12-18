// TIDEBANK card catalogue: four harbour suits, twelve ranks each, named crew on every card.
export const SUITS = [
  { id: "lantern", name: "Lantern", icon: "◆", color: "#ffb43c", dark: "#7a4a08", crew: ["Pip Wick","Mara Glow","Old Fenwick","Sella Spark","Tomas Ember","Ivy Lamplight","Rook Candle","Nessa Flare","Bram Beacon","Odette Halo","Caspar Ray","The First Light"] },
  { id: "rope", name: "Rope", icon: "◎", color: "#39d0a5", dark: "#0d5c48", crew: ["Nils Knot","Petra Splice","Hob Tallow","June Rigging","Marco Hitch","Ada Pulley","Silas Loop","Freya Tackle","Odo Braid","Lena Hoist","Viktor Strand","The Knotmother"] },
  { id: "shell", name: "Shell", icon: "◉", color: "#ff7d9c", dark: "#7c2440", crew: ["Cora Pearl","Benno Tidepool","Mira Conch","Alba Scallop","Rhea Coral","Dario Mussel","Ines Abalone","Kip Barnacle","Sana Nautilus","Elio Oyster","Vera Spiral","The Shell Queen"] },
  { id: "storm", name: "Storm", icon: "ϟ", color: "#8f7bff", dark: "#372a7d", crew: ["Gale Pup","Runa Squall","Ezra Downpour","Hilda Thunder","Cato Cyclone","Wren's Rival","Moss Hailstone","Iris Lightning","Dain Maelstrom","Sable Tempest","Orin Hurricane","The Flood Herald"] },
];
export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (let rank = 1; rank <= 12; rank++)
    deck.push({ suit: suit.id, rank, name: suit.crew[rank - 1], id: suit.id + "-" + rank });
  return deck;
}
export const suitOf = (id) => SUITS.find((s) => s.id === id);

export const CAPTAINS = [
  { name: "Captain Brine", style: "aggressive", hat: "#c23b3b", skin: "#e8b08a", line: "“I take every trick. Every. Single. One.”", blurb: "AGGRESSIVE — always plays to win the trick" },
  { name: "Captain Hoard", style: "hoarder", hat: "#2e7d5b", skin: "#c98a5e", line: "“Why spend a queen on a puddle?”", blurb: "HOARDER — dumps low cards, saves monsters" },
  { name: "Captain Mirage", style: "bluffer", hat: "#7b4fd0", skin: "#f0c8a0", line: "“Was that my best card? Or my worst?”", blurb: "BLUFFER — leads trump, plays unpredictably" },
  { name: "Captain Bulwark", style: "defensive", hat: "#3b6ea5", skin: "#a8744c", line: "“The tide breaks on me, child.”", blurb: "DEFENSIVE — wins cheaply, never overpays" },
  { name: "Captain Vey Stormcaller", style: "storm", hat: "#232946", skin: "#e8b08a", line: "“I do not fear the flood. I ring its bell.”", blurb: "STORM-CALLER — hunts Storm suit and trump" },
];
export const HARBORS = [
  { name: "1 · Lantern Quay", captain: 0, trump: "lantern", target: 60, floodMax: 14, foeLife: 26 },
  { name: "2 · Ropeyard Reach", captain: 1, trump: "rope", target: 75, floodMax: 14, foeLife: 30 },
  { name: "3 · Shellmarket Steps", captain: 2, trump: "shell", target: 90, floodMax: 13, foeLife: 34 },
  { name: "4 · Bulwark Basin", captain: 3, trump: "rope", target: 105, floodMax: 13, foeLife: 38 },
  { name: "5 · Stormcaller Spit", captain: 4, trump: "storm", target: 120, floodMax: 12, foeLife: 42 },
  { name: "6 · The Drowned Vault", captain: 4, trump: "storm", target: 145, floodMax: 12, foeLife: 50 },
];
export const CHARMS = [
  { id: "gilded", name: "Gilded Hook", icon: "⚓", text: "BANK pays +4 extra coins." },
  { id: "sandbag", name: "Sandbag Heart", icon: "♥", text: "BANK raises flood by 1 less." },
  { id: "sluice", name: "Open Sluice", icon: "≋", text: "RELEASE drains 2 extra flood." },
  { id: "lanternOil", name: "Lantern Oil", icon: "◆", text: "Lantern cards count +2 rank for you." },
  { id: "stormRod", name: "Storm Rod", icon: "ϟ", text: "Storm cards count +2 rank for you." },
  { id: "spyglass", name: "Brass Spyglass", icon: "◎", text: "You can see the captain's hand." },
  { id: "secondWind", name: "Second Wind", icon: "✦", text: "RELEASE also heals +2 more life." },
  { id: "tideBell", name: "Tide Bell", icon: "♪", text: "Start each harbor with flood −3." },
  { id: "ironHull", name: "Iron Hull", icon: "▣", text: "+8 max life, heal 8 now." },
  { id: "pearlPurse", name: "Pearl Purse", icon: "◉", text: "RELEASE also pays +5 coins." },
  { id: "captainsLuck", name: "Captain's Luck", icon: "★", text: "Your trump cards count +1 rank." },
  { id: "drainCharm", name: "Drain Charm", icon: "▼", text: "Losing a trick no longer raises flood." },
];
export const STORMS = [
  { id: "double", name: "GOLDEN GALE", text: "BANK pays double coins this round!" },
  { id: "calm", name: "GLASS CALM", text: "RELEASE drains double flood this round." },
  { id: "surge", name: "TRUMP SURGE", text: "Trump cards count +3 rank this round." },
  { id: "lowtide", name: "LOW TIDE", text: "Flood drops by 3 right now." },
  { id: "undertow", name: "UNDERTOW", text: "Lowest card wins each trick this round!" },
  { id: "squall", name: "COIN SQUALL", text: "Every trick won pays +6 coins at once." },
  { id: "headwind", name: "HEADWIND", text: "BANK raises no extra flood this round." },
  { id: "bloodmoon", name: "BLOOD MOON", text: "Trick damage to life is doubled." },
  { id: "stillwater", name: "STILLWATER", text: "RELEASE heals double life this round." },
];
export const FEATS = [
  "First Trick Banked","Greedy: Bank 5 Tricks","Flood Walker: Win at Flood 10+","Calm Hands: Release 5 Times",
  "Trump Master: Win With Trump","Suit Scholar: Follow Suit 10 Times","Harbor 1 Cleared","Harbor 3 Cleared",
  "The Drowned Vault Cleared","Coin Baron: 100 Coins in a Harbor","Perfect Round: Win 8 Tricks Straight",
  "Storm Rider: Survive 5 Storms","Charm Collector: Hold 3 Charms","Comeback: Win Below 6 Life",
  "Giant Slayer: Beat Captain Vey","Low Card Legend: Win With a 1","High Roller: Bank a 20+ Trick",
  "Dry Boots: Win With Flood 0","Full Crew: See All 4 Suits in Hand","Tidebanker: Bank the Winning Trick",
];
