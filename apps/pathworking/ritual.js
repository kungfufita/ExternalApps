/* Pathworking — opening and closing the space for a reading, and the practice of intuition.
   The invocations are this app's own. They follow the common shape taught across the
   traditions: ground, cleanse (space, self, tools), call protection and only what serves the
   highest good, state the intention, and afterwards give thanks, release, close and ground.
   The intuition practices follow Mary K. Greer (21 Ways to Read a Tarot Card), Rachel Pollack,
   and the "first impression" and "blind draw" exercises common to tarot teachers. */

export const TRADITIONS = [
  { key: "spirit", name: "Spirit and guides (universal)", protect: "the Divine, my guides, and all who serve the highest good" },
  { key: "qabalah", name: "Qabalistic (the Cross and the Light)", protect: "the Divine Light, by the Kabbalistic Cross and the Names" },
  { key: "angels", name: "The four Archangels", protect: "Raphael before me, Gabriel behind me, Michael at my right hand, Auriel at my left" },
  { key: "nature", name: "Earth and the four elements", protect: "the Earth beneath me and the four elements around me" },
];

/* The opening: each step has text shown, words to be spoken by the user (said), and a pause. */
export function opening(tradKey) {
  const T = TRADITIONS.find(t => t.key === tradKey) || TRADITIONS[0];
  const cross = tradKey === "qabalah";
  return [
    { title: "Ground", secs: 40, text: "Sit or stand with the feet flat. Breathe in for four, hold four, out for four, hold four, three times. Feel the weight of the body and the floor holding it. Let the day's noise settle to the floor like dust.",
      say: "I am here, in my body, on the earth, in this moment." },
    { title: "Cleanse the space", secs: 45, text: "See a clean light fill the room from the centre outward, pushing anything stale or heavy out through the walls, where it dissolves into the ground. If you have incense, salt water or a bell, use it now, moving around the room once. Open a window if you can.",
      say: "Let this space be clear. Whatever does not serve the highest good, leave now, in peace. This room is clean and quiet." },
    { title: "Cleanse yourself", secs: 40, text: "Let the same light pour over you from above the head to below the feet, washing the aura, taking fear, tiredness and other people's moods down into the earth, which receives everything and is not harmed.",
      say: "Let me be clear: clear in mind, clear in heart, clear in intention. I set down what is not mine." },
    { title: "Cleanse the deck and the device", secs: 30, text: "Hold the phone or lay a hand over the screen as you would over a deck. Knock three times on it or on the table; breathe out across it. See the light pass through it so that it holds no earlier question.",
      say: "This deck and this device are cleared of every reading before. They answer only this question, now." },
    { title: "Call protection", secs: 50, text: cross ? "Perform the Kabbalistic Cross: brow, Ateh; breast, Malkuth; right shoulder, ve-Geburah; left shoulder, ve-Gedulah; hands at the heart, le-Olam, Amen. See the cross of light in the body and a circle of light around the room." : `Call on ${T.protect}. See a circle of light close around the room at your words, with you and the deck inside it. Nothing enters it that you have not invited.`,
      say: cross ? "Ateh. Malkuth. ve-Geburah. ve-Gedulah. le-Olam, Amen. About me flames the pentagram, within me shines the six-rayed star." : `I ask ${T.protect} to stand around this space and this reading. Only truth, only love, only what serves the highest good of all may speak here. All else, depart in peace.` },
    { title: "Open to insight", secs: 40, text: "Place a hand on the heart. Ask, inwardly or aloud, for clear sight: to see what is, not what you wish; to hear the cards and not your fear; to be shown what you need rather than what you want. Promise to act on what you are shown.",
      say: "Open my eyes to see truly. Open my ears to hear. Let what I am shown be clear, kind and useful, and let me have the courage to use it." },
    { title: "State the intention", secs: 30, text: "Say the question plainly, once, as you will type it. If you have no question, say that you come for guidance on what most needs your attention.",
      say: "I come with this question, in good faith, for the good of all concerned." },
  ];
}
export function closing(tradKey) {
  const T = TRADITIONS.find(t => t.key === tradKey) || TRADITIONS[0];
  return [
    { title: "Give thanks", secs: 30, text: "Thank the cards, your guides, and the source of the insight, whatever you understand it to be. Gratitude closes a reading as surely as a question opens it.",
      say: `Thank you for what has been shown. I receive it with gratitude and I will act on it.` },
    { title: "Release", secs: 30, text: "Let the question go. You have asked; the answer is given; the matter is now in your hands and the Divine's, not the deck's. Do not re-ask it tonight.",
      say: "I release this question. What is mine to do, I will do. What is not mine, I leave with the Divine." },
    { title: "Close the space", secs: 40, text: `Thank ${T.protect} and ask them to withdraw their guard, leaving the room and you cleansed. See the circle of light sink into the floor. If you cast the Cross, make it once more.`,
      say: "The space is closed. All who came in peace, go in peace, with thanks. The circle is withdrawn; the room is a room." },
    { title: "Ground and record", secs: 30, text: "Feet on the floor, stamp once, say your name, drink water, eat something. Write the reading's date and your first feeling in the notes now; the detail is already saved.",
      say: "I am here, in my body, on the earth. The reading is done." },
  ];
}

