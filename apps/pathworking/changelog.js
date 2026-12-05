/* Pathworking — revision history.
   Newest first. Each entry: version, date, title, and items tagged
   feature | adjusted | fixed | content. Add a new entry at the top for every release. */

export const APP_VERSION = "1.8.0";

export const CHANGELOG = [
  { version: "1.8.0", date: "2026-12-05", title: "Readings in prose, real cards from a photo, card relations, an intuitive style",
    items: [
      { type: "feature", text: "Every reading now opens with the reading in prose: the shape of the whole, then each card described from its picture and read in its place and against its neighbour, the cards against each other, and a closing with one thing to do. Spoken, saved and exported." },
      { type: "feature", text: "Read real cards from a photograph: lay out your own deck, photograph it, and let Claude identify each card and its orientation (with your key) or enter them by hand; then read them in a named spread or simply as laid, with positions you name." },
      { type: "feature", text: "Relations between the cards: the Book T triad rule (a card flanked by allied or contrary elements), the pairs each spread sets against each other (what crosses the heart, foundation against crown, hopes and fears against the outcome, mercy against severity, and more), and mirrored numbers and ranks. Used in the prose, the notes and the Claude prompt." },
      { type: "feature", text: "A sixth style, Intuitive (contemplative): slow, image-led, ending with a card to sit with. Described honestly as a way of reading, not a claim to see other worlds." },
      { type: "adjusted", text: "The Claude reading now uses a master-reader persona and a fuller brief (pictures, positions, relations) and asks for a structured 600 to 900 word reading in the second person." },
      { type: "content", text: "A plain note in the method section: the app does not reach other dimensions, and no app can; what it offers is disciplined attention, which is where the traditions say insight arrives." },
    ] },
  { version: "1.7.1", date: "2026-12-04", title: "Investigate a card with extra cards",
    items: [
      { type: "feature", text: "Investigate any card in a reading by drawing extra cards about it: Explain (one card restating it), Expand (three: beneath it, within it, beyond it) or Go deeper (five: root cause, hidden influence, who or what carries it, what opposes it, resolution). Draw them by letting the deck choose, choosing face-down, or stopping a small shuffle." },
      { type: "feature", text: "Each extra card is read in its mini-position against the card it investigates, with elemental dignity; a synthesis follows (hinge cards, what the card's matter is really about, strengthened or weakened, read as one sentence). Investigations are spoken, kept with the reading, marked under the card, listed in their own section and exported." },
    ] },
  { version: "1.7.0", date: "2026-12-03", title: "Reading as you draw, asking the cards, opening the space, intuition",
    items: [
      { type: "feature", text: "Two larger spreads: the Grand Spread (21 cards, seven themes read as past, present and future) and the Astrological houses (13 cards)." },
      { type: "feature", text: "Three ways to draw: stop the shuffle, choose a card face-down from the spread deck, or let the deck choose. Reversal is decided at the instant of the draw." },
      { type: "feature", text: "Reading as the cards are drawn: each card is read in its position the moment it falls, with the voice if guidance is on, and you can ask about it before going on." },
      { type: "feature", text: "Ask about any card, during the draw or in a saved reading: who is this (a person profile for courts and trumps), what impact is it having here (position weight, neighbours by elemental dignity, reversal, relation to your question), when, what it asks of you, what is hidden in it, or a question in your own words. Ask the reading as a whole too. Answers are spoken and saved with the reading." },
      { type: "feature", text: "Clarifiers: let the deck choose a card to clarify another, or choose one face-down; it is read against the card it clarifies and kept with the reading." },
      { type: "feature", text: "Opening and closing the space, guided and timed by the voice: ground, cleanse the room, yourself, and the deck and device, call protection in one of four traditions (Spirit and guides, Qabalistic Cross, the four Archangels, Earth and the elements), open to insight, state the intention; and afterwards thanks, release, closing and grounding. The app notes whether the space is open." },
      { type: "content", text: "Developing intuition and the connection: the mechanism in eight practices (open the space, first impression before meaning, sense before you see, enter the card, one question asked once, check against life, discernment, daily contact), with sources." },
      { type: "feature", text: "Two tracked exercises: First impression (turn a card, record your impression, reveal, rate the match) and Sense the card (guess suit and orientation face-down, then turn it), with running scores against chance." },
    ] },
  { version: "1.6.0", date: "2026-12-02", title: "Rider–Waite deck, readings, and voice input",
    items: [
      { type: "feature", text: "The Rider–Waite–Smith deck (1909, public domain): all 78 card images, shown in the Tarot tab for meditation and on the door step of every pathworking." },
      { type: "feature", text: "Reading tab: thirteen spreads (one card, yes/no, three three-card spreads, Celtic Cross, Tree of Life, Horseshoe, Relationship, Decision, Shadow work, Before a pathworking, Year ahead) in five styles (Classical, Psychological, Qabalistic, Fortune-telling, Counsel). The deck shuffles and the cards pass under your hand; you stop it yourself to draw each card, with reversals decided at that instant." },
      { type: "feature", text: "Interpretation on the device: each card by its meaning, position and style; neighbours by elemental dignities; the whole by the readers' rules of thumb (Majors, dominant suit, court cards, reversals, repeated numbers, famous pairings); spread-specific arcs for the Celtic Cross and the Tree of Life. The Tree of Life spread lights each Sephirah on the model as its card is drawn." },
      { type: "feature", text: "Readings are saved. Add what actually happened as dated entries, mark each position as borne out, partly or not, and see accuracy per reading, overall, by spread and by style. Export a reading as text; read it aloud." },
      { type: "feature", text: "Voice to text: a microphone button on the question, the outcome diary, reading notes and the journal's long fields, using the browser's own speech recognition." },
      { type: "feature", text: "Optional deeper reading with Claude, using your own API key stored on the device." },
    ] },
  { version: "1.5.0", date: "2026-11-24", title: "The Middle Pillar, voice-guided",
    items: [
      { type: "feature", text: "Guide: a second practice, the Middle Pillar exercise after Ted Andrews' method in Simplified Magic. Ten steps: settle, charge each of the five centres (crown, throat, heart, sacrum, feet) by toning its Divine Name four times, join the pillar, circulate down the left and up the right, down the front and up the back, the fountain, absorb and ground." },
      { type: "feature", text: "Timed voice cues: with Voice guidance on, each step is read as it begins, then the voice tones each Name at the right moments (slowly, syllable by syllable) and counts the breaths of the circulations, so the exercise can be done with the eyes closed." },
      { type: "content", text: "A teaching section on the exercise: the five centres with their place in the body, the chakra each answers to, its colour, the Name with its pronunciation and meaning, what the charge feels like, Andrews' practice notes and cautions, and sources." },
      { type: "feature", text: "Journal: Middle Pillar sessions can be logged (pre-filled from the guide), listed, filtered and exported alongside pathworkings; the guide shows how many have been done and when." },
    ] },
  { version: "1.4.1", date: "2026-11-23", title: "Speak on tap",
    items: [
      { type: "feature", text: "Speak on tap: with the 🔊 switch in the top bar on (it is on by default), anything tapped says its name: Sephiroth and paths on the model or in the lists, the 72 Names, tarot cards, Worlds and Shells, steps in the Descent, Ascent and Guide, tabs, section headings, toggles, buttons, journal entries and menu choices. Names are respelled as they are spoken. Turn it off with the same switch or in Guide → Voice." },
    ] },
  { version: "1.4.0", date: "2026-11-23", title: "Pronunciation and read-aloud",
    items: [
      { type: "feature", text: "Text to speech with the browser's own voices (offline, no account): a speaker button beside every Divine Name, Archangel, choir, Sephirah, letter, World, Shell, angel of the 72 and ritual word, with a phonetic respelling in the tooltip." },
      { type: "feature", text: "Guide: the gold Names in each step are tappable to hear them; 'Read' on a step reads the whole step; an option reads each step aloud as it begins, for working with eyes closed." },
      { type: "feature", text: "Voice settings in the Guide: choose a voice, set the speed, and 'vibrate slowly' to draw out each syllable as in practice. A pronunciation guide under Protection lists the Cross, the banishing Names and the chief Divine Names with their respellings." },
      { type: "content", text: "Respellings follow the usual Western (Golden Dawn) pronunciation: kh as in loch, tz as in its, stress on the last syllable. The 72 angelic names are respelled by rule." },
    ] },
  { version: "1.3.1", date: "2026-11-23", title: "Phone layout and a layout picker",
    items: [
      { type: "feature", text: "Layout picker in the top bar: Auto (follows screen size), Phone or Desktop, remembered on this device." },
      { type: "feature", text: "Phone sheet has three heights: tap the grip to cycle half, tall (for reading the guide and journal) and hidden." },
      { type: "adjusted", text: "Phone: the tab strip scrolls with a fade hint and the active tab scrolls into view; cards show one correspondence per line; guide steps list in one column; tables scroll sideways; larger reading text; checklists in one column." },
      { type: "adjusted", text: "Phone: the Share button shows only its icon to leave room for the layout picker." },
    ] },
  { version: "1.3.0", date: "2026-11-23", title: "History tab",
    items: [
      { type: "feature", text: "History tab: this revision log, with what was added, adjusted and fixed in each version, and the version shown in the panel footer." },
    ] },
  { version: "1.2.0", date: "2026-11-23", title: "Worlds, Tarot, Jacob's Ladder, session needs and results",
    items: [
      { type: "feature", text: "Worlds tab: the Four Worlds above (Atziluth, Briah, Yetzirah, Assiah) with letter of the Name, element, part of the soul, tarot suit and court, colour scale, partzuf, place in the body, how each is sensed, how they join, and each World's hierarchy for all ten Sephiroth." },
      { type: "feature", text: "The Four Shells below (Nogah, Esh Mitlakachat, Anan Gadol, Ruach Se'arah) with what each reflects, its danger, whether it can be redeemed and how to recognise it in a working; the ten Qliphoth of 777 for recognition only." },
      { type: "feature", text: "Jacob's Ladder on the model: four ghost Trees above and four inverted below, tappable, with camera focus per World; toggle in the Worlds and Tree tabs." },
      { type: "feature", text: "Tarot tab: all 78 cards on the Tree. Trumps with Golden Dawn esoteric titles, upright and reversed meanings and what each image keeps; pips with Book T titles, decans, Sephirah and World; court cards on the letters of the Name. A trump opens its path in the Guide." },
      { type: "content", text: "How the Tarot is used (door-images, card meditation, the four Trees, divination spreads, the pack as a book); the hidden teaching and the tradition that the Romani were entrusted with it, with the historical record alongside; sources." },
      { type: "feature", text: "Journal: each entry lists everything the chosen path's session needed (planetary day, candle colours, incense from 777, trump, letter, Names, Archangels, Cross and banishing words, grounding), grouped, to tick as used; 'mark all used'; logging from the Guide pre-ticks the spoken words." },
      { type: "feature", text: "Journal: effect categories are editable from the dropdown (add your own, manage them); defaults are Dreams, Moods, Coincidences, Health, Money, Relationships, Work." },
      { type: "feature", text: "Journal: results-by-category grid marking each area better, same or worse with a note; shown on the entry card and in the Markdown export." },
      { type: "adjusted", text: "Tabs wrap to two rows on wide screens so all eight fit." },
      { type: "fixed", text: "A World focused on the ladder no longer stays focused when switching to another tab." },
    ] },
  { version: "1.1.0", date: "2026-11-23", title: "The written guide, protective steps and a journal",
    items: [
      { type: "content", text: "Guide: six preparation sections compiled from the standard literature and cited to it: order of operations, dangers (with a 'stop at once' rule), entering the Tree (three visualizations), protection (Kabbalistic Cross, banishing pentagram on every door with stroke-order diagrams, the letter as lamp and Sign, hexagram of arrival, sealing the door, LBRP), integration (rules and the virtues and vices of each Sephirah), sources." },
      { type: "feature", text: "Guided pathworking grows from seven to eleven steps with the protective steps built in; a visualization of each of the ten temples; a scripted landscape, encounter, gift and after-effects for every one of the 22 paths; a running session timer." },
      { type: "feature", text: "Readiness notes under the path picker, read from the journal: warns when the lower Sephirah has not been worked or the last working was under seven days ago." },
      { type: "feature", text: "Journal tab: per-session entries for preparation, protections, spoken word, visualizations, what was met, the journey, what was given, mood before and after, intensity, grounding, dated effects in reality, and an integration check. 'Log this session' pre-fills an entry from the Guide. Filter, sort, JSON and Markdown export, JSON import. Stored on this device only." },
      { type: "adjusted", text: "Desktop panel widened so the tab strip fits; service worker cache bumped so the new files load offline." },
      { type: "fixed", text: "Stroke-number badges on the pentagram diagrams moved toward the start of each stroke so the tracing order reads clearly." },
      { type: "fixed", text: "Stray blank lines at the top of the Markdown export." },
    ] },
  { version: "1.0.0", date: "2026-11-19", title: "First release",
    items: [
      { type: "feature", text: "Interactive 3D Tree of Life: ten Sephiroth and Daath, 22 paths with Hebrew letters, Three Pillars, Four Worlds, correspondences on tap." },
      { type: "feature", text: "Descent: the Lightning Flash from Kether to Malkuth through Daath, and the Middle Pillar, with adjustable travel and rest times." },
      { type: "feature", text: "Ascent: the Serpent of Wisdom (or a Dragon) climbing the 22 paths from the 32nd to the 11th." },
      { type: "feature", text: "72 Names: the Shem HaMephorash derived live from Exodus 14:19–21, as a rotating ring around the Tree, with a derivation view." },
      { type: "feature", text: "Guide: a seven-step pathworking for any path with timings, auto-advance, a box-breathing pacer and on-device notes." },
      { type: "feature", text: "Installable PWA; works offline once loaded; share and install buttons." },
    ] },
];

export const TYPE_LABELS = { feature: "Feature", adjusted: "Adjusted", fixed: "Fixed", content: "Content" };
