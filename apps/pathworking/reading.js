/* Pathworking — Tarot readings: the deck, the spreads, the styles, and the interpretation engine.
   Card images are the 1909 Rider–Waite–Smith deck (Pamela Colman Smith; public domain).
   The method below is a synthesis of the published practice of A. E. Waite (Pictorial Key),
   Eden Gray (Complete Guide), Rachel Pollack (78 Degrees of Wisdom), Mary K. Greer (21 Ways),
   the Golden Dawn's Book T (elemental dignities), Crowley (Book of Thoth) and the Romani /
   Etteilla fortune-telling tradition. Wording is the app's own. */

import { MAJORS } from "./tarot.js";

/* ─── the deck ─────────────────────────────────────────────────────────────── */
const SUITS = {
  wands: { name: "Wands", element: "Fire", color: "#f03a3a", file: "w", world: "Atziluth", realm: "will, work, passion, enterprise" },
  cups: { name: "Cups", element: "Water", color: "#2f6fd6", file: "c", world: "Briah", realm: "feeling, love, relationships, the inner life" },
  swords: { name: "Swords", element: "Air", color: "#f7f3b0", file: "s", world: "Yetzirah", realm: "thought, conflict, truth, decision" },
  pentacles: { name: "Pentacles", element: "Earth", color: "#8a7a3a", file: "p", world: "Assiah", realm: "money, body, home, work, the practical" },
};
const NUM = ["", "Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const SEPH = ["", "kether", "chokmah", "binah", "chesed", "geburah", "tiphareth", "netzach", "hod", "yesod", "malkuth", "malkuth", "chokmah", "binah", "tiphareth"];
/* RWS court → Golden Dawn letter of the Name */
const COURT_GD = { 11: "Princess · Earth · final Heh", 12: "Knight · Fire · Yod", 13: "Queen · Water · Heh", 14: "King (Prince) · Air · Vav" };

/* Upright / reversed meanings for the 56 minors: [upright, reversed]. */
const MINOR = {
  wands: [null,
    ["A spark: new energy, inspiration, the beginning of an enterprise, raw creative force.", "A false start, a plan without fire, delays, creative block."],
    ["Dominion: planning, a decision between two directions, the world in your hand, bold intention.", "Fear of the unknown, poor planning, staying in the known."],
    ["Established strength: ships sent out, expansion, foresight, waiting confidently for returns.", "Delays, obstacles to plans, lack of foresight, frustration."],
    ["Perfected work: celebration, homecoming, harmony, a stable foundation, marriage or community.", "Insecurity at home, transience, a celebration delayed."],
    ["Strife: competition, conflict, scattered energy, a contest that tests everyone in it.", "Avoiding conflict, inner conflict, tension released or suppressed."],
    ["Victory: public recognition, success after effort, a laurel crown, confidence.", "Fall from favour, egotism, a victory that is hollow, delay in recognition."],
    ["Valour: standing your ground against many, courage under pressure, defending a position.", "Giving up, overwhelmed, exhaustion, yielding ground."],
    ["Swiftness: rapid movement, news, travel, things set in motion all at once.", "Delays, frustration, haste that misfires, miscommunication."],
    ["Great strength: resilience, the last defence, wounded but standing, persistence.", "Paranoia, stubbornness, exhaustion, refusing help."],
    ["Oppression: carrying too much, responsibility turned to burden, overwork near its end.", "Collapse under a load, or the putting-down of a burden; delegation."],
    ["The Page: an enthusiastic messenger, a creative idea, a young spark, news of a venture.", "Bad news, a fickle spark, a plan without substance."],
    ["The Knight: energy in motion, adventure, impulsive passion, a swift departure.", "Recklessness, haste, a journey delayed, scattered force."],
    ["The Queen: warmth, confidence, magnetism, a woman of fire and generosity.", "Jealousy, demanding, temper, confidence turned to domination."],
    ["The King: leadership, vision, a natural leader, mastery of will, the entrepreneur.", "Tyranny, impulsiveness, a leader who will not listen."]],
  cups: [null,
    ["The overflowing cup: love offered, emotional beginning, compassion, spiritual nourishment.", "Emotions blocked, a love refused or withheld, emptiness."],
    ["Love: partnership, union, mutual attraction, a bond made, reconciliation.", "Disharmony, a bond broken, imbalance between two."],
    ["Abundance: friendship, celebration, community, three who rejoice together.", "Overindulgence, gossip, a third party, isolation from friends."],
    ["Blended pleasure: apathy, a gift unnoticed, contemplation, boredom with what is given.", "Awareness returns; a new offer accepted; the end of withdrawal."],
    ["Loss in pleasure: grief, regret, mourning the spilled cups while two still stand.", "Acceptance, moving on, forgiveness, recovery."],
    ["Pleasure: nostalgia, childhood, innocence, a gift from the past, kindness.", "Living in the past, naive, or release from it."],
    ["Illusory success: too many choices, fantasy, wishful thinking, the castle in the clouds.", "Clarity, a choice made, determination, illusion dispelled."],
    ["Abandoned success: walking away from what no longer feeds you, a journey inward.", "Fear of change, clinging, aimless drifting; or a return."],
    ["Material happiness: contentment, a wish granted, satisfaction, hospitality.", "Smugness, dissatisfaction beneath comfort, a wish that costs."],
    ["Perfected success: family harmony, lasting happiness, the rainbow, alignment of values.", "A broken family, disharmony, misaligned values."],
    ["The Page: a message of feeling, creative imagination, intuition, a tender beginning.", "Emotional immaturity, a message withheld, escapism."],
    ["The Knight: romance, a proposal, the knight of the Grail, charm, following the heart.", "Moodiness, unrealistic romance, a promise not kept."],
    ["The Queen: compassion, intuition, emotional depth, a nurturer, a reader of hearts.", "Insecurity, dependence, martyrdom, feelings overwhelming."],
    ["The King: emotional maturity, diplomacy, the steady heart, counsel, control of feeling.", "Manipulation, coldness, emotional volatility, moodiness."]],
  swords: [null,
    ["Breakthrough: clarity, a new idea, truth cutting through, mental force.", "Confusion, a truth misused, clouded judgement."],
    ["Peace restored: stalemate, a blindfolded truce, a decision avoided, balance by not looking.", "Information surfaces, the stalemate breaks, a difficult choice made."],
    ["Sorrow: heartbreak, painful truth, grief, separation, the three swords in the heart.", "Recovery, forgiveness, releasing pain, or refusing to feel it."],
    ["Rest from strife: retreat, recuperation, meditation, needed rest before the next trial.", "Restlessness, burnout, returning to the fray too soon."],
    ["Defeat: a win at others' expense, conflict with hollow victory, dishonour.", "Reconciliation, making amends, or defeat accepted."],
    ["Earned success: passage to calmer water, transition, leaving trouble behind, a journey.", "Unfinished business, resistance to change, stuck in rough water."],
    ["Unstable effort: strategy, stealth, getting away with something, cunning, theft.", "Confession, conscience, a plan exposed, coming clean."],
    ["Shortened force: feeling trapped, restriction, bound by one's own fears, victimhood.", "Release, new perspective, self-acceptance, freedom found."],
    ["Despair and cruelty: anxiety, nightmares, guilt, the mind at 3 a.m.", "Hope returning, the worst not realised, seeking help."],
    ["Ruin: an ending, rock bottom, betrayal, the finality after which there is only dawn.", "Recovery, the worst over, resisting an inevitable end."],
    ["The Page: curiosity, vigilance, new ideas, a message with an edge, mental energy.", "Gossip, haste in speech, deception, all talk."],
    ["The Knight: ambition, driving force, direct action, a charge into the wind.", "Recklessness, no direction, aggression, burnout."],
    ["The Queen: clear perception, independence, honesty without cruelty, hard-won wisdom.", "Coldness, bitterness, cruelty, a cutting tongue."],
    ["The King: intellectual authority, truth, the judge, reason, discipline.", "Manipulation, tyranny of the mind, abuse of authority."]],
  pentacles: [null,
    ["A seed of prosperity: opportunity, manifestation, a new job or home, the material root.", "Lost opportunity, poor planning, scarcity thinking."],
    ["Harmonious change: juggling, balance, adaptability, two concerns in rhythm.", "Overcommitment, dropped balls, disorganisation."],
    ["Material works: teamwork, skill, the craftsman recognised, collaboration, apprenticeship.", "Lack of teamwork, shoddy work, disharmony at work."],
    ["Earthly power: holding on, security, control, saving, possessiveness.", "Generosity, release, or financial insecurity, spending."],
    ["Material trouble: hardship, poverty, feeling left out in the cold, illness, faith nearby unseen.", "Recovery, spiritual poverty, or help accepted."],
    ["Material success: generosity, charity, giving and receiving, debts paid, balance of means.", "Strings attached, debt, inequality, charity with conditions."],
    ["Success unfulfilled: patience, investment, assessing the harvest, long-term view.", "Impatience, wasted effort, poor investment."],
    ["Prudence: diligence, craftsmanship, skill development, repetition, apprenticeship.", "Perfectionism, lack of ambition, uninspired work."],
    ["Material gain: luxury, self-sufficiency, the fruit of discipline, refinement, independence.", "Over-dependence, superficiality, living beyond means."],
    ["Wealth: legacy, family, inheritance, long-term security, roots established.", "Family disputes, financial failure, a legacy lost."],
    ["The Page: a student, manifestation, a practical new skill, good news about money or study.", "Procrastination, lack of progress, a plan without a base."],
    ["The Knight: efficiency, routine, hard work, responsibility, slow and reliable.", "Laziness, boredom, feeling stuck, obsession with detail."],
    ["The Queen: nurturing practicality, a working home, abundance, warmth and security.", "Self-care neglected, work-home imbalance, smothering."],
    ["The King: wealth, business acumen, leadership through provision, security, the patriarch.", "Greed, materialism, stubbornness, corruption."]],
};

export function buildDeck() {
  const deck = [];
  for (const m of MAJORS) deck.push({ id: `m${String(m.num).padStart(2, "0")}`, kind: "major", name: m.name, short: m.name, roman: m.roman, num: m.num, path: m.path, title: m.title, upright: m.upright, reversed: m.reversed, secret: m.secret, img: `cards/m${String(m.num).padStart(2, "0")}.jpg`, element: null, suit: null });
  for (const [key, s] of Object.entries(SUITS)) {
    for (let n = 1; n <= 14; n++) {
      const [up, rev] = MINOR[key][n];
      deck.push({ id: `${s.file}${String(n).padStart(2, "0")}`, kind: n > 10 ? "court" : n === 1 ? "ace" : "pip", name: `${NUM[n]} of ${s.name}`, short: `${NUM[n]} of ${s.name}`, num: n, suit: key, suitName: s.name, element: s.element, color: s.color, world: s.world, seph: SEPH[n], gd: COURT_GD[n] || null, upright: up, reversed: rev, img: `cards/${s.file}${String(n).padStart(2, "0")}.jpg` });
    }
  }
  return deck;
}
export const DECK = buildDeck();
export const CARD_BY_ID = Object.fromEntries(DECK.map(c => [c.id, c]));
/* image for a card from the Tarot tab's own lists: majors by number, minors by suit and rank */
export function cardImage(c) {
  if (c.num != null && c.roman != null) return `cards/m${String(c.num).padStart(2, "0")}.jpg`;
  const file = SUITS[c.suit]?.file; if (!file) return null;
  const n = c.kind === "court" ? ({ king: 12, queen: 13, prince: 14, princess: 11 })[c.id.split("-")[1]] : c.num;
  return n ? `cards/${file}${String(n).padStart(2, "0")}.jpg` : null;
}

/* ─── spreads ──────────────────────────────────────────────────────────────── */
export const SPREADS = [
  { key: "one", name: "One card", group: "Quick", cards: 1, desc: "The heart of the matter. Draw one card for the day, a question, or a meditation.",
    positions: [["The card", "What the matter is, in one image."]] },
  { key: "yesno", name: "Yes or no", group: "Quick", cards: 1, desc: "One card, read for its leaning: upright inclines to yes, reversed to no; the card itself says why and how.",
    positions: [["The answer", "Upright inclines toward yes, reversed toward no; the card explains the conditions."]] },
  { key: "ppf", name: "Past · Present · Future", group: "Three cards", cards: 3, desc: "The classic three: where it came from, where it stands, where it goes if nothing changes.",
    positions: [["Past", "The root; what brought the matter here."], ["Present", "The situation now; what is at work."], ["Future", "Where it tends, if the present continues."]] },
  { key: "sao", name: "Situation · Action · Outcome", group: "Three cards", cards: 3, desc: "For a decision: what is, what to do, what follows.",
    positions: [["Situation", "The matter as it truly stands."], ["Action", "What is asked of you; the counsel."], ["Outcome", "What the action tends to bring."]] },
  { key: "mbs", name: "Mind · Body · Spirit", group: "Three cards", cards: 3, desc: "A check-in on the three levels of your own state.",
    positions: [["Mind", "Your thinking and what occupies it."], ["Body", "Health, energy, the material and practical."], ["Spirit", "The inner life, meaning, what the soul is doing."]] },
  { key: "celtic", name: "Celtic Cross", group: "Full readings", cards: 10, desc: "Waite's ten-card spread: the cross of the situation and the staff of its unfolding. The fullest picture of one question.",
    positions: [["The heart of the matter", "The querent's situation at its centre."], ["What crosses it", "The challenge or the help laid across it; read it as the obstacle first."],
      ["The foundation", "The root beneath; what is already established, often unconscious."], ["The recent past", "What is passing out of the matter."],
      ["The crown", "What crowns it: the best that can be hoped for, or what is consciously aimed at."], ["The near future", "What is coming into the matter next."],
      ["The self", "The querent's own attitude and part in it."], ["The house", "Environment, other people, how the matter is seen from outside."],
      ["Hopes and fears", "What is hoped for and feared, often the same thing."], ["The outcome", "Where the whole tends; read with position 1 and 6."]] },
  { key: "tree", name: "Tree of Life", group: "Full readings", cards: 10, desc: "Ten cards on the ten Sephiroth: the question seen on every level from spirit to matter. The Qabalistic reading; the model lights each sphere as its card is drawn.",
    positions: [["Kether", "The highest ideal; the spiritual root of the question."], ["Chokmah", "The creative force; initiative, the father-principle, what drives."], ["Binah", "Understanding; limits, sorrows, form, the mother-principle."],
      ["Chesed", "Resources, blessings, growth, what is given."], ["Geburah", "Conflict, discipline, what must be cut away."], ["Tiphareth", "The heart; the self at the centre; health and balance."],
      ["Netzach", "Love, desire, the arts, the emotions in the matter."], ["Hod", "Mind, work, communication, plans."], ["Yesod", "The unconscious, imagination, dreams, sexuality, the hidden foundation."], ["Malkuth", "The material outcome: home, body, money, what manifests."]],
    seph: ["kether", "chokmah", "binah", "chesed", "geburah", "tiphareth", "netzach", "hod", "yesod", "malkuth"] },
  { key: "horseshoe", name: "Horseshoe", group: "Full readings", cards: 7, desc: "Seven cards in an arc: the fortune-teller's spread for a situation and its advice.",
    positions: [["Past", "What has shaped it."], ["Present", "What is now."], ["Hidden influences", "What works unseen."], ["Obstacles", "What stands in the way."], ["Others", "People and environment around it."], ["Advice", "The best course."], ["Outcome", "The likely result."]] },
  { key: "relationship", name: "Relationship", group: "Relationships", cards: 5, desc: "Two people and the bond between them.",
    positions: [["You", "How you stand in it."], ["The other", "How they stand in it."], ["The bond", "What is between you; the relationship as a third thing."], ["The challenge", "What tests it."], ["Where it tends", "The direction of the bond."]] },
  { key: "decision", name: "Decision", group: "Decisions", cards: 5, desc: "Two roads laid side by side with what you cannot see.",
    positions: [["The situation", "The matter behind the choice."], ["Road A", "The first option and its character."], ["Road B", "The second option and its character."], ["What you do not see", "The hidden factor that bears on both."], ["Counsel", "The advice of the cards."]] },
  { key: "shadow", name: "Shadow work", group: "Inner work", cards: 4, desc: "A psychological spread after Jung and Pollack: the mask, the shadow, its wish, the integration.",
    positions: [["The persona", "The face you show and believe."], ["The shadow", "What is disowned and projected."], ["What the shadow wants", "The need beneath the disowned thing."], ["Integration", "How the two are reconciled."]] },
  { key: "pathprep", name: "Before a pathworking", group: "Inner work", cards: 3, desc: "Three cards before travelling a path: its lesson, its test, its gift. Log them with the session.",
    positions: [["The lesson", "What this path has to teach you now."], ["The test", "What on the path will test you."], ["The gift", "What you may bring back."]] },
  { key: "year", name: "Year ahead", group: "Full readings", cards: 13, desc: "Twelve cards for twelve months around a thirteenth for the year's theme.",
    positions: [["Theme of the year", "The card at the centre."], ...Array.from({ length: 12 }, (_, i) => [`Month ${i + 1}`, `The character of month ${i + 1} from today.`])] },
];
export const SPREAD_BY_KEY = Object.fromEntries(SPREADS.map(s => [s.key, s]));

/* ─── styles ───────────────────────────────────────────────────────────────── */
export const STYLES = [
  { key: "classical", name: "Classical (Waite / Gray)", desc: "The Pictorial Key tradition: traditional meanings, upright and reversed, read plainly against the positions.",
    intro: q => `A classical reading${q ? ` on the question: “${q}”` : ""}. Each card is read by its traditional meaning in its position.`,
    frame: (c, rev) => rev ? `Reversed, the card's force is blocked, delayed or turned inward.` : `Upright, the card's force is direct and available.`,
    close: "Take the cards as a description of forces, not a verdict. The outcome card shows a tendency that your own action can still turn." },
  { key: "psych", name: "Psychological (Pollack / Greer)", desc: "The cards as a mirror of the psyche: each one asks a question of you rather than predicting an event.",
    intro: q => `A psychological reading${q ? ` around “${q}”` : ""}. Each card is an image of something in you; read it as a question, not a verdict.`,
    frame: (c, rev) => rev ? `Reversed: this energy is held inside, resisted, or not yet conscious. Ask what you are refusing to see in it.` : `Upright: this energy is active and conscious. Ask how you are living it out.`,
    close: "Close by choosing one card to carry for the week and asking it, each morning, what it wants from you. Write what comes." },
  { key: "qabalah", name: "Qabalistic (Golden Dawn / Crowley)", desc: "The cards as the Tree: trumps on their paths, pips on their Sephiroth in the four Worlds, with elemental dignities between neighbours.",
    intro: q => `A Qabalistic reading${q ? ` on “${q}”` : ""}. Trumps are read as paths, pips as Sephiroth in their World; neighbouring cards strengthen or weaken one another by element.`,
    frame: (c, rev) => c.kind === "major" ? `Path ${c.path} of the Tree.` : `${c.element} in ${c.seph[0].toUpperCase() + c.seph.slice(1)}, in the World of ${c.world}${c.gd ? `; ${c.gd}` : ""}.`,
    close: "Count the Worlds: many Wands and the matter is a question of will; many Cups, of feeling; Swords, of mind; Pentacles, of what is already manifest. Majors mark where the paths of fate cross the matter." },
  { key: "fortune", name: "Fortune-telling (Romani / Etteilla)", desc: "The old predictive style: events, people and timing, said plainly, as at the fair.",
    intro: q => `A fortune-telling reading${q ? ` for “${q}”` : ""}. The cards are read for events, people and timing, as the old readers read them.`,
    frame: (c, rev) => c.kind === "court" ? `A person: ${c.name.includes("King") ? "a mature man or a figure of authority" : c.name.includes("Queen") ? "a mature woman or a figure of care" : c.name.includes("Knight") ? "a young man or a messenger in motion" : "a young person, a child, or a message"}${rev ? ", unreliable or opposed" : ""}.` : rev ? `Expect delay or the opposite of the card's promise.` : `Expect the event the card names.`,
    timing: c => c.kind === "major" ? "a turning point whose time is not fixed" : ({ wands: "days to a few weeks", swords: "weeks", cups: "weeks to months", pentacles: "months to a year" })[c.suit],
    close: "Timing by suit is a convention, not a law: Wands and Swords move fast, Cups and Pentacles slowly. A Major Arcanum in the outcome means the matter is larger than the question." },
  { key: "coach", name: "Counsel (advice-centred)", desc: "Every card read as advice: what to do, what to stop, what to watch.",
    intro: q => `A counsel reading${q ? ` for “${q}”` : ""}. Each card is turned into advice.`,
    frame: (c, rev) => rev ? `Counsel: what this card names is being resisted or overdone. Ease it.` : `Counsel: lean into what this card names.`,
    close: "End with one action you will take this week from the advice card, and write it where you will see it." },
];
export const STYLE_BY_KEY = Object.fromEntries(STYLES.map(s => [s.key, s]));

/* ─── elemental dignities (Book T): same element strengthens; Fire–Water and Air–Earth weaken ─── */
const ENEMIES = { Fire: "Water", Water: "Fire", Air: "Earth", Earth: "Air" };
const FRIENDS = { Fire: "Air", Air: "Fire", Water: "Earth", Earth: "Water" };
function dignity(a, b) {
  if (!a.element || !b.element) return null;
  if (a.element === b.element) return "strengthen each other (same element)";
  if (ENEMIES[a.element] === b.element) return "weaken each other (contrary elements)";
  if (FRIENDS[a.element] === b.element) return "are friendly (allied elements)";
  return "are neutral to each other";
}

/* ─── interpretation ───────────────────────────────────────────────────────── */
export function interpret({ spreadKey, styleKey, question, draws, custom }) {
  const spread = custom || SPREAD_BY_KEY[spreadKey], style = STYLE_BY_KEY[styleKey] || STYLES[0];
  const cards = draws.map(d => ({ ...CARD_BY_ID[d.id], rev: !!d.rev }));
  const out = [];
  out.push({ h: spread.name, p: style.intro(question) });
  // per position
  cards.forEach((c, i) => {
    const [pname, pmean] = spread.positions[i] || [`Card ${i + 1}`, ""];
    const meaning = c.rev ? c.reversed : c.upright;
    let text = `${meaning} ${style.frame(c, c.rev)}`;
    if (style.key === "fortune") text += ` Timing: ${style.timing(c)}.`;
    if (style.key === "qabalah" && c.kind === "major") text += ` ${c.title}.`;
    if (style.key === "psych" && c.kind === "major") text += ` ${c.secret}`;
    if (spread.key === "yesno") text = `${c.rev ? "The leaning is no, or not yet." : "The leaning is yes."} ${c.kind === "major" ? "A Major Arcanum: the answer is firm and the matter is larger than it looks." : ""} ${text}`;
    if (spread.key === "celtic" && i === 1) text += ` Read this card as what crosses the first: ${c.rev ? "the obstacle is in retreat or turned inward" : "a real force to be met"}.`;
    out.push({ pos: pname, posMeaning: pmean, card: c, p: text });
  });
  // dignities between neighbours (for linear spreads)
  if (style.key === "qabalah" || cards.length <= 7) {
    const pairs = [];
    for (let i = 0; i < cards.length - 1; i++) { const d = dignity(cards[i], cards[i + 1]); if (d) pairs.push(`${cards[i].short} and ${cards[i + 1].short} ${d}`); }
    if (pairs.length) out.push({ h: "Between the cards", p: pairs.join("; ") + "." });
  }
  // synthesis
  const majors = cards.filter(c => c.kind === "major").length, courts = cards.filter(c => c.kind === "court").length, revs = cards.filter(c => c.rev).length;
  const suits = {}; cards.forEach(c => { if (c.suit) suits[c.suit] = (suits[c.suit] || 0) + 1; });
  const top = Object.entries(suits).sort((a, b) => b[1] - a[1])[0];
  const nums = {}; cards.forEach(c => { if (c.kind === "pip" || c.kind === "ace") nums[c.num] = (nums[c.num] || 0) + 1; });
  const repeated = Object.entries(nums).filter(([, n]) => n >= 2).map(([k]) => NUM[+k]);
  const syn = [];
  if (cards.length >= 3) {
    if (majors >= Math.ceil(cards.length / 2)) syn.push(`${majors} of ${cards.length} cards are Major Arcana: the matter is driven by forces larger than the everyday, and its timing is not in your hands. Attend to the lesson rather than the tactics.`);
    else if (majors === 0) syn.push("No Major Arcana: the matter is in the everyday and within your own reach; small actions decide it.");
    if (top && top[1] >= Math.ceil(cards.length / 2)) { const s = SUITS[top[0]]; syn.push(`${s.name} dominate (${top[1]} of ${cards.length}): the question is really about ${s.realm}, whatever it seemed to be about.`); }
    if (courts >= 2) syn.push(`${courts} court cards: other people are decisive here, or the matter turns on roles you and others are playing.`);
    if (revs >= Math.ceil(cards.length / 2)) syn.push(`${revs} reversals: much of the energy is blocked, delayed or internal. Expect the matter to resolve inwardly before it resolves outwardly.`);
    else if (revs === 0 && cards.length >= 5) syn.push("No reversals: the energies are direct and the situation is moving in the open.");
    if (repeated.length) syn.push(`Repeated numbers (${repeated.join(", ")}): the same stage of a process appears more than once; the matter is stuck at, or defined by, that stage.`);
    const names = cards.map(c => c.short);
    if (names.includes("The Tower") && names.includes("The Star")) syn.push("The Tower with The Star: a collapse followed by hope; what falls was ready to fall.");
    if (names.includes("Death") && names.includes("The Sun")) syn.push("Death with The Sun: an ending that is a rebirth.");
    if (names.includes("The Lovers") && names.includes("The Devil")) syn.push("The Lovers with The Devil: a bond and a bondage; ask which this is.");
    if (names.includes("The Moon") && cards.some(c => c.suit === "swords")) syn.push("The Moon with Swords: anxieties that are not what they seem; wait for daylight before deciding.");
  }
  if (spread.key === "celtic" && cards.length === 10) {
    const a = cards[0], o = cards[9], f = cards[5];
    syn.push(`The arc: from ${a.short}${a.rev ? " (reversed)" : ""} at the centre, through ${f.short}${f.rev ? " (reversed)" : ""} in the near future, to ${o.short}${o.rev ? " (reversed)" : ""} as the outcome. ${o.kind === "major" ? "The outcome is a Major Arcanum: decisive." : o.rev ? "A reversed outcome: the matter does not conclude as hoped unless the crossing card is met." : "An upright outcome: the tendency is clear."}`);
  }
  if (spread.key === "tree" && cards.length === 10) {
    const k = cards[0], m = cards[9], t = cards[5];
    syn.push(`From Kether (${k.short}) to Malkuth (${m.short}): what began as ${k.rev ? "a blocked ideal" : "an ideal"} manifests as ${m.rev ? "a delayed or diverted result" : "a concrete result"}, with ${t.short} at the heart in Tiphareth. Where the middle pillar cards (1, 6, 9, 10) agree, the matter flows; where they contradict, that is where to work.`);
  }
  if (syn.length) out.push({ h: "Reading the whole", p: syn.join(" ") });
  out.push({ h: "To close", p: style.close });
  return out;
}

/* plain text of an interpretation, for storage, export and the AI prompt */
export function interpretationText(blocks) {
  return blocks.map(b => b.card ? `${b.pos} — ${b.card.name}${b.card.rev ? " (reversed)" : ""}: ${b.p}` : `${b.h ? b.h + ". " : ""}${b.p}`).join("\n\n");
}

/* prompt for an optional deeper reading by Claude */
export function aiPrompt({ spreadKey, styleKey, question, draws, blocks }) {
  const spread = SPREAD_BY_KEY[spreadKey], style = STYLE_BY_KEY[styleKey];
  const lines = draws.map((d, i) => { const c = CARD_BY_ID[d.id]; return `${i + 1}. ${spread.positions[i][0]} (${spread.positions[i][1]}): ${c.name}${d.rev ? ", reversed" : ""}`; });
  return `You are an experienced tarot reader working in the ${style.name} style: ${style.desc}
Spread: ${spread.name}. ${spread.desc}
Question: ${question || "(no question stated; a general reading)"}
Cards drawn:
${lines.join("\n")}

The app's own position-by-position notes:
${interpretationText(blocks)}

Give a reading of about 400 words: read each card in its position, then the cards in relation to each other, then the whole. Be concrete and honest; name tensions; end with one piece of practical advice. Do not claim certainty about the future; speak of tendencies.`;
}

/* ─── larger spreads ───────────────────────────────────────────────────────── */
const GRAND_THEMES = [["The querent", "your own state, character and strength in the matter"], ["Home and family", "the domestic sphere and those nearest you"], ["Hopes and fears", "what you wish for and dread, often the same thing"], ["What you expect", "the outcome you are counting on, rightly or wrongly"], ["What you do not expect", "the unlooked-for factor"], ["The near future", "the next weeks"], ["The far future", "the outcome, months ahead"]];
SPREADS.push(
  { key: "grand", name: "Grand Spread (21 cards)", group: "Full readings", cards: 21, desc: "The fortune-tellers' great spread: seven themes, three cards each, read across as past, present and future of that theme. The fullest reading the deck gives; allow an hour.",
    positions: GRAND_THEMES.flatMap(([t, m]) => [["Past", "Present", "Future"].map((w, i) => [`${t} · ${w}`, `${m}: ${["what has been", "what is", "what comes"][i]}.`])]).flat(),
    columns: 3, themes: GRAND_THEMES.map(t => t[0]) },
  { key: "astro", name: "Astrological houses (13 cards)", group: "Full readings", cards: 13, desc: "Twelve cards for the twelve houses of life around a significator for the querent: the year, or the whole situation, mapped house by house.",
    positions: [["Significator", "You, at the centre."], ["1st house", "Self, body, how you meet the world."], ["2nd house", "Money, possessions, what you value."], ["3rd house", "Communication, siblings, short journeys, study."], ["4th house", "Home, family, roots, the end of the matter."], ["5th house", "Creativity, children, romance, pleasure."], ["6th house", "Work, health, service, daily routine."], ["7th house", "Partnership, marriage, open rivals."], ["8th house", "Shared resources, sex, death and rebirth, inheritance."], ["9th house", "Philosophy, travel, higher learning, faith."], ["10th house", "Career, reputation, public standing."], ["11th house", "Friends, groups, hopes, the future."], ["12th house", "The hidden, the unconscious, secret enemies, retreat."]] },
);
SPREAD_BY_KEY.grand = SPREADS.find(s => s.key === "grand"); SPREAD_BY_KEY.astro = SPREADS.find(s => s.key === "astro");

/* ─── who is this card, as a person ──────────────────────────────────────── */
const SUIT_PERSON = { wands: "fiery, energetic, enterprising, often fair or ruddy in the old descriptions; drawn to action, business, sport, leadership", cups: "warm, emotional, artistic or caring, fair in the old descriptions; drawn to love, the arts, healing, hospitality", swords: "quick, articulate, analytical, sometimes sharp, dark in the old descriptions; drawn to law, writing, medicine, argument", pentacles: "practical, steady, patient, dark-complexioned in the old descriptions; drawn to money, land, craft, the body, food, management" };
const RANK_PERSON = { 11: "a young person, student or child, or a message or new beginning in the suit's matter; sometimes the querent's own youthful side", 12: "a young adult or someone in motion: arriving, leaving, pursuing; or an event coming fast", 13: "a mature woman, or a person of either sex who holds, nurtures and manages the suit's matter; often a mother, partner, boss or mentor", 14: "a mature man, or a person of authority and mastery in the suit's matter; often a father, husband, employer, official or expert" };
const MAJOR_PERSON = { 0: "not usually a person, but if so: an innocent, a free spirit, someone starting over", 1: "a skilled, persuasive person: a professional, salesman, magician, or someone who makes things happen", 2: "a wise, reserved woman; a keeper of secrets; a counsellor or a mother figure in her silent aspect", 3: "a mother, a pregnant or creative woman, an abundant and generous figure", 4: "a father, boss, official or protector; a man of structure and authority", 5: "a teacher, priest, counsellor, doctor or institution; a conventional adviser", 6: "a lover or a couple; a choice between people", 7: "a driven, victorious person in control of opposing forces; a traveller", 8: "a gentle, strong person who tames by patience; often a woman", 9: "an older mentor, a solitary; a wise guide who withdraws", 10: "no person: fortune itself; or someone whose circumstances turn fast", 11: "a judge, lawyer, mediator; a fair and exacting person", 12: "a person suspended, waiting, sacrificing; a martyr or a visionary", 13: "no person: an ending; occasionally someone who brings radical change", 14: "a healer, a mediator, a moderate and patient person; a guardian", 15: "a tempter, a manipulator, an addict, or someone bound by matter; also the querent's own shadow", 16: "no person: a shock; occasionally a destroyer of false structures", 17: "a hopeful, inspiring young woman or muse; a healer", 18: "a deceiver or a dreamer; a mother in her hidden, anxious aspect; someone confused", 19: "a child, a joyful and open person, a success", 20: "a judge in the final sense; an awakener; someone who calls you to account", 21: "no person: completion; occasionally a cosmopolitan, accomplished figure" };
export function whoIs(c, ctx = {}) {
  const pos = ctx.pos ? ` in the position “${ctx.pos}”` : "";
  if (c.kind === "court") {
    const self = c.num === 13 || c.num === 14 ? "It can also be you: the part of you that must take this role." : "It can also be a situation arriving, or your own younger self.";
    const femmasc = c.num === 13 ? "Traditionally a woman, but read the role, not the sex." : c.num === 14 ? "Traditionally a man, but read the role, not the sex." : "";
    return `${c.name}${pos}: ${RANK_PERSON[c.num]}. By suit, ${SUIT_PERSON[c.suit]}. ${femmasc} ${c.rev ? "Reversed, this person is absent, opposed, immature in the suit's gift, or misusing it." : "Upright, this person is present and acting in character."} ${self} Ask: who in my life is ${c.num >= 13 ? "the steady " + c.suitName.toLowerCase() + "-keeper" : "bringing " + c.suitName.toLowerCase() + " energy"} right now? The first name that comes is usually right.`;
  }
  if (c.kind === "major") return `${c.name}${pos}: ${MAJOR_PERSON[c.num]}. ${c.rev ? "Reversed, this figure's influence is withdrawn, distorted or internal." : ""} A trump is first a force and only second a person; if someone comes to mind, they are carrying the force for you.`;
  return `${c.name}${pos} is not a person but a condition: ${c.rev ? c.reversed : c.upright} If it points to anyone, it is to someone in the ${c.suitName.toLowerCase()} matters of your life (${SUITS[c.suit].realm}), at the stage the number names: ${c.num === 1 ? "a beginning" : c.num <= 3 ? "early and forming" : c.num <= 6 ? "established and in play" : c.num <= 9 ? "tested and maturing" : "complete or ending"}.`;
}

/* ─── what impact is this card having here ───────────────────────────────── */
const WEIGHT = { celtic: { 0: "the centre of the whole reading", 1: "the crossing: the force every other card is measured against", 5: "the next thing to arrive", 9: "the outcome: it colours everything before it" }, tree: { 0: "the root in Kether: the spiritual source of the matter", 5: "Tiphareth, the heart: the card everything balances on", 9: "Malkuth: what actually manifests" }, ppf: { 1: "the present: the card you are living now", 2: "the tendency" }, sao: { 1: "the counsel: the hinge of the spread" } };
export function impactOf(c, i, draws, spread, question = "") {
  const cards = draws.map(d => ({ ...CARD_BY_ID[d.id], rev: d.rev }));
  const parts = [];
  const w = WEIGHT[spread.key]?.[i]; parts.push(w ? `This card sits at ${w}.` : `This card speaks to “${spread.positions[i][0]}”: ${spread.positions[i][1]}`);
  parts.push(c.kind === "major" ? "As a Major Arcanum it outweighs the cards around it: it names a force, not an event, and it will not be argued with." : c.kind === "court" ? "As a court card its impact comes through a person or a role being played." : c.kind === "ace" ? "As an Ace it is a seed: small now, decisive later." : `As a pip it is a passing condition, strong in proportion to its number (${c.num} of 10).`);
  const nb = [];
  if (i > 0) { const d = dignity(cards[i - 1], c); if (d) nb.push(`with ${cards[i - 1].short} before it, the two ${d}`); }
  if (i < cards.length - 1) { const d = dignity(c, cards[i + 1]); if (d) nb.push(`with ${cards[i + 1].short} after it, the two ${d}`); }
  if (nb.length) parts.push(nb.join("; ") + ".");
  if (c.rev) parts.push("Reversed, its impact is felt inwardly, late, or as resistance rather than as an event.");
  const q = question.toLowerCase();
  const topic = /money|job|work|career|pay|business|house|home|health|body/.test(q) ? "pentacles" : /love|relationship|partner|marriage|feel|heart|family/.test(q) ? "cups" : /decide|think|study|legal|truth|argue|conflict|move/.test(q) ? "swords" : /start|project|passion|energy|creative|ambition/.test(q) ? "wands" : null;
  if (topic && c.suit) parts.push(c.suit === topic ? `Its suit matches the matter of your question (${SUITS[topic].realm}): a direct impact.` : `Its suit (${c.suitName}) is not the suit of your question: it bears on the matter from the side, through ${SUITS[c.suit].realm}.`);
  const same = cards.filter(x => x.suit && x.suit === c.suit).length;
  if (same >= 3) parts.push(`${same} ${c.suitName} in the spread: this card is part of the reading's dominant current.`);
  return parts.join(" ");
}

/* ─── timing, advice, the hidden side ─────────────────────────────────────── */
export function whenIs(c) {
  if (c.kind === "major") return `${c.name} is a turning point rather than a date: it comes when its lesson is ready to be met${c.rev ? ", and reversed it is delayed by resistance" : ""}. The old readers gave the trumps no season.`;
  const season = { wands: "spring, or the fire signs Aries, Leo, Sagittarius", cups: "summer, or the water signs Cancer, Scorpio, Pisces", swords: "autumn, or the air signs Libra, Aquarius, Gemini", pentacles: "winter, or the earth signs Capricorn, Taurus, Virgo" }[c.suit];
  const speed = { wands: "days to a few weeks", swords: "weeks", cups: "weeks to months", pentacles: "months to a year" }[c.suit];
  return `${c.name}: by suit, ${speed}; by season, ${season}${c.kind === "pip" ? `; by number, about ${c.num} units of that measure` : ""}. ${c.rev ? "Reversed, slower than that, or not until something inward shifts." : ""} These are conventions the readers used, not laws; the cards describe conditions better than calendars.`;
}
export function adviceOf(c, pos) {
  const base = c.rev ? `The reversed ${c.name} asks you to notice where this energy is blocked or overdone and to ease it: ${c.reversed.toLowerCase()}` : `The ${c.name} asks you to lean into what it names: ${c.upright.toLowerCase()}`;
  const by = c.kind === "major" ? " Do not try to manage this one; cooperate with it." : c.kind === "court" ? " Either become this figure for a while, or seek them out." : c.suit === "wands" ? " Act." : c.suit === "cups" ? " Feel it fully before deciding." : c.suit === "swords" ? " Name the truth plainly, first to yourself." : " Do the small practical thing today.";
  return `${base}${by}${pos ? ` In the position “${pos}” this is the counsel for that part of the matter.` : ""}`;
}
export function hiddenIn(c) {
  if (c.kind === "major") return c.secret;
  const shadow = c.rev ? c.upright : c.reversed;
  return `Every pip carries its opposite. Behind the ${c.name}${c.rev ? " reversed" : ""} lies its other face: ${shadow.toLowerCase()} In the Rider–Waite picture, look at what the figure is not looking at; that is usually where the hidden thing is.`;
}

/* ─── a clarifier read against the card it clarifies ─────────────────────── */
export function clarify(target, clar, question = "") {
  const d = dignity(target, clar);
  const rel = clar.kind === "major" ? "A trump as clarifier: the answer is larger than the card it clarifies, and final." : d ? `The two ${d}.` : "";
  const sense = clar.rev ? `${clar.name} reversed clarifies by what is held back: ${clar.reversed}` : `${clar.name} clarifies: ${clar.upright}`;
  return `${question ? `To “${question}”: ` : ""}${sense} ${rel} Read it as a sentence: ${target.short}${target.rev ? " reversed" : ""}, because of / by way of ${clar.short}${clar.rev ? " reversed" : ""}.`;
}

/* ─── route a free question about a card or the reading ─────────────────── */
export function answerAbout(q, c, i, draws, spread, question) {
  const t = (q || "").toLowerCase();
  if (!c) {
    const cards = draws.map(d => ({ ...CARD_BY_ID[d.id], rev: d.rev }));
    const people = cards.filter(x => x.kind === "court");
    if (/who/.test(t)) return people.length ? people.map((p, k) => whoIs(p, { pos: spread.positions[draws.findIndex(d => d.id === p.id)][0] })).join("\n\n") : "No court cards: the reading is about conditions and your own choices more than about other people. The trumps, if any, are forces rather than persons.";
    if (/when|how long|time/.test(t)) return cards.map((x, k) => `${spread.positions[k][0]}: ${whenIs(x)}`).join("\n\n");
    if (/should|what (do|can|must) i|advice|advise/.test(t)) { const last = cards[cards.length - 1]; return `Taking the spread as counsel: ${cards.map((x, k) => adviceOf(x, spread.positions[k][0])).join(" ")}`; }
    return "Ask about one card for a precise answer: who it is, what impact it has, when, what it asks, what is hidden in it. For a question the spread does not cover, draw a clarifier and let the deck answer, or choose a card you feel drawn to.";
  }
  const pos = spread.positions[i][0];
  if (/who|person|someone|man|woman|he |she /.test(t)) return whoIs(c, { pos });
  if (/impact|affect|effect|influenc|why is it|role|weigh|matter/.test(t)) return impactOf(c, i, draws, spread, question);
  if (/when|how long|time|soon|date/.test(t)) return whenIs(c);
  if (/should|what (do|can|must) i|advice|advise|how do i|what to do/.test(t)) return adviceOf(c, pos);
  if (/hidden|secret|reversed|shadow|really mean|behind|underneath/.test(t)) return hiddenIn(c);
  if (/mean|what is|explain|tell me/.test(t)) return `${c.name}${c.rev ? " reversed" : ""} in “${pos}” (${spread.positions[i][1]}): ${c.rev ? c.reversed : c.upright} ${impactOf(c, i, draws, spread, question)}`;
  return `The question does not fit a pattern the engine knows. Here is the card every way at once. Meaning: ${c.rev ? c.reversed : c.upright} Impact: ${impactOf(c, i, draws, spread, question)} Counsel: ${adviceOf(c, pos)} If this does not answer it, draw a clarifier for this card with your question in mind.`;
}
export const ASK_KINDS = [["who", "Who is this?"], ["impact", "What impact is it having?"], ["when", "When?"], ["advice", "What does it ask of me?"], ["hidden", "What is hidden in it?"], ["free", "Ask in your own words"]];
export function askKind(kind, c, i, draws, spread, question) {
  const pos = spread.positions[i][0];
  return kind === "who" ? whoIs(c, { pos }) : kind === "impact" ? impactOf(c, i, draws, spread, question) : kind === "when" ? whenIs(c) : kind === "advice" ? adviceOf(c, pos) : hiddenIn(c);
}

/* ─── investigating one card with extra cards ────────────────────────────── */
export const INVESTIGATIONS = [
  { key: "explain", name: "Explain (1 card)", cards: 1, desc: "One card that says what this card means here, in plain terms.",
    positions: [["What it means here", "the card's meaning in this position, restated by the deck"]] },
  { key: "expand", name: "Expand (3 cards)", cards: 3, desc: "Beneath, within and beyond: where the card comes from, how it is showing itself, and where it leads.",
    positions: [["Beneath it", "the root: what brought this card into the spread"], ["Within it", "how the card is showing itself now, in life"], ["Beyond it", "where the card leads if it runs its course"]] },
  { key: "deeper", name: "Go deeper (5 cards)", cards: 5, desc: "Root cause, hidden influence, who or what carries it, what opposes it, and how it resolves.",
    positions: [["Root cause", "why this card is in the reading at all"], ["Hidden influence", "what works on it unseen"], ["Who or what carries it", "the person, habit or circumstance through which it acts"], ["What opposes it", "what resists or limits the card"], ["Resolution", "how the card's matter is resolved or integrated"]] },
];
export const INV_BY_KEY = Object.fromEntries(INVESTIGATIONS.map(x => [x.key, x]));

export function investigate(target, tpos, inv, extra, question = "") {
  const cards = extra.map(d => ({ ...CARD_BY_ID[d.id], rev: !!d.rev }));
  const blocks = cards.map((c, k) => {
    const [pname, pmean] = inv.positions[k];
    const d = dignity(target, c);
    const meaning = c.rev ? c.reversed : c.upright;
    let p = `${meaning} As “${pname}” of ${target.short}${target.rev ? " reversed" : ""} (${pmean}): `;
    p += k === 0 && inv.key === "explain" ? `the deck restates the card as ${c.short}${c.rev ? " reversed" : ""}; read the two together as one sentence.` :
      pname === "Beneath it" || pname === "Root cause" ? `the ${target.short} grew from this.` :
      pname === "Within it" ? `this is how the ${target.short} is being lived day to day.` :
      pname === "Beyond it" || pname === "Resolution" ? `this is where the ${target.short} tends.` :
      pname === "Hidden influence" ? `look for this where you have not been looking.` :
      pname === "Who or what carries it" ? (c.kind === "court" ? `a person: ${whoIs(c).split(": ")[1].split(". ")[0]}.` : `not a person but a circumstance or habit.`) :
      `this stands against the ${target.short}; it must be met, not avoided.`;
    if (d) p += ` ${c.short} and ${target.short} ${d}.`;
    if (c.kind === "major") p += " A trump here: this part of the card's story is not negotiable.";
    return { pos: pname, posMeaning: pmean, card: c, p };
  });
  // synthesis across the extra cards
  const syn = [];
  const majors = cards.filter(c => c.kind === "major").length, revs = cards.filter(c => c.rev).length;
  const suits = {}; cards.forEach(c => { if (c.suit) suits[c.suit] = (suits[c.suit] || 0) + 1; });
  const top = Object.entries(suits).sort((a, b) => b[1] - a[1])[0];
  if (cards.length >= 3) {
    if (majors >= 2) syn.push("Two or more trumps around one card: this card is a hinge of the whole reading; give it the most weight.");
    if (top && top[1] >= 2) syn.push(`The ${target.short}'s matter is really about ${SUITS[top[0]].realm} (${top[1]} ${SUITS[top[0]].name}).`);
    if (revs >= Math.ceil(cards.length / 2)) syn.push("Mostly reversed: the card's story is unfolding inwardly or is being resisted; expect it to show in mood before it shows in events.");
    const strong = cards.filter(c => dignity(target, c)?.startsWith("strengthen")).length, weak = cards.filter(c => dignity(target, c)?.startsWith("weaken")).length;
    if (strong > weak) syn.push(`The extra cards mostly strengthen the ${target.short}: take its meaning at full force.`);
    else if (weak > strong) syn.push(`The extra cards mostly weaken the ${target.short}: its meaning is softened, delayed or divided.`);
  }
  const sentence = `${target.short}${target.rev ? " reversed" : ""} in “${tpos}”, ${inv.positions.map((p, k) => `${p[0].toLowerCase()} ${cards[k].short}${cards[k].rev ? " reversed" : ""}`).join(", ")}.`;
  syn.push(`Read as one sentence: ${sentence}`);
  if (question) syn.push(`Against the question “${question}”, ask which of these ${cards.length === 1 ? "two cards" : "cards"} you recognised at once; that is the live one.`);
  return { blocks, summary: syn.join(" "), sentence };
}

/* ─── what the Rider–Waite picture shows, in a line, for narrative readings ─── */
export const IMAGERY = {
  m00: "a youth steps toward the cliff edge with a white rose and a small dog, the sun behind", m01: "a figure stands at a table of cup, wand, sword and pentacle, one hand to heaven and one to earth", m02: "a veiled woman sits between a black and a white pillar with a scroll on her lap and the moon at her feet",
  m03: "a crowned woman reclines in a field of wheat beside a stream, a shield with the sign of Venus at her side", m04: "a bearded king sits on a stone throne carved with rams, holding orb and sceptre", m05: "a priest raises his hand in blessing between two pillars, two monks kneeling, crossed keys at his feet",
  m06: "a man and a woman stand beneath an angel with the sun, a tree of flame and a tree of fruit behind them", m07: "a crowned charioteer stands in a stone chariot drawn by a black and a white sphinx", m08: "a woman gently closes a lion's mouth, a lemniscate above her head",
  m09: "an old hooded man stands on a mountain holding up a lantern", m10: "a great wheel turns in the sky with a sphinx on top and creatures rising and falling", m11: "a crowned figure sits between pillars holding a raised sword and a pair of scales",
  m12: "a man hangs by one foot from a living tree, serene, with a halo", m13: "a skeleton in armour rides a white horse while a king lies fallen and the sun rises between two towers", m14: "an angel pours water between two cups, one foot on land and one in the stream",
  m15: "a horned figure squats on a black cube above a chained man and woman", m16: "lightning strikes a tower on a crag; its crown falls and two figures leap", m17: "a naked woman kneels pouring water onto land and pool beneath a great star and seven small ones",
  m18: "a moon with a face looks down on a path between two towers, a dog and a wolf howling, a crayfish climbing from a pool", m19: "a child rides a white horse beneath a huge sun, sunflowers over a wall", m20: "an angel sounds a trumpet and the dead rise from their coffins with open arms",
  m21: "a dancing figure within a laurel wreath, the four creatures at the corners",
  w01: "a hand from a cloud offers a sprouting wand", w02: "a man holds a globe and looks out from a castle wall over the sea", w03: "a figure watches three ships from a cliff", w04: "four garlanded wands before a castle, figures dancing", w05: "five youths brandish staves in a mock fight", w06: "a laurelled rider passes through a cheering crowd", w07: "a man on a height holds off six staves from below", w08: "eight wands fly through open sky", w09: "a bandaged man leans on his staff, guarding eight behind him", w10: "a man bent under ten staves walks toward a town",
  w11: "a youth in a desert studies the staff he holds", w12: "a knight charges on a rearing horse through a desert", w13: "a queen enthroned holds a staff and a sunflower, a black cat at her feet", w14: "a king on a throne of lions and salamanders holds a flowering staff",
  c01: "a hand offers an overflowing cup, a dove descending", c02: "a man and a woman pledge cups beneath a caduceus and winged lion", c03: "three women raise cups in a dance amid fruit", c04: "a youth sits beneath a tree ignoring a cup offered from a cloud", c05: "a cloaked figure mourns three spilled cups while two stand behind", c06: "a child offers a cup of flowers to a smaller child in a garden", c07: "a figure gazes at seven cups of visions in the clouds", c08: "a man walks away from eight cups toward the mountains under a moon", c09: "a contented man sits before nine cups on a curved shelf", c10: "a family rejoices beneath a rainbow of ten cups",
  c11: "a youth regards a fish rising from his cup", c12: "a knight rides slowly with a cup held out before him", c13: "a queen on a throne by the sea contemplates an ornate covered cup", c14: "a king on a throne floating on the sea holds a cup and a sceptre",
  s01: "a hand holds up a crowned sword", s02: "a blindfolded woman holds two crossed swords before the sea", s03: "three swords pierce a heart under rain", s04: "a knight lies in effigy on a tomb with three swords on the wall and one beneath", s05: "a man gathers swords while two others walk away defeated", s06: "a ferryman carries a woman and child across water with six swords in the boat", s07: "a man sneaks away from a camp carrying five swords", s08: "a bound, blindfolded woman stands among eight swords", s09: "a figure sits up in bed in despair, nine swords on the wall", s10: "a man lies face down with ten swords in his back as dawn breaks",
  s11: "a youth holds a sword upright on a windy height", s12: "a knight charges at full gallop with sword raised", s13: "a stern queen enthroned holds a sword upright among clouds", s14: "a king enthroned holds a sword, butterflies carved behind him",
  p01: "a hand offers a pentacle above a garden with a path to the mountains", p02: "a youth dances juggling two pentacles in a lemniscate, ships on rough sea behind", p03: "a craftsman at work in a cathedral consults with a monk and an architect", p04: "a crowned man clutches a pentacle to his chest with one under each foot and one on his head", p05: "two beggars pass a lit church window in the snow", p06: "a merchant weighs coins and gives to two beggars", p07: "a farmer leans on his hoe looking at seven pentacles on a vine", p08: "an apprentice carves pentacles one by one at a bench", p09: "a woman in a vineyard with a falcon on her glove", p10: "an old man with dogs sits by a family under an archway of ten pentacles",
  p11: "a youth gazes at the pentacle he holds up in a field", p12: "a knight sits still on a black horse holding a pentacle", p13: "a queen in a garden of roses looks down at the pentacle in her lap, a rabbit nearby", p14: "a king on a throne of bulls holds a pentacle amid vines",
};

/* ─── relations between the cards: neighbours, the Book T triad, the spread's own pairs ─── */
const PAIRS = { celtic: [[0, 1, "what crosses the heart of the matter"], [2, 4, "foundation and crown: what is beneath against what is aimed at"], [3, 5, "what is leaving against what is coming"], [6, 7, "how you see yourself against how others see it"], [8, 9, "hopes and fears against the outcome"]],
  tree: [[1, 2, "force and form (Chokmah and Binah)"], [3, 4, "mercy and severity (Chesed and Geburah)"], [6, 7, "feeling and thought (Netzach and Hod)"], [0, 9, "the root and what manifests (Kether and Malkuth)"]],
  relationship: [[0, 1, "you and the other"], [2, 3, "the bond and its challenge"]], decision: [[1, 2, "road A against road B"]], ppf: [[0, 2, "where it came from against where it goes"]], sao: [[0, 2, "the situation against the outcome"]] };
export function relations(draws, spread) {
  const cards = draws.map(d => ({ ...CARD_BY_ID[d.id], rev: !!d.rev }));
  const out = [];
  // Book T triads: a card flanked by two is read as modified by both
  if (cards.length >= 3) for (let i = 1; i < cards.length - 1; i++) {
    const L = dignity(cards[i - 1], cards[i]), R = dignity(cards[i], cards[i + 1]);
    if (!L || !R) continue;
    const s = [L, R].filter(x => x.startsWith("strengthen")).length, w = [L, R].filter(x => x.startsWith("weaken")).length;
    if (s === 2) out.push(`${cards[i].short} is flanked by its own element on both sides (${cards[i - 1].short}, ${cards[i + 1].short}): read it at full strength; it dominates its part of the spread.`);
    else if (w === 2) out.push(`${cards[i].short} is flanked by contrary elements on both sides (${cards[i - 1].short}, ${cards[i + 1].short}): its force is largely cancelled; what it names is present but cannot act.`);
    else if (s === 1 && w === 1) out.push(`${cards[i].short} is strengthened on one side and weakened on the other: a card in tension, pulled between ${cards[i - 1].short} and ${cards[i + 1].short}.`);
  }
  for (const [a, b, label] of PAIRS[spread.key] || []) {
    if (!cards[a] || !cards[b]) continue;
    const d = dignity(cards[a], cards[b]);
    const both = cards[a].kind === "major" && cards[b].kind === "major";
    out.push(`${label[0].toUpperCase() + label.slice(1)}: ${cards[a].short}${cards[a].rev ? " reversed" : ""} against ${cards[b].short}${cards[b].rev ? " reversed" : ""}${d ? `; the two ${d}` : both ? "; two trumps face each other, so this axis is where the reading turns" : ""}${cards[a].rev !== cards[b].rev ? "; one upright and one reversed, so the pair is out of step" : ""}.`);
  }
  // mirrored pairs: same number or same rank
  for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
    const a = cards[i], b = cards[j];
    if (a.suit && b.suit && a.num === b.num && a.kind !== "court") out.push(`${a.short} and ${b.short} share a number: the same stage is being lived in two matters at once (${SUITS[a.suit].realm}; ${SUITS[b.suit].realm}).`);
    if (a.kind === "court" && b.kind === "court" && a.num === b.num) out.push(`Two ${NUM[a.num]}s: two people of the same standing, or one person seen in two lights.`);
  }
  return out;
}