export const INTUITION = {
  intro: "Intuition is not a gift given to some and withheld from others; it is a faculty that grows with use, like hearing in a musician. What develops it is the same in every tradition: a quiet body, a cleared space, a clear question, attention to the first impression before the trained mind arrives, a record kept and checked against events, and gratitude. What blocks it is fear, the wish for a particular answer, haste, and reading when unwell or unsettled. The app can hold the discipline; the practice is yours.",
  mechanism: [
    ["Open the space, every time", "Grounding, cleansing and protection are not ornament. They move you out of the daily mind into the receptive one, and they set a boundary so that what you receive is yours to trust. A reading begun cold is a reading begun in the noise."],
    ["First impression before meaning", "When a card turns, say or write the first thing you see and feel before you read any meaning: a colour, a gesture, a word, a memory. Then read the meaning and compare. Over weeks the first impressions start to agree with events more often than the book does. The exercise below tracks this."],
    ["Sense before you see", "Hold a card face down and ask the body: warm or cool, heavy or light, which suit, upright or reversed. Guess, then turn it. You will be wrong often at first; that is the point. The hit rate climbs, and so does your trust in the inner signal. The exercise below tracks this too."],
    ["Enter the card", "Choose one card and, with the eyes closed, step over its border into the picture, as in the Guide's pathworkings. Walk about. Ask the central figure one question. Come back over the border. Write it down. The images were painted to be lived in."],
    ["One question, asked once", "Ask plainly, once, and do not re-ask the same question the same day. Repeated asking is anxiety, and anxiety speaks louder than spirit. If the answer is unclear, ask for a clarifier for one card, not a new reading."],
    ["Check against life", "Record what happens. Mark each position borne out, partly, or not. This is not to judge the cards; it is to teach you which of your impressions to trust, which spreads speak to you, and where your own wishes colour a reading."],
    ["Discernment", "Genuine insight is usually quiet, specific, slightly surprising, and leaves you steadier. Projection is loud, flattering or frightening, vague, and leaves you agitated. Anything that urges haste, secrecy, or acting against your conscience is not spirit; close the reading, ground, and let it go."],
    ["Daily contact", "Five minutes of stillness each morning, a single card for the day, and a line in the journal at night do more than an hour's reading once a month. The connection is kept by return, not by effort."],
  ],
  sources: "Mary K. Greer, 21 Ways to Read a Tarot Card; Rachel Pollack, 78 Degrees of Wisdom; Dion Fortune, Psychic Self-Defence (closing down and discernment); the common teaching of the Romani and spiritualist traditions on cleansing, protection and gratitude.",
};
