import { useState, useMemo, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════
// DATA — CielDeVignis Build Creator
// ═══════════════════════════════════════════════════════════

const STATS = [
  { key: "life_force", name: "Life Force", icon: "❤️", per_level: 2.5, color: "#ff6b6b", desc: "Health points" },
  { key: "strength", name: "Strength", icon: "⚔️", per_level: 0.5, color: "#ff9f43", desc: "Physical damage bonus" },
  { key: "defense", name: "Defense", icon: "🛡️", per_level: 0.5, color: "#54a0ff", desc: "Damage reduction" },
  { key: "haste", name: "Haste", icon: "💨", per_level: 0.75, color: "#a29bfe", desc: "Movement speed" },
  { key: "precision", name: "Precision", icon: "🎯", per_level: 0.8, color: "#f368e0", desc: "Critical strike chance" },
  { key: "ferocity", name: "Ferocity", icon: "🔥", per_level: 1.2, color: "#ff6348", desc: "Critical strike damage" },
  { key: "stamina", name: "Stamina", icon: "🏃", per_level: 0.2, color: "#2ed573", desc: "Stamina pool" },
  { key: "sorcery", name: "Sorcery", icon: "✨", per_level: 0.75, color: "#a55eea", desc: "Magic damage (staves)" },
  { key: "flow", name: "Flow", icon: "💎", per_level: 0.5, color: "#45aaf2", desc: "Mana pool" },
  { key: "discipline", name: "Discipline", icon: "📖", per_level: 0.75, color: "#fed330", desc: "XP gain bonus %" },
];

const RACES = [
  {
    id: "human", name: "Human", desc: "Versatile and ambitious, humans are known for their adaptability and determination.",
    attrs: { life_force: 98, strength: 0.85, defense: 0.85, haste: 1.0, precision: 7.0, ferocity: 35.0, stamina: 7.0, flow: 14.0, sorcery: 0, discipline: 0 },
    innate: { life_force: 1.30 },
    passives: [
      { name: "XP Bonus", desc: "+50% XP gain", icon: "📖", color: "#fed330" },
      { name: "Health Regen", desc: "Heal 3% of max HP every 5 seconds", icon: "💚", color: "#2ed573" },
      { name: "Adrenaline", desc: "Restore 56% of max stamina when below 20%. 45s cooldown", icon: "⚡", color: "#f39c12" },
    ],
    color: "#f0c040", emoji: "👤",
    tree: [
      { id: "human", name: "Human", stage: "base", children: ["human_explorer", "human_raider"] },
      { id: "human_explorer", name: "Explorer", stage: "tier_1", prestige: 2, children: ["human_voyager"] },
      { id: "human_raider", name: "Raider", stage: "tier_1", prestige: 2, children: ["human_conqueror"] },
      { id: "human_voyager", name: "Voyager", stage: "tier_2", prestige: 5, children: ["human_emperor"] },
      { id: "human_conqueror", name: "Conqueror", stage: "tier_2", prestige: 5, children: ["human_emperor"] },
      { id: "human_emperor", name: "Emperor", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "darkin", name: "Darkin", desc: "Twisted Ascended bound to cursed weapons, Darkin thrive on carnage and devastating critical strikes.",
    attrs: { life_force: 65, strength: 1.11, defense: 0.68, haste: 1.05, precision: 3.5, ferocity: 52.5, stamina: 8.8, flow: 7.0, sorcery: 0.85, discipline: 0 },
    innate: { life_force: 1.05 },
    passives: [
      { name: "Healing Bonus", desc: "+50% healing dealt and received", icon: "💚", color: "#2ed573" },
      { name: "Ravenous Strike", desc: "3.5 flat heal per hit + 5.3% Strength + 5.3% Sorcery scaling", icon: "🩸", color: "#e74c3c" },
    ],
    color: "#cc3333", emoji: "😈",
    tree: [
      { id: "darkin", name: "Darkin", stage: "base", children: ["darkin_blade", "darkin_bloodweaver"] },
      { id: "darkin_blade", name: "Blade", stage: "tier_1", prestige: 2, children: ["darkin_warlord"] },
      { id: "darkin_bloodweaver", name: "Bloodweaver", stage: "tier_1", prestige: 2, children: ["darkin_bloodlord"] },
      { id: "darkin_warlord", name: "Warlord", stage: "tier_2", prestige: 5, children: ["darkin_unbound"] },
      { id: "darkin_bloodlord", name: "Bloodlord", stage: "tier_2", prestige: 5, children: ["darkin_unbound"] },
      { id: "darkin_unbound", name: "Unbound", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "dragonborn", name: "Dragonborn", desc: "Born of draconic blood, Dragonborn possess immense strength, resilience, and overwhelming presence.",
    attrs: { life_force: 114, strength: 1.02, defense: 1.02, haste: 0.925, precision: 3.5, ferocity: 42.0, stamina: 10.5, flow: 10.5, sorcery: 0.93, discipline: 0 },
    innate: { life_force: 0.98 },
    passives: [
      { name: "Swiftness", desc: "+5.3% move speed per kill, stacks 8x (max +42.4%)", icon: "💨", color: "#a29bfe" },
      { name: "Second Wind", desc: "Heal 32.5% max HP when below 20%. 60s cooldown", icon: "💚", color: "#2ed573" },
    ],
    color: "#e67e22", emoji: "🐉",
    tree: [
      { id: "dragonborn", name: "Dragonborn", stage: "base", children: ["dragonborn_guardian", "dragonborn_marauder"] },
      { id: "dragonborn_guardian", name: "Guardian", stage: "tier_1", prestige: 2, children: ["dragonborn_sentinel"] },
      { id: "dragonborn_marauder", name: "Marauder", stage: "tier_1", prestige: 2, children: ["dragonborn_tyrant"] },
      { id: "dragonborn_sentinel", name: "Sentinel", stage: "tier_2", prestige: 5, children: ["dragonborn_alpha"] },
      { id: "dragonborn_tyrant", name: "Tyrant", stage: "tier_2", prestige: 5, children: ["dragonborn_alpha"] },
      { id: "dragonborn_alpha", name: "Alpha Dragon", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "ascended", name: "Ascended", desc: "Empowered by ancient sun rituals, Ascended are godlike warriors with immense physical might.",
    attrs: { life_force: 98, strength: 1.02, defense: 0.94, haste: 0.9, precision: 14.0, ferocity: 7.0, stamina: 10.5, flow: 14.0, sorcery: 0.89, discipline: 0 },
    innate: { life_force: 0.81 },
    passives: [
      { name: "Special Charge", desc: "+70% faster special charge", icon: "⚡", color: "#f39c12" },
      { name: "Final Incantation", desc: "+140% execute damage below 15% HP. +18 flat bonus. 45s CD", icon: "💀", color: "#e74c3c" },
    ],
    color: "#f1c40f", emoji: "☀️",
    tree: [
      { id: "ascended", name: "Ascended", stage: "base", children: ["ascended_hero", "ascended_magus"] },
      { id: "ascended_hero", name: "Hero", stage: "tier_1", prestige: 2, children: ["ascended_titan"] },
      { id: "ascended_magus", name: "Magus", stage: "tier_1", prestige: 2, children: ["ascended_archon"] },
      { id: "ascended_titan", name: "Titan", stage: "tier_2", prestige: 5, children: ["ascended_divinity"] },
      { id: "ascended_archon", name: "Archon", stage: "tier_2", prestige: 5, children: ["ascended_divinity"] },
      { id: "ascended_divinity", name: "Divinity", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "celestial", name: "Celestial", desc: "Ancient cosmic entities born of starlight, wielding immense magical power and resilience.",
    attrs: { life_force: 59, strength: 0.77, defense: 0.94, haste: 0.875, precision: 3.5, ferocity: 28.0, stamina: 5.6, flow: 24.5, sorcery: 1.06, discipline: 0 },
    innate: { life_force: 0.65 },
    passives: [
      { name: "Mana Regen", desc: "Restore 1.8% of max mana every 5 seconds", icon: "💎", color: "#45aaf2" },
      { name: "Special Charge", desc: "+70% faster special charge", icon: "⚡", color: "#f39c12" },
    ],
    color: "#9b59b6", emoji: "🌟",
    tree: [
      { id: "celestial", name: "Celestial", stage: "base", children: ["celestial_adept", "celestial_arcanum"] },
      { id: "celestial_adept", name: "Adept", stage: "tier_1", prestige: 2, children: ["celestial_catalyst"] },
      { id: "celestial_arcanum", name: "Arcanum", stage: "tier_1", prestige: 2, children: ["celestial_overlord"] },
      { id: "celestial_catalyst", name: "Catalyst", stage: "tier_2", prestige: 5, children: ["celestial_supreme"] },
      { id: "celestial_overlord", name: "Overlord", stage: "tier_2", prestige: 5, children: ["celestial_supreme"] },
      { id: "celestial_supreme", name: "Supreme", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "golem", name: "Golem", desc: "Artificial beings of immense durability. Slow but nearly indestructible.",
    attrs: { life_force: 195, strength: 0.60, defense: 1.11, haste: 0.6, precision: 0.0, ferocity: 0.0, stamina: 14.0, flow: 3.5, sorcery: 0.68, discipline: 0 },
    innate: { life_force: 1.30 },
    passives: [
      { name: "Retaliation", desc: "Reflect 18% of damage taken over 5s window. 25s CD", icon: "🔄", color: "#e17055" },
      { name: "Second Wind", desc: "Heal 32.5% max HP when below 20%. 60s CD", icon: "💚", color: "#2ed573" },
    ],
    color: "#7f8c8d", emoji: "🗿",
    tree: [
      { id: "golem", name: "Golem", stage: "base", children: ["golem_sentinel", "golem_crusher"] },
      { id: "golem_sentinel", name: "Sentinel", stage: "tier_1", prestige: 2, children: ["golem_colossus"] },
      { id: "golem_crusher", name: "Crusher", stage: "tier_1", prestige: 2, children: ["golem_ravager"] },
      { id: "golem_colossus", name: "Colossus", stage: "tier_2", prestige: 5, children: ["golem_prime"] },
      { id: "golem_ravager", name: "Ravager", stage: "tier_2", prestige: 5, children: ["golem_prime"] },
      { id: "golem_prime", name: "Prime", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "iceborn", name: "Iceborn", desc: "Empowered by eternal frost, durable, relentless, and resistant to harm.",
    attrs: { life_force: 94, strength: 1.06, defense: 0.94, haste: 0.9, precision: 10.5, ferocity: 21.0, stamina: 14.0, flow: 7.0, sorcery: 0.85, discipline: 0 },
    innate: { life_force: 1.14 },
    passives: [
      { name: "Health Regen", desc: "Heal 2.1% of max HP every 5 seconds", icon: "💚", color: "#2ed573" },
      { name: "Berzerker", desc: "Up to +14% damage when hurt (max at 35% HP)", icon: "🔥", color: "#e74c3c" },
    ],
    color: "#74b9ff", emoji: "❄️",
    tree: [
      { id: "iceborn", name: "Iceborn", stage: "base", children: ["iceborn_guardian", "iceborn_berzerker"] },
      { id: "iceborn_guardian", name: "Guardian", stage: "tier_1", prestige: 2, children: ["iceborn_titan"] },
      { id: "iceborn_berzerker", name: "Berzerker", stage: "tier_1", prestige: 2, children: ["iceborn_ragnarok"] },
      { id: "iceborn_titan", name: "Titan", stage: "tier_2", prestige: 5, children: ["iceborn_frostlord"] },
      { id: "iceborn_ragnarok", name: "Ragnarok", stage: "tier_2", prestige: 5, children: ["iceborn_frostlord"] },
      { id: "iceborn_frostlord", name: "Frostlord", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "vastaya", name: "Vastaya", desc: "Mysterious and agile animalistic humanoids connected to nature.",
    attrs: { life_force: 81, strength: 0.98, defense: 0.83, haste: 1.1, precision: 10.5, ferocity: 28.0, stamina: 7.0, flow: 21.0, sorcery: 0.98, discipline: 0 },
    innate: { life_force: 0.65 },
    passives: [
      { name: "XP Bonus", desc: "+35% XP gain", icon: "📖", color: "#fed330" },
      { name: "Swiftness", desc: "+7% move speed per kill, stacks 8x (max +56%)", icon: "💨", color: "#a29bfe" },
    ],
    color: "#00b894", emoji: "🦊",
    tree: [
      { id: "vastaya", name: "Vastaya", stage: "base", children: ["vastaya_hunter", "vastaya_mystic"] },
      { id: "vastaya_hunter", name: "Hunter", stage: "tier_1", prestige: 2, children: ["vastaya_beastlord"] },
      { id: "vastaya_mystic", name: "Mystic", stage: "tier_1", prestige: 2, children: ["vastaya_spiritbinder"] },
      { id: "vastaya_beastlord", name: "Beastlord", stage: "tier_2", prestige: 5, children: ["vastaya_apex"] },
      { id: "vastaya_spiritbinder", name: "Spiritbinder", stage: "tier_2", prestige: 5, children: ["vastaya_apex"] },
      { id: "vastaya_apex", name: "Apex", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "voidborn", name: "Voidborn", desc: "Twisted by the Void, adapting rapidly through chaos and corruption.",
    attrs: { life_force: 98, strength: 0.98, defense: 0.85, haste: 0.9, precision: 7.0, ferocity: 35.0, stamina: 8.4, flow: 28.0, sorcery: 0.98, discipline: 0 },
    innate: { life_force: 1.14 },
    passives: [
      { name: "Mana Regen", desc: "Restore 1.4% of max mana every 5s", icon: "💎", color: "#45aaf2" },
      { name: "Special Charge", desc: "+35% faster special charge", icon: "⚡", color: "#f39c12" },
      { name: "Retaliation", desc: "Reflect 18% of damage taken over 4s. 25s CD", icon: "🔄", color: "#e17055" },
    ],
    color: "#6c5ce7", emoji: "🌀",
    tree: [
      { id: "voidborn", name: "Voidborn", stage: "base", children: ["voidborn_protector", "voidborn_prowler"] },
      { id: "voidborn_protector", name: "Protector", stage: "tier_1", prestige: 2, children: ["voidborn_juggernaut"] },
      { id: "voidborn_prowler", name: "Prowler", stage: "tier_1", prestige: 2, children: ["voidborn_reaver"] },
      { id: "voidborn_juggernaut", name: "Juggernaut", stage: "tier_2", prestige: 5, children: ["voidborn_oblivion"] },
      { id: "voidborn_reaver", name: "Reaver", stage: "tier_2", prestige: 5, children: ["voidborn_oblivion"] },
      { id: "voidborn_oblivion", name: "Oblivion", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "watcher", name: "Watcher", desc: "Eldritch entities from beyond reality, wielding incomprehensible power.",
    attrs: { life_force: 78, strength: 0.68, defense: 0.77, haste: 0.875, precision: 10.5, ferocity: 21.0, stamina: 4.2, flow: 35.0, sorcery: 1.02, discipline: 0 },
    innate: { life_force: 0.49 },
    passives: [
      { name: "Mana Regen", desc: "Restore 2.1% of max mana every 5s", icon: "💎", color: "#45aaf2" },
      { name: "XP Bonus", desc: "+28% XP gain", icon: "📖", color: "#fed330" },
    ],
    color: "#00cec9", emoji: "👁️",
    tree: [
      { id: "watcher", name: "Watcher", stage: "base", children: ["watcher_seer", "watcher_mystic"] },
      { id: "watcher_seer", name: "Seer", stage: "tier_1", prestige: 2, children: ["watcher_oracle"] },
      { id: "watcher_mystic", name: "Mystic", stage: "tier_1", prestige: 2, children: ["watcher_eldritch"] },
      { id: "watcher_oracle", name: "Oracle", stage: "tier_2", prestige: 5, children: ["watcher_arbiter"] },
      { id: "watcher_eldritch", name: "Eldritch", stage: "tier_2", prestige: 5, children: ["watcher_arbiter"] },
      { id: "watcher_arbiter", name: "Arbiter", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "wraith", name: "Wraith", desc: "Cursed spirits excelling at swift, lethal strikes and evasion.",
    attrs: { life_force: 49, strength: 1.02, defense: 0.72, haste: 1.1, precision: 7.0, ferocity: 52.5, stamina: 7.0, flow: 14.0, sorcery: 1.02, discipline: 0 },
    innate: { life_force: 0.49 },
    passives: [
      { name: "Swiftness", desc: "+8.8% move speed per kill, stacks 8x (max +70%)", icon: "💨", color: "#a29bfe" },
    ],
    color: "#636e72", emoji: "👻",
    tree: [
      { id: "wraith", name: "Wraith", stage: "base", children: ["wraith_whisper", "wraith_fang"] },
      { id: "wraith_whisper", name: "Whisper", stage: "tier_1", prestige: 2, children: ["wraith_spectral"] },
      { id: "wraith_fang", name: "Fang", stage: "tier_1", prestige: 2, children: ["wraith_reaver"] },
      { id: "wraith_spectral", name: "Spectral", stage: "tier_2", prestige: 5, children: ["wraith_phantom_king"] },
      { id: "wraith_reaver", name: "Reaver", stage: "tier_2", prestige: 5, children: ["wraith_phantom_king"] },
      { id: "wraith_phantom_king", name: "Phantom King", stage: "final", prestige: 10, children: [] },
    ]
  },
  {
    id: "yordle", name: "Yordle", desc: "Whimsical yet dangerous, relying on agility, trickery, and explosive damage.",
    attrs: { life_force: 52, strength: 0.81, defense: 0.77, haste: 1.075, precision: 17.5, ferocity: 7.0, stamina: 12.3, flow: 31.5, sorcery: 0.94, discipline: 0 },
    innate: { life_force: 0.78 },
    passives: [
      { name: "Swiftness", desc: "+18% move speed per kill, stacks 5x (max +90%)", icon: "💨", color: "#a29bfe" },
      { name: "Special Charge", desc: "+140% faster special charge", icon: "⚡", color: "#f39c12" },
    ],
    color: "#fdcb6e", emoji: "🧙",
    tree: [
      { id: "yordle", name: "Yordle", stage: "base", children: ["yordle_sprout", "yordle_trickster"] },
      { id: "yordle_sprout", name: "Sprout", stage: "tier_1", prestige: 2, children: ["yordle_enchanter"] },
      { id: "yordle_trickster", name: "Trickster", stage: "tier_1", prestige: 2, children: ["yordle_menace"] },
      { id: "yordle_enchanter", name: "Enchanter", stage: "tier_2", prestige: 5, children: ["yordle_master"] },
      { id: "yordle_menace", name: "Menace", stage: "tier_2", prestige: 5, children: ["yordle_master"] },
      { id: "yordle_master", name: "Master", stage: "final", prestige: 10, children: [] },
    ]
  },
];

const CLASSES = [
  { id: "mage", name: "Mage", roles: ["Mage"], dmg: "Magic", range: "range", desc: "Channels pure arcane force through staves.", color: "#a55eea", emoji: "🔮", weapons: ["Staff", "Dagger"], defCap: 40,
    innate: { flow: 1.05, sorcery: 0.84 },
    passives: [
      { name: "Mana Regen", desc: "Restore 2.8% of max mana every 5s", icon: "💎", color: "#45aaf2" },
      { name: "Arcane Wisdom", desc: "+20% bonus magic damage. 5s cooldown", icon: "✨", color: "#a55eea" },
      { name: "Health Regen", desc: "Heal 1.4% of max HP every 5s", icon: "💚", color: "#2ed573" },
    ] },
  { id: "arcanist", name: "Arcanist", roles: ["Mage"], dmg: "Magic", range: "range", desc: "Amplifies spell power through disciplined mana control.", color: "#8854d0", emoji: "📘", weapons: ["Staff", "Dagger"], defCap: 40,
    innate: { flow: 0.28, sorcery: 0.98 },
    passives: [
      { name: "Mana Regen", desc: "Restore 2.1% of max mana every 5s", icon: "💎", color: "#45aaf2" },
      { name: "Final Incantation", desc: "+100% execute damage below 15% HP. +50 flat bonus. 45s CD, -5s per kill", icon: "💀", color: "#e74c3c" },
    ] },
  { id: "assassin", name: "Assassin", roles: ["Assassin", "Diver"], dmg: "Physical", range: "melee", desc: "Thrives on opening strikes and brutal finishers.", color: "#2d3436", emoji: "🗡️", weapons: ["Dagger", "Sword", "Bow"], defCap: 45,
    innate: { haste: 0.28, ferocity: 0.84 },
    passives: [
      { name: "Focused Strike", desc: "20 flat true dmg + 10% hit dmg as true dmg. +50% haste. 20s CD, resets on kill", icon: "🎯", color: "#e74c3c" },
    ] },
  { id: "battlemage", name: "BattleMage", roles: ["BattleMage"], dmg: "Magic", range: "melee/range", desc: "Draws devastating power from the brink of death.", color: "#e17055", emoji: "⚡", weapons: ["Staff", "Sword", "Mace"], defCap: 65,
    innate: { sorcery: 0.945, life_force: 1.575 },
    passives: [
      { name: "Health Regen", desc: "Heal 2.1% of max HP every 5s", icon: "💚", color: "#2ed573" },
      { name: "Berzerker", desc: "Up to +24.5% damage when hurt (max at 40% HP)", icon: "🔥", color: "#e74c3c" },
      { name: "Arcane Dominance", desc: "Gain Sorcery = 4% of total health. Slow targets -20% haste for 2s on hit", icon: "✨", color: "#a55eea" },
    ] },
  { id: "brawler", name: "Brawler", roles: ["Skirmisher", "Juggernaut"], dmg: "Physical", range: "melee", desc: "Fierce fist-fighter using raw power and aggression.", color: "#d63031", emoji: "👊", weapons: ["Gauntlet", "Mace"], defCap: 65,
    innate: { life_force: 1.75, strength: 0.84 },
    passives: [
      { name: "Retaliation", desc: "Reflect 40% of damage taken over 5s. 20s CD", icon: "🔄", color: "#e17055" },
      { name: "Berzerker", desc: "Up to +30% damage when hurt (max at 40% HP)", icon: "🔥", color: "#e74c3c" },
    ] },
  { id: "duelist", name: "Duelist", roles: ["Skirmisher"], dmg: "Physical", range: "melee", desc: "Mobile duelist dancing between sword and spear.", color: "#fdcb6e", emoji: "⚔️", weapons: ["Sword", "Spear", "Dagger"], defCap: 65,
    innate: { haste: 0.28, strength: 0.91, life_force: 1.05 },
    passives: [
      { name: "Blade Dance", desc: "+10% attack speed per hit, stacks 5x. +5% damage per stack", icon: "💃", color: "#fdcb6e" },
    ] },
  { id: "healer", name: "Healer", roles: ["Support"], dmg: "Magic", range: "range", desc: "Empowers magic through foresight and blessing.", color: "#55efc4", emoji: "💚", weapons: ["Staff"], defCap: 50,
    innate: { flow: 1.75, stamina: 0.7 },
    passives: [
      { name: "Healing Touch", desc: "50% chance to heal allies on hit. Scales with Stamina. 10 block radius", icon: "🤲", color: "#55efc4" },
      { name: "Healing Aura", desc: "Passive AoE heal: 25 flat + 10% Mana + 20% Stamina. 5 block radius (scales with Mana)", icon: "🌿", color: "#2ed573" },
    ] },
  { id: "juggernaut", name: "Juggernaut", roles: ["Juggernaut"], dmg: "Physical", range: "melee", desc: "A relentless war engine that swings massive blades.", color: "#b33939", emoji: "🪓", weapons: ["Axe", "Sword", "Mace"], defCap: 80,
    innate: { life_force: 2.1, strength: 1.4 },
    passives: [
      { name: "Primal Dominance", desc: "Gain Strength = 4% of total health. Slow targets -20% haste for 2s on hit", icon: "👑", color: "#ff9f43" },
      { name: "Health Regen", desc: "Heal 2.8% of max HP every 5s", icon: "💚", color: "#2ed573" },
    ] },
  { id: "marksman", name: "Marksman", roles: ["Marksman"], dmg: "Physical", range: "range", desc: "Eagle-eyed sharpshooter controlling fights from afar.", color: "#26de81", emoji: "🏹", weapons: ["Bow", "Crossbow"], defCap: 40,
    innate: { precision: 0.245, ferocity: 0.84 },
    passives: [
      { name: "True Bolts", desc: "6% of target max HP as true damage. 4s internal CD. 1000 dmg cap on mobs", icon: "🎯", color: "#e74c3c" },
      { name: "Swiftness", desc: "+5.2% move speed per kill, stacks 8x", icon: "💨", color: "#a29bfe" },
      { name: "Special Charge", desc: "+17.5% faster special charge", icon: "⚡", color: "#f39c12" },
    ] },
  { id: "necromancer", name: "Necromancer", roles: ["Battlemage"], dmg: "Magic", range: "melee/range", desc: "Channels forbidden arcane force and raises the dead.", color: "#2d3436", emoji: "💀", weapons: ["Staff", "Dagger"], defCap: 65,
    innate: { flow: 1.05, sorcery: 0.84 },
    passives: [
      { name: "Army of the Dead", desc: "Summon skeletons on hit. 20s lifetime. Scales with Mana (+1 summon per 200 mana)", icon: "💀", color: "#636e72" },
      { name: "Health Regen", desc: "Heal 1.4% of max HP every 5s", icon: "💚", color: "#2ed573" },
    ] },
  { id: "oracle", name: "Oracle", roles: ["Support"], dmg: "Magic", range: "range", desc: "Divine seer excelling in sustained spellcasting and buffing.", color: "#74b9ff", emoji: "🔵", weapons: ["Staff"], defCap: 50,
    innate: { flow: 1.75, stamina: 0.7 },
    passives: [
      { name: "Shielding Aura", desc: "On hit: shield allies for 45 + 20% Stamina. 10s duration. 25s CD. 5 block radius", icon: "🛡️", color: "#54a0ff" },
      { name: "Buffing Aura", desc: "Buff allies' damage by up to 100% (scales with Stamina). 4s duration. 5 block radius", icon: "⬆️", color: "#f39c12" },
    ] },
  { id: "slayer", name: "Slayer", roles: ["Skirmisher"], dmg: "Physical", range: "melee", desc: "Excels at taking down powerful foes.", color: "#e84393", emoji: "💥", weapons: ["Sword", "Axe", "Spear"], defCap: 65,
    innate: { strength: 0.875, life_force: 1.575, defense: 0.105 },
    passives: [
      { name: "True Edge", desc: "+7 flat true damage + 10% of pre-defense hit as bonus true damage", icon: "🗡️", color: "#e74c3c" },
    ] },
  { id: "vanguard", name: "Vanguard", roles: ["Vanguard"], dmg: "Hybrid", range: "melee", desc: "Stalwart line-holder driving forward with crushing blows.", color: "#0984e3", emoji: "🏰", weapons: ["Mace", "Axe", "Sword"], defCap: 80,
    innate: { defense: 0.245, life_force: 1.575 },
    passives: [
      { name: "Second Wind", desc: "Heal 35% max HP when below 35%. 45s CD", icon: "💚", color: "#2ed573" },
      { name: "Retaliation", desc: "Reflect 17.5% of damage taken over 5s. 25s CD", icon: "🔄", color: "#e17055" },
      { name: "Absorb", desc: "Reduce one incoming hit by 35%. 25s CD", icon: "🛡️", color: "#54a0ff" },
    ] },
  { id: "adventurer", name: "Adventurer", roles: ["Skirmisher"], dmg: "Hybrid", range: "melee/range", desc: "Flexible pathfinder blending martial training with survival.", color: "#00b894", emoji: "🧭", weapons: ["Sword", "Bow", "Spear"], defCap: 65,
    innate: { strength: 0.35, stamina: 0.49 },
    passives: [
      { name: "XP Bonus", desc: "+35% XP gain", icon: "📖", color: "#fed330" },
      { name: "Special Charge", desc: "+35% faster special charge", icon: "⚡", color: "#f39c12" },
      { name: "Adrenaline", desc: "Restore 56% max stamina when below 20%. 30s CD", icon: "⚡", color: "#f39c12" },
    ] },
];

const CLASS_TIERS = ["Base", "Elite", "Master", "Legendary", "Exalted"];
const CLASS_TIER_PRESTIGE = [0, 2, 4, 6, 8];
const CLASS_TIER_COLORS = ["#95a5a6", "#3498db", "#e67e22", "#e74c3c", "#9b59b6"];
const CLASS_TIER_INNATE_MULT = [1.0, 1.25, 1.5, 1.75, 2.0]; // estimated scaling

const AUGMENTS = [
  { id: "common", name: "Common", tier: "COMMON", desc: "Small random boosts to your core stats (5-20 Life Force, 1-4 STR/SOR/HAS, etc.)." },
  { id: "absolute_focus", name: "Absolute Focus", tier: "ELITE", desc: "Periodically guarantee a critical strike. Excess crit chance converts to damage." },
  { id: "arcane_instability", name: "Arcane Instability", tier: "ELITE", desc: "Gain Sorcery while high on Mana, penalty when low." },
  { id: "arcane_mastery", name: "Arcane Mastery", tier: "ELITE", desc: "Gain bonus Mana from your Sorcery." },
  { id: "bailout", name: "Bailout", tier: "ELITE", desc: "Cheat death briefly, rapidly decay unless you secure a kill." },
  { id: "blood_echo", name: "Blood Echo", tier: "ELITE", desc: "Convert potential healing into extra damage and sustain via lifesteal." },
  { id: "blood_frenzy", name: "Blood Frenzy", tier: "ELITE", desc: "Provides Life Steal and Haste." },
  { id: "burn", name: "Burn", tier: "ELITE", desc: "Scorch nearby enemies, dealing damage over time that scales." },
  { id: "cripple", name: "Cripple", tier: "ELITE", desc: "On hit: stun for 2s on cooldown + large health boost." },
  { id: "critical_guard", name: "Critical Guard", tier: "ELITE", desc: "Crit chance grants damage reduction (only when defense is low)." },
  { id: "cutdown", name: "Cutdown", tier: "ELITE", desc: "Significantly increased damage to high-health enemies." },
  { id: "death_bomb", name: "Death Bomb", tier: "ELITE", desc: "On death: prime a delayed explosion scaling with vitality." },
  { id: "drain", name: "Drain", tier: "ELITE", desc: "On hit: bonus damage based on target's current health." },
  { id: "endure_pain", name: "Endure Pain", tier: "ELITE", desc: "Incoming damage deferred as Bleed over time." },
  { id: "executioner", name: "Executioner", tier: "ELITE", desc: "Execute low-health targets with a heavy strike on cooldown." },
  { id: "first_strike", name: "First Strike", tier: "ELITE", desc: "Opening hit after cooldown delivers a powerful burst." },
  { id: "fleet_footwork", name: "Fleet Footwork", tier: "ELITE", desc: "Empowered strike heals you and grants burst of speed." },
  { id: "fortress", name: "Fortress", tier: "ELITE", desc: "At brink of death: brief shielded immobile phase, then burst." },
  { id: "four_leaf_clover", name: "Four Leaf Clover", tier: "ELITE", desc: "Adds luck for double-drops and XP gain scaling." },
  { id: "frozen_domain", name: "Frozen Domain", tier: "ELITE", desc: "Freezing aura slows enemies, steals their speed." },
  { id: "glass_cannon", name: "Glass Cannon", tier: "ELITE", desc: "+50% Haste & Damage, -20% max Health." },
  { id: "goliath", name: "Goliath", tier: "ELITE", desc: "Greater vitality and empowered combat stats." },
  { id: "magic_blade", name: "Magic Blade", tier: "ELITE", desc: "Convert Sorcery into weapon damage." },
  { id: "magic_missle", name: "Magic Missile", tier: "ELITE", desc: "Every 2s, hits fire a magic missile for bonus damage." },
  { id: "mana_infusion", name: "Mana Infusion", tier: "ELITE", desc: "Bonus Sorcery equal to a portion of current Mana." },
  { id: "overdrive", name: "Overdrive", tier: "ELITE", desc: "Build Haste and Crit Damage with consecutive hits." },
  { id: "overheal", name: "Overheal", tier: "ELITE", desc: "Excess healing becomes a temporary decaying shield." },
  { id: "phantom_hits", name: "Phantom Hits", tier: "ELITE", desc: "Attacks fire phantom strikes scaling with STR and SOR." },
  { id: "predator", name: "Predator", tier: "ELITE", desc: "Kills grant stacking Haste and Strength. Defense penalty." },
  { id: "protective_bubble", name: "Protective Bubble", tier: "ELITE", desc: "Negate one attack, become briefly immune." },
  { id: "rebirth", name: "Rebirth", tier: "ELITE", desc: "Cheat death with a large heal. Long cooldown." },
  { id: "soul_reaver", name: "Soul Reaver", tier: "ELITE", desc: "Slain enemies heal you based on their max HP." },
  { id: "supersonic", name: "Supersonic", tier: "ELITE", desc: "Trade Strength for blazing Haste." },
  { id: "time_master", name: "Time Master", tier: "ELITE", desc: "Kills reduce all augment and passive cooldowns." },
  { id: "titans_might", name: "Titan's Might", tier: "ELITE", desc: "Gain Strength from max Health, lose some Haste." },
  { id: "titans_wisdom", name: "Titan's Wisdom", tier: "ELITE", desc: "Gain Sorcery from max Health, lose some Haste." },
  { id: "vampiric_strike", name: "Vampiric Strike", tier: "ELITE", desc: "Critical hits heal you, internal cooldown." },
  { id: "vampirism", name: "Vampirism", tier: "ELITE", desc: "+12.5% Life Steal." },
  { id: "wither", name: "Wither", tier: "ELITE", desc: "Lingering wither slows targets and deals % damage." },
  { id: "arcane_comet", name: "Arcane Comet", tier: "LEGENDARY", desc: "Every 8s: next hit gains bonus damage scaling with Sorcery." },
  { id: "brute_force", name: "Brute Force", tier: "LEGENDARY", desc: "Trade ALL crit for overwhelming raw power." },
  { id: "conqueror", name: "Conqueror", tier: "LEGENDARY", desc: "Sustained combat builds momentum and damage. Heals at full stacks." },
  { id: "raging_momentum", name: "Raging Momentum", tier: "LEGENDARY", desc: "Stack STR/SOR that ramps, doubles at cap, decays out of combat." },
  { id: "snipers_reach", name: "Sniper's Reach", tier: "LEGENDARY", desc: "Ranged damage scales with distance, peaking at long range." },
  { id: "tank_engine", name: "Tank Engine", tier: "LEGENDARY", desc: "Sustained combat massively increases max HP." },
  { id: "arcane_cataclysm", name: "Arcane Cataclysm", tier: "MYTHIC", desc: "Every 5th hit unleashes a sorcery-fueled explosion." },
  { id: "blood_surge", name: "Blood Surge", tier: "MYTHIC", desc: "Missing health increases Life Steal. Potential healing becomes bonus damage." },
  { id: "bloodthirster", name: "Bloodthirster", tier: "MYTHIC", desc: "Stronger while healthy, sustain when wounded." },
  { id: "giant_slayer", name: "Giant Slayer", tier: "MYTHIC", desc: "More damage to enemies with higher HP than you." },
  { id: "nesting_doll", name: "Nesting Doll", tier: "MYTHIC", desc: "Multiple revives, each progressively weaker." },
  { id: "phase_rush", name: "Phase Rush", tier: "MYTHIC", desc: "Rapid attacks accelerate combat tempo, speed converts to power." },
  { id: "raid_boss", name: "Raid Boss", tier: "MYTHIC", desc: "Massive vitality and crushing damage." },
  { id: "reckoning", name: "Reckoning", tier: "MYTHIC", desc: "Enhanced attack damage at the cost of your health." },
  { id: "undying_rage", name: "Undying Rage", tier: "MYTHIC", desc: "Cannot drop below 1 HP briefly, hit much harder." },
];

const TIER_COLORS = { COMMON: "#95a5a6", ELITE: "#3498db", LEGENDARY: "#e74c3c", MYTHIC: "#9b59b6" };
const TIER_ORDER = ["COMMON", "ELITE", "LEGENDARY", "MYTHIC"];
const STAGE_COLORS = { base: "#95a5a6", tier_1: "#3498db", tier_2: "#e67e22", final: "#e74c3c" };
const STAGE_LABELS = { base: "Base", tier_1: "Tier 1", tier_2: "Tier 2", final: "Final" };

const TABS = [
  { id: "race", label: "Race", emoji: "🧬" },
  { id: "class", label: "Class", emoji: "⚔️" },
  { id: "stats", label: "Stats", emoji: "📊" },
  { id: "augments", label: "Augments", emoji: "💠" },
  { id: "summary", label: "Summary", emoji: "📋" },
];

// ═══════════════════════════════════════════════════════════
// ENCODE / DECODE BUILD
// ═══════════════════════════════════════════════════════════

function encodeBuild(state) {
  const d = {
    r: state.selectedRace?.id || "",
    c1: state.primaryClass?.id || "",
    c2: state.secondaryClass?.id || "",
    t1: state.primaryTier,
    t2: state.secondaryTier,
    l: state.level,
    p: state.prestige,
    sp: state.skillPoints,
    a: state.selectedAugments.map(a => a.id),
  };
  return btoa(JSON.stringify(d));
}

function decodeBuild(str) {
  try {
    const d = JSON.parse(atob(str));
    return {
      selectedRace: RACES.find(r => r.id === d.r) || null,
      primaryClass: CLASSES.find(c => c.id === d.c1) || null,
      secondaryClass: CLASSES.find(c => c.id === d.c2) || null,
      primaryTier: d.t1 || 0,
      secondaryTier: d.t2 || 0,
      level: d.l || 1,
      prestige: d.p || 0,
      skillPoints: d.sp || {},
      selectedAugments: (d.a || []).map(id => AUGMENTS.find(a => a.id === id)).filter(Boolean),
    };
  } catch { return null; }
}

// ═══════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════

function PassiveList({ passives, compact }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 3 : 5 }}>
      {passives.map((p, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "flex-start", gap: 8,
          padding: compact ? "4px 8px" : "6px 10px",
          background: `${p.color}0d`, borderRadius: 8, border: `1px solid ${p.color}22`,
        }}>
          <span style={{ fontSize: compact ? 14 : 16, flexShrink: 0, lineHeight: 1.3 }}>{p.icon}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: compact ? 11 : 12, fontWeight: 700, color: p.color }}>{p.name}</div>
            <div style={{ fontSize: compact ? 10 : 11, color: "#999", lineHeight: 1.3 }}>{p.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AscensionTree({ race }) {
  const stages = ["base", "tier_1", "tier_2", "final"];
  const byStage = {};
  stages.forEach(s => { byStage[s] = race.tree.filter(n => n.stage === s); });
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-start", overflowX: "auto", padding: "8px 0" }}>
      {stages.map((stage, si) => (
        <div key={stage} style={{ display: "flex", alignItems: "center", gap: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center", minWidth: 85 }}>
            <div style={{ fontSize: 9, color: STAGE_COLORS[stage], fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5 }}>{STAGE_LABELS[stage]}</div>
            {byStage[stage].map(node => (
              <div key={node.id} style={{
                background: `${STAGE_COLORS[stage]}15`, border: `2px solid ${STAGE_COLORS[stage]}55`,
                borderRadius: 10, padding: "5px 10px", textAlign: "center", fontSize: 11, fontWeight: 700,
                color: STAGE_COLORS[stage], minWidth: 75
              }}>
                {node.name}
                {node.prestige > 0 && <div style={{ fontSize: 9, opacity: 0.6, marginTop: 1 }}>P{node.prestige}</div>}
              </div>
            ))}
          </div>
          {si < stages.length - 1 && <div style={{ color: "#444", fontSize: 16, margin: "0 2px", marginTop: 14 }}>›</div>}
        </div>
      ))}
    </div>
  );
}

function RaceTab({ selectedRace, setSelectedRace }) {
  return (
    <div>
      <h3 style={{ margin: "0 0 14px", fontSize: 17, color: "#fff", fontFamily: "var(--font-display)" }}>🧬 Choose Your Race</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10 }}>
        {RACES.map(race => {
          const sel = selectedRace?.id === race.id;
          return (
            <div key={race.id} onClick={() => setSelectedRace(race)} style={{
              background: sel ? `linear-gradient(135deg, ${race.color}12, ${race.color}08)` : "var(--card)", border: `2px solid ${sel ? race.color : "var(--border)"}`,
              borderRadius: 14, padding: 14, cursor: "pointer", transition: "all 0.2s",
              boxShadow: sel ? `0 4px 24px ${race.color}20` : "none",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 30 }}>{race.emoji}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: race.color }}>{race.name}</div>
                  <div style={{ fontSize: 10, color: "#777", lineHeight: 1.3 }}>{race.desc}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 3, marginBottom: 8 }}>
                {STATS.slice(0, 10).map(s => (
                  <div key={s.key} style={{ textAlign: "center", fontSize: 9, padding: "2px 0" }}>
                    <div>{s.icon}</div>
                    <div style={{ color: s.color, fontWeight: 700 }}>{race.attrs[s.key] || 0}</div>
                  </div>
                ))}
              </div>
              <PassiveList passives={race.passives} compact />
            </div>
          );
        })}
      </div>
      {selectedRace && (
        <div style={{ marginTop: 16, background: "var(--card)", borderRadius: 14, padding: 16, border: `2px solid ${selectedRace.color}33` }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: selectedRace.color, marginBottom: 4, fontFamily: "var(--font-display)" }}>
            {selectedRace.emoji} {selectedRace.name} — Ascension Tree
          </div>
          <AscensionTree race={selectedRace} />
          <div style={{ marginTop: 8, fontSize: 10, color: "#888" }}>
            Innate gain per level: {Object.entries(selectedRace.innate).map(([k, v]) => `${STATS.find(s => s.key === k)?.icon || ""} ${k} +${v}`).join(", ")}
          </div>
        </div>
      )}
    </div>
  );
}

function ClassTab({ primaryClass, setPrimaryClass, secondaryClass, setSecondaryClass, primaryTier, setPrimaryTier, secondaryTier, setSecondaryTier }) {
  const [mode, setMode] = useState("primary");
  const currentClass = mode === "primary" ? primaryClass : secondaryClass;
  const setClass = mode === "primary" ? setPrimaryClass : setSecondaryClass;
  const currentTier = mode === "primary" ? primaryTier : secondaryTier;
  const setTier = mode === "primary" ? setPrimaryTier : setSecondaryTier;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {["primary", "secondary"].map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            padding: "8px 20px", borderRadius: 10, border: "2px solid",
            borderColor: mode === m ? "#f39c12" : "var(--border)", background: mode === m ? "#f39c1215" : "var(--card)",
            color: mode === m ? "#f39c12" : "#666", fontWeight: 700, fontSize: 13, cursor: "pointer"
          }}>
            {m === "primary" ? "⚔️ Primary" : "🛡️ Secondary"}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
        {CLASSES.map(cls => {
          const sel = currentClass?.id === cls.id;
          const otherSel = mode === "primary" ? secondaryClass?.id === cls.id : primaryClass?.id === cls.id;
          return (
            <div key={cls.id} onClick={() => { if (!otherSel) { setClass(cls); setTier(0); }}} style={{
              background: sel ? `linear-gradient(135deg, ${cls.color}12, ${cls.color}06)` : otherSel ? "#0a0a15" : "var(--card)",
              border: `2px solid ${sel ? cls.color : otherSel ? "#1a1a2e" : "var(--border)"}`,
              borderRadius: 12, padding: 12, cursor: otherSel ? "not-allowed" : "pointer",
              opacity: otherSel ? 0.35 : 1, transition: "all 0.2s",
              boxShadow: sel ? `0 4px 20px ${cls.color}18` : "none",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 26 }}>{cls.emoji}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: cls.color }}>{cls.name}</div>
                  <div style={{ fontSize: 10, color: "#777" }}>{cls.dmg} • {cls.range} • Cap: {cls.defCap}%</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4, marginBottom: 6, flexWrap: "wrap" }}>
                {cls.roles.map(r => <span key={r} style={{ fontSize: 9, background: "#fff1", color: "#bbb", padding: "2px 6px", borderRadius: 6 }}>{r}</span>)}
                {cls.weapons.map(w => <span key={w} style={{ fontSize: 9, background: `${cls.color}18`, color: cls.color, padding: "2px 6px", borderRadius: 6 }}>{w}</span>)}
              </div>
              <PassiveList passives={cls.passives} compact />
            </div>
          );
        })}
      </div>
      {currentClass && (
        <div style={{ marginTop: 14, background: "var(--card)", borderRadius: 14, padding: 14, border: `2px solid ${currentClass.color}33` }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: currentClass.color, marginBottom: 10 }}>
            {currentClass.emoji} {currentClass.name} — Tier
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {CLASS_TIERS.map((tier, i) => (
              <button key={tier} onClick={() => setTier(i)} style={{
                padding: "8px 16px", borderRadius: 10, border: `2px solid ${currentTier === i ? CLASS_TIER_COLORS[i] : "var(--border)"}`,
                background: currentTier === i ? `${CLASS_TIER_COLORS[i]}18` : "var(--bg)", color: currentTier === i ? CLASS_TIER_COLORS[i] : "#555",
                fontWeight: 700, fontSize: 12, cursor: "pointer"
              }}>
                {tier} {CLASS_TIER_PRESTIGE[i] > 0 && <span style={{ opacity: 0.5 }}>(P{CLASS_TIER_PRESTIGE[i]})</span>}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: "#888" }}>
            Innate gains: {Object.entries(currentClass.innate).map(([k, v]) => {
              const mult = CLASS_TIER_INNATE_MULT[currentTier];
              return `${STATS.find(s => s.key === k)?.icon || ""} ${k} +${(v * mult).toFixed(2)}/lvl`;
            }).join("  •  ")}
          </div>
        </div>
      )}
    </div>
  );
}

const bStyle = (color) => ({
  width: 36, height: 30, borderRadius: 8, border: `1px solid ${color}44`, background: `${color}12`,
  color, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"
});

function StatsTab({ level, setLevel, prestige, setPrestige, skillPoints, setSkillPoints, totalSP, usedSP, selectedRace, primaryClass, primaryTier, secondaryClass, secondaryTier }) {
  const remaining = totalSP - usedSP;
  const handleAdd = (key, amount) => {
    setSkillPoints(prev => {
      const cur = prev[key] || 0;
      const newVal = Math.max(0, cur + amount);
      const delta = newVal - cur;
      if (delta > 0 && delta > remaining) return prev;
      return { ...prev, [key]: newVal };
    });
  };

  const computeStatTotal = (stat) => {
    let v = 0;
    if (selectedRace) v += (selectedRace.attrs[stat.key] || 0);
    v += (skillPoints[stat.key] || 0) * stat.per_level;
    if (selectedRace?.innate?.[stat.key]) v += selectedRace.innate[stat.key] * level;
    if (primaryClass?.innate?.[stat.key]) v += primaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[primaryTier] * level;
    if (secondaryClass?.innate?.[stat.key]) v += secondaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[secondaryTier] * level * 0.5;
    return v;
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, color: "#aaa", fontWeight: 700 }}>Level</label>
          <input type="range" min={1} max={200} value={level} onChange={e => setLevel(+e.target.value)} style={{ width: 120, accentColor: "#f39c12" }} />
          <span style={{ fontSize: 16, fontWeight: 800, color: "#f39c12", minWidth: 32 }}>{level}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, color: "#aaa", fontWeight: 700 }}>Prestige</label>
          <input type="range" min={0} max={20} value={prestige} onChange={e => setPrestige(+e.target.value)} style={{ width: 80, accentColor: "#e74c3c" }} />
          <span style={{ fontSize: 16, fontWeight: 800, color: "#e74c3c", minWidth: 20 }}>{prestige}</span>
        </div>
        <div style={{
          background: remaining > 0 ? "#2ed57315" : "#ff6b6b15", padding: "6px 14px", borderRadius: 10,
          border: `1px solid ${remaining > 0 ? "#2ed573" : "#ff6b6b"}33`, fontSize: 13, fontWeight: 700,
          color: remaining > 0 ? "#2ed573" : "#ff6b6b"
        }}>
          {remaining} / {totalSP} SP
        </div>
        <button onClick={() => setSkillPoints({})} style={{
          padding: "6px 14px", borderRadius: 10, border: "1px solid #ff6b6b33", background: "#ff6b6b0d",
          color: "#ff6b6b", fontWeight: 700, fontSize: 11, cursor: "pointer"
        }}>Reset</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 8 }}>
        {STATS.map(stat => {
          const pts = skillPoints[stat.key] || 0;
          const total = computeStatTotal(stat);
          const raceBase = selectedRace ? (selectedRace.attrs[stat.key] || 0) : 0;
          const innateRace = selectedRace?.innate?.[stat.key] ? selectedRace.innate[stat.key] * level : 0;
          const innateC1 = primaryClass?.innate?.[stat.key] ? primaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[primaryTier] * level : 0;
          const innateC2 = secondaryClass?.innate?.[stat.key] ? secondaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[secondaryTier] * level * 0.5 : 0;
          const fromSP = pts * stat.per_level;

          return (
            <div key={stat.key} style={{ background: "var(--card)", borderRadius: 12, padding: 12, border: `1px solid ${stat.color}22` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 20 }}>{stat.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: stat.color }}>{stat.name}</div>
                    <div style={{ fontSize: 9, color: "#555" }}>{stat.per_level}/pt</div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: stat.color }}>{total.toFixed(1)}</div>
                  <div style={{ fontSize: 9, color: "#666" }}>{pts} pts</div>
                </div>
              </div>
              {/* Breakdown */}
              <div style={{ display: "flex", gap: 4, fontSize: 9, color: "#666", marginBottom: 6, flexWrap: "wrap" }}>
                {raceBase > 0 && <span style={{ background: "#fff1", padding: "1px 5px", borderRadius: 4 }}>Race: {raceBase.toFixed(1)}</span>}
                {innateRace > 0 && <span style={{ background: "#fff1", padding: "1px 5px", borderRadius: 4 }}>R.Innate: +{innateRace.toFixed(1)}</span>}
                {innateC1 > 0 && <span style={{ background: "#fff1", padding: "1px 5px", borderRadius: 4 }}>C1: +{innateC1.toFixed(1)}</span>}
                {innateC2 > 0 && <span style={{ background: "#fff1", padding: "1px 5px", borderRadius: 4 }}>C2: +{innateC2.toFixed(1)}</span>}
                {fromSP > 0 && <span style={{ background: `${stat.color}18`, padding: "1px 5px", borderRadius: 4, color: stat.color }}>SP: +{fromSP.toFixed(1)}</span>}
              </div>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <button onClick={() => handleAdd(stat.key, -10)} style={bStyle("#ff6b6b")}>-10</button>
                <button onClick={() => handleAdd(stat.key, -1)} style={bStyle("#ff6b6b")}>-1</button>
                <div style={{ flex: 1, height: 6, background: "#1a1a2a", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.min(pts / 4, 100)}%`, background: `linear-gradient(90deg, ${stat.color}66, ${stat.color})`, borderRadius: 3, transition: "width 0.15s" }} />
                </div>
                <button onClick={() => handleAdd(stat.key, 1)} style={bStyle("#2ed573")}>+1</button>
                <button onClick={() => handleAdd(stat.key, 10)} style={bStyle("#2ed573")}>+10</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AugmentsTab({ selectedAugments, setSelectedAugments }) {
  const [filterTier, setFilterTier] = useState("ALL");
  const filtered = filterTier === "ALL" ? AUGMENTS : AUGMENTS.filter(a => a.tier === filterTier);
  const grouped = {};
  TIER_ORDER.forEach(t => { grouped[t] = filtered.filter(a => a.tier === t); });
  const toggle = (aug) => {
    setSelectedAugments(prev => prev.find(a => a.id === aug.id) ? prev.filter(a => a.id !== aug.id) : [...prev, aug]);
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        {["ALL", ...TIER_ORDER].map(t => (
          <button key={t} onClick={() => setFilterTier(t)} style={{
            padding: "6px 14px", borderRadius: 10, border: `2px solid ${filterTier === t ? (TIER_COLORS[t] || "#f39c12") : "var(--border)"}`,
            background: filterTier === t ? `${TIER_COLORS[t] || "#f39c12"}15` : "var(--bg)",
            color: filterTier === t ? (TIER_COLORS[t] || "#f39c12") : "#555", fontWeight: 700, fontSize: 12, cursor: "pointer"
          }}>{t === "ALL" ? "All" : t}</button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#888" }}>{selectedAugments.length} selected</span>
      </div>
      {TIER_ORDER.map(tier => {
        const augs = grouped[tier];
        if (!augs || augs.length === 0) return null;
        return (
          <div key={tier} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: TIER_COLORS[tier], marginBottom: 6, textTransform: "uppercase", letterSpacing: 1.5 }}>
              {tier} <span style={{ opacity: 0.4, fontWeight: 400 }}>({augs.length})</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 6 }}>
              {augs.map(aug => {
                const sel = selectedAugments.find(a => a.id === aug.id);
                return (
                  <div key={aug.id} onClick={() => toggle(aug)} style={{
                    background: sel ? `${TIER_COLORS[aug.tier]}10` : "var(--card)",
                    border: `2px solid ${sel ? TIER_COLORS[aug.tier] : "var(--border)"}`,
                    borderRadius: 10, padding: "8px 12px", cursor: "pointer", transition: "all 0.15s",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: sel ? TIER_COLORS[aug.tier] : "#ccc" }}>{aug.name}</span>
                      <span style={{ fontSize: 9, color: TIER_COLORS[aug.tier], background: `${TIER_COLORS[aug.tier]}18`, padding: "2px 6px", borderRadius: 6 }}>{aug.tier}</span>
                    </div>
                    <div style={{ fontSize: 10, color: "#777", marginTop: 3, lineHeight: 1.3 }}>{aug.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SummaryTab({ state }) {
  const { selectedRace, primaryClass, secondaryClass, primaryTier, secondaryTier, level, prestige, skillPoints, selectedAugments } = state;
  const totalSP = 12 + (level - 1) * 5;
  const usedSP = Object.values(skillPoints).reduce((a, b) => a + b, 0);

  const computed = useMemo(() => {
    const r = {};
    STATS.forEach(stat => {
      let v = 0;
      if (selectedRace) v += (selectedRace.attrs[stat.key] || 0);
      v += (skillPoints[stat.key] || 0) * stat.per_level;
      if (selectedRace?.innate?.[stat.key]) v += selectedRace.innate[stat.key] * level;
      if (primaryClass?.innate?.[stat.key]) v += primaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[primaryTier] * level;
      if (secondaryClass?.innate?.[stat.key]) v += secondaryClass.innate[stat.key] * CLASS_TIER_INNATE_MULT[secondaryTier] * level * 0.5;
      r[stat.key] = v;
    });
    return r;
  }, [selectedRace, primaryClass, secondaryClass, primaryTier, secondaryTier, level, skillPoints]);

  const maxVal = Math.max(...Object.values(computed), 1);

  const [copied, setCopied] = useState(false);
  const shareCode = encodeBuild(state);

  const handleCopy = () => {
    const url = `${window.location.origin}${window.location.pathname}#build=${shareCode}`;
    navigator.clipboard?.writeText(shareCode).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  return (
    <div>
      {/* Export bar */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={handleCopy} style={{
          padding: "8px 18px", borderRadius: 10, border: "2px solid #f39c1244", background: "#f39c1215",
          color: "#f39c12", fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 6
        }}>
          {copied ? "✅ Copié !" : "📋 Copier le code du build"}
        </button>
        <div style={{ flex: 1, background: "var(--card)", borderRadius: 8, padding: "6px 10px", fontSize: 10, color: "#555", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", border: "1px solid var(--border)" }}>
          {shareCode.slice(0, 80)}...
        </div>
      </div>

      {/* Header card */}
      <div style={{
        background: "linear-gradient(135deg, #141425 0%, #1a1a35 100%)", borderRadius: 16,
        padding: 20, border: "1px solid #2a2a4e", marginBottom: 14, position: "relative", overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: -50, right: -50, width: 200, height: 200, background: "radial-gradient(circle, #f39c1208, transparent)", borderRadius: "50%" }} />
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", position: "relative" }}>
          <div style={{ flex: "1 1 180px" }}>
            <div style={{ fontSize: 9, color: "#666", textTransform: "uppercase", letterSpacing: 2 }}>Build</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#fff", fontFamily: "var(--font-display)" }}>
              Lv. {level} {prestige > 0 && <span style={{ color: "#e74c3c" }}>P{prestige}</span>}
            </div>
            <div style={{ fontSize: 11, color: "#666" }}>{usedSP} / {totalSP} skill points</div>
          </div>
          {[{ label: "Race", obj: selectedRace, tier: null }, { label: "Primary", obj: primaryClass, tier: primaryTier }, { label: "Secondary", obj: secondaryClass, tier: secondaryTier }].map(({ label, obj, tier }) => (
            <div key={label} style={{ flex: "1 1 130px" }}>
              <div style={{ fontSize: 9, color: "#666", textTransform: "uppercase", letterSpacing: 2 }}>{label}</div>
              {obj ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                  <span style={{ fontSize: 24 }}>{obj.emoji}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: obj.color }}>{obj.name}</div>
                    {tier !== null && <div style={{ fontSize: 10, color: CLASS_TIER_COLORS[tier] }}>{CLASS_TIERS[tier]}</div>}
                  </div>
                </div>
              ) : <div style={{ color: "#444", fontSize: 12, marginTop: 4 }}>—</div>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Stats */}
        <div style={{ background: "var(--card)", borderRadius: 14, padding: 16, border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>📊 Combined Stats</div>
          {STATS.map(stat => {
            const val = computed[stat.key];
            const pct = Math.min((val / maxVal) * 100, 100);
            return (
              <div key={stat.key} style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 2 }}>
                  <span style={{ color: "#bbb" }}>{stat.icon} {stat.name}</span>
                  <span style={{ color: stat.color, fontWeight: 800 }}>{val.toFixed(1)}</span>
                </div>
                <div style={{ height: 6, background: "#1a1a2a", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${stat.color}55, ${stat.color})`, borderRadius: 3, transition: "width 0.3s" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Augments */}
          <div style={{ background: "var(--card)", borderRadius: 14, padding: 16, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
              💠 Augments ({selectedAugments.length})
            </div>
            {selectedAugments.length === 0 ? (
              <div style={{ color: "#444", fontSize: 11 }}>Aucun augment sélectionné</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {selectedAugments.map(aug => (
                  <div key={aug.id} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "5px 8px",
                    background: `${TIER_COLORS[aug.tier]}0d`, borderRadius: 6, border: `1px solid ${TIER_COLORS[aug.tier]}22`
                  }}>
                    <span style={{ fontSize: 8, color: TIER_COLORS[aug.tier], background: `${TIER_COLORS[aug.tier]}18`, padding: "2px 5px", borderRadius: 4, fontWeight: 700 }}>{aug.tier}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "#ccc" }}>{aug.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Passives */}
          <div style={{ background: "var(--card)", borderRadius: 14, padding: 16, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>⚡ Passifs Actifs</div>
            {selectedRace && (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, color: selectedRace.color, marginBottom: 4 }}>{selectedRace.emoji} {selectedRace.name}</div>
                <PassiveList passives={selectedRace.passives} compact />
              </>
            )}
            {primaryClass && (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, color: primaryClass.color, marginTop: 8, marginBottom: 4 }}>{primaryClass.emoji} {primaryClass.name} (Primary)</div>
                <PassiveList passives={primaryClass.passives} compact />
              </>
            )}
            {secondaryClass && (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, color: secondaryClass.color, marginTop: 8, marginBottom: 4 }}>{secondaryClass.emoji} {secondaryClass.name} (Secondary)</div>
                <PassiveList passives={secondaryClass.passives} compact />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// IMPORT DIALOG
// ═══════════════════════════════════════════════════════════

function ImportDialog({ onImport, onClose }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleImport = () => {
    const result = decodeBuild(code.trim());
    if (result) { onImport(result); onClose(); }
    else setError("Code invalide");
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000c", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#1a1a2e", borderRadius: 16, padding: 24, width: 400, maxWidth: "90vw", border: "2px solid #2a2a4e"
      }}>
        <h3 style={{ margin: "0 0 12px", color: "#fff", fontSize: 16 }}>📥 Importer un build</h3>
        <textarea value={code} onChange={e => { setCode(e.target.value); setError(""); }}
          placeholder="Colle ton code de build ici..."
          style={{
            width: "100%", minHeight: 80, background: "#12121e", border: "1px solid #2a2a4e", borderRadius: 10,
            color: "#ccc", padding: 10, fontSize: 12, fontFamily: "monospace", resize: "vertical", boxSizing: "border-box"
          }}
        />
        {error && <div style={{ color: "#ff6b6b", fontSize: 11, marginTop: 4 }}>{error}</div>}
        <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #333", background: "transparent", color: "#888", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>Annuler</button>
          <button onClick={handleImport} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#f39c12", color: "#000", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Importer</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════

export default function CielDeVignis() {
  const [tab, setTab] = useState("race");
  const [selectedRace, setSelectedRace] = useState(null);
  const [primaryClass, setPrimaryClass] = useState(null);
  const [secondaryClass, setSecondaryClass] = useState(null);
  const [primaryTier, setPrimaryTier] = useState(0);
  const [secondaryTier, setSecondaryTier] = useState(0);
  const [level, setLevel] = useState(1);
  const [prestige, setPrestige] = useState(0);
  const [skillPoints, setSkillPoints] = useState({});
  const [selectedAugments, setSelectedAugments] = useState([]);
  const [showImport, setShowImport] = useState(false);

  const totalSP = 12 + (level - 1) * 5;
  const usedSP = Object.values(skillPoints).reduce((a, b) => a + b, 0);

  const handleImport = (data) => {
    setSelectedRace(data.selectedRace);
    setPrimaryClass(data.primaryClass);
    setSecondaryClass(data.secondaryClass);
    setPrimaryTier(data.primaryTier);
    setSecondaryTier(data.secondaryTier);
    setLevel(data.level);
    setPrestige(data.prestige);
    setSkillPoints(data.skillPoints);
    setSelectedAugments(data.selectedAugments);
    setTab("summary");
  };

  const state = { selectedRace, primaryClass, secondaryClass, primaryTier, secondaryTier, level, prestige, skillPoints, selectedAugments };

  return (
    <div style={{
      "--bg": "#0d0d1a", "--card": "#14142a", "--border": "#222240", "--font-display": "'Righteous', cursive",
      minHeight: "100vh", background: "var(--bg)", color: "#d0d0e0",
      fontFamily: "'Nunito', 'Segoe UI', system-ui, sans-serif"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Righteous&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #141428 0%, #1a1a3a 40%, #0f2840 100%)",
        padding: "16px 20px 0", borderBottom: "1px solid var(--border)", position: "relative", overflow: "hidden"
      }}>
        {/* Decorative orbs */}
        <div style={{ position: "absolute", top: -60, right: -30, width: 200, height: 200, background: "radial-gradient(circle, #f39c1210, transparent)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: -40, left: "20%", width: 150, height: 150, background: "radial-gradient(circle, #e74c3c08, transparent)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", top: -30, left: -20, width: 120, height: 120, background: "radial-gradient(circle, #9b59b608, transparent)", borderRadius: "50%" }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1, marginBottom: 12 }}>
          <div>
            <h1 style={{
              margin: 0, fontSize: 26, fontFamily: "var(--font-display)", letterSpacing: 1.5,
              background: "linear-gradient(135deg, #7ec8e3, #5b86e5, #a855f7, #f39c12)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              CielDeVignis
            </h1>
            <div style={{ fontSize: 11, color: "#556", marginTop: 1, letterSpacing: 0.5 }}>Build Creator — EndlessLeveling</div>
          </div>
          <button onClick={() => setShowImport(true)} style={{
            padding: "7px 14px", borderRadius: 10, border: "1px solid #333", background: "#ffffff08",
            color: "#aaa", fontWeight: 700, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 5
          }}>
            📥 Importer
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, position: "relative", zIndex: 1 }}>
          {TABS.map(t => {
            const active = tab === t.id;
            const done = t.id === "race" ? !!selectedRace : t.id === "class" ? !!primaryClass : t.id === "stats" ? usedSP > 0 : t.id === "augments" ? selectedAugments.length > 0 : false;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: "9px 16px", borderRadius: "10px 10px 0 0", border: "none",
                background: active ? "var(--card)" : "transparent",
                color: active ? "#f39c12" : "#555", fontWeight: 700, fontSize: 12,
                cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 5,
                borderBottom: active ? "2px solid #f39c12" : "2px solid transparent"
              }}>
                {t.emoji} {t.label}
                {done && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#2ed573" }} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "18px 20px", maxWidth: 1200, margin: "0 auto" }}>
        {tab === "race" && <RaceTab selectedRace={selectedRace} setSelectedRace={setSelectedRace} />}
        {tab === "class" && <ClassTab primaryClass={primaryClass} setPrimaryClass={setPrimaryClass} secondaryClass={secondaryClass} setSecondaryClass={setSecondaryClass} primaryTier={primaryTier} setPrimaryTier={setPrimaryTier} secondaryTier={secondaryTier} setSecondaryTier={setSecondaryTier} />}
        {tab === "stats" && <StatsTab level={level} setLevel={setLevel} prestige={prestige} setPrestige={setPrestige} skillPoints={skillPoints} setSkillPoints={setSkillPoints} totalSP={totalSP} usedSP={usedSP} selectedRace={selectedRace} primaryClass={primaryClass} primaryTier={primaryTier} secondaryClass={secondaryClass} secondaryTier={secondaryTier} />}
        {tab === "augments" && <AugmentsTab selectedAugments={selectedAugments} setSelectedAugments={setSelectedAugments} />}
        {tab === "summary" && <SummaryTab state={state} />}
      </div>

      {showImport && <ImportDialog onImport={handleImport} onClose={() => setShowImport(false)} />}
    </div>
  );
}