/* ─── a narrative reading: the whole in flowing prose, second person ─── */
export function narrative({ spreadKey, styleKey, question, draws, custom }) {
  const spread = custom || SPREAD_BY_KEY[spreadKey], style = STYLE_BY_KEY[styleKey] || STYLES[0];
  const cards = draws.map(d => ({ ...CARD_BY_ID[d.id], rev: !!d.rev }));
  const n = cards.length, majors = cards.filter(c => c.kind === "major"), revs = cards.filter(c => c.rev);
  const suits = {}; cards.forEach(c => { if (c.suit) suits[c.suit] = (suits[c.suit] || 0) + 1; });
  const top = Object.entries(suits).sort((a, b) => b[1] - a[1])[0];
  const paras = [];
  // opening
  const qText = question ? question.trim().replace(/[.]+$/, "") : "";
  paras.push(`${qText ? `You asked: “${qText}${/[?!]$/.test(qText) ? "" : "."}” ` : "You came without a stated question, so the cards speak to what most needs your attention. "}${n === 1 ? "One card answers." : `${n} cards fell for the ${spread.name}, and before reading them one by one it is worth seeing the shape of the whole.`} ${majors.length ? `${majors.length === 1 ? "One Major Arcanum" : majors.length + " of the Major Arcana"} ${majors.length === 1 ? "stands" : "stand"} in it (${majors.map(c => c.short).join(", ")}), so ${majors.length >= Math.ceil(n / 2) ? "this is a chapter of your life rather than an episode, and its timing is not entirely in your hands" : "there is one place where something larger than daily choice is at work"}. ` : "No trumps fell: this matter lives in the everyday and is yours to shape by ordinary action. "}${top && top[1] >= 2 ? `The ${SUITS[top[0]].name} run through it, which tells me that underneath the words of the question this is really about ${SUITS[top[0]].realm}. ` : ""}${revs.length >= Math.ceil(n / 2) && n > 1 ? "Most of the cards are reversed, and that matters: the energy here is turned inward, delayed, or being resisted, so expect the change to happen in you before it shows around you. " : ""}`.trim());
  // each card
  cards.forEach((c, i) => {
    const [pname, pmean] = spread.positions[i] || [`Card ${i + 1}`, ""];
    const img = IMAGERY[c.id] ? `In the picture, ${IMAGERY[c.id]}. ` : "";
    const meaning = c.rev ? c.reversed : c.upright;
    const voice = style.key === "psych" ? `Ask yourself where in you this lives right now.` : style.key === "coach" ? `${adviceOf(c, pname).split(". ").slice(0, 1).join(". ")}.` : style.key === "fortune" ? `Expect this to show ${style.timing(c)}.` : style.key === "qabalah" ? style.frame(c, c.rev) : style.key === "mystic" ? `Sit with the image a moment and notice what in you answers it; that answer is part of the reading.` : "";
    const nb = i > 0 ? (() => { const d = dignity(cards[i - 1], c); return d ? `It ${d.startsWith("strengthen") ? "takes strength from" : d.startsWith("weaken") ? "is held back by" : "sits easily beside"} the ${cards[i - 1].short} before it. ` : ""; })() : "";
    paras.push(`${i === 0 ? "" : i === n - 1 ? "Finally, " : ""}${pname[0].toUpperCase() + pname.slice(1)}: the ${c.name}${c.rev ? ", reversed" : ""}. ${img}Here, where the spread asks about ${pmean.replace(/\.$/, "").toLowerCase()}, ${c.rev ? "the reversed card tells me the usual gift of this card is blocked, delayed or turned inward: " : "it speaks plainly: "}${meaning.charAt(0).toLowerCase() + meaning.slice(1)} ${nb}${voice}`.trim());
  });
  // relations and whole
  const rel = relations(draws, spread);
  if (rel.length) paras.push(`Reading the cards against each other: ${rel.join(" ")}`);
  const blocks = interpret({ spreadKey, styleKey, question, draws, custom });
  const whole = blocks.find(b => b.h === "Reading the whole");
  if (whole) paras.push(whole.p);
  // closing
  const last = cards[n - 1], first = cards[0];
  const advice = adviceOf(spread.key === "sao" ? cards[1] : last, spread.positions[n - 1]?.[0]);
  paras.push(`If I were to put the whole reading in one breath: ${first.short}${first.rev ? " reversed" : ""} ${n > 1 ? `has brought you to ${last.short}${last.rev ? " reversed" : ""}` : "is the matter"}, and the cards are ${last.rev ? "asking for patience and inward work before anything outward is decided" : "pointing toward movement you can make"}. ${advice} ${style.key === "mystic" ? "Before you close, sit for a minute with the card you recognised most sharply and ask it, silently, what it wants of you this week; write the first answer that comes, however small." : "Hold this lightly: the cards show tendencies, and the one who read them can still change them."}`);
  return paras;
}

/* ─── a sixth style: intuitive and contemplative ─── */
STYLES.push({ key: "mystic", name: "Intuitive (contemplative)", desc: "The cards as a mirror for your own deeper knowing: slow, image-led, with prompts to sit with what you recognise. This is a way of reading, not a claim to see other worlds.",
  intro: q => `An intuitive reading${q ? ` on “${q}”` : ""}. Read slowly. The picture on each card is the first teacher; what rises in you as you look at it is the second.`,
  frame: (c, rev) => rev ? `Reversed: the card faces inward. Whatever it names is happening in the depths before it happens in the day.` : `Upright: the card faces you. Whatever it names is near the surface and can be worked with.`,
  close: "Choose the one card you recognised most sharply. Sit with its picture, breathe, and let it ask you a question rather than answer one. Write what comes. That is where the reading continues." });
STYLE_BY_KEY.mystic = STYLES[STYLES.length - 1];

/* ─── the reader persona for Claude, and the prompts ─── */
export const AI_SYSTEM = `You are a master tarot reader with thirty years at the table, in the lineage of Waite, Pollack and Greer, and you read for this one person as if they were sitting across from you. Your readings are warm, direct, specific and honest. You speak to "you", never about "the querent". You describe what is in each picture before you interpret it, you connect every card to the question as actually asked, and you read the cards against each other: neighbours, pairs across the spread, elemental dignities, repeated numbers, the balance of trumps and pips. You name tensions and do not flatter. You never claim certainty about the future; you speak of tendencies, and you end with one or two concrete things to do and one thing to watch for. You do not moralise, and you do not add disclaimers beyond a single honest sentence about tendency. Format: a short opening that restates the question and the shape of the spread; a paragraph per card headed by its position and name; a section "The cards together"; a section "What to do"; a closing line. No bullet lists inside the card paragraphs; prose.`;
export function aiPromptFull({ spreadKey, styleKey, question, draws, custom }) {
  const spread = custom || SPREAD_BY_KEY[spreadKey], style = STYLE_BY_KEY[styleKey];
  const lines = draws.map((d, i) => { const c = CARD_BY_ID[d.id]; const [pn, pm] = spread.positions[i] || [`Card ${i + 1}`, ""]; return `${i + 1}. ${pn} (${pm}): ${c.name}${d.rev ? ", REVERSED" : ""}${IMAGERY[c.id] ? ` — picture: ${IMAGERY[c.id]}` : ""}`; });
  const rel = relations(draws, spread);
  return `Style requested: ${style.name}. ${style.desc}
Spread: ${spread.name}. ${spread.desc || ""}
Question: ${question || "(none stated; a general reading on what most needs attention)"}
Cards, in the order laid:
${lines.join("\n")}
${rel.length ? `\nRelations the app has noticed (use what helps, ignore what doesn't):\n- ${rel.join("\n- ")}` : ""}

Give the full reading now, about 600 to 900 words.`;
}
/* ask Claude to identify real cards in a photograph */
export const IDENTIFY_PROMPT = `This photograph shows tarot cards laid out on a surface. Identify every card you can see. For each card give its standard name (e.g. "The Fool", "Three of Cups", "Queen of Pentacles"; use Wands, Cups, Swords and Pentacles for the suits even if the deck names them differently), whether it is reversed (upside down relative to the viewer), and its position in the layout as a row and column counted from the top left, plus its order reading left to right and top to bottom. If the deck is not Rider–Waite, identify by number, suit symbols and the figure. If a card is unclear, give your best guess and mark it uncertain.
Answer with JSON only, no prose, in this exact shape:
{"deck": "name or description of the deck", "cards": [{"order": 1, "name": "The Fool", "reversed": false, "row": 1, "col": 1, "uncertain": false}]}`;
