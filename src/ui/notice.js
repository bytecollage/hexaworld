// the character's thoughts, at the top of the screen (in first person: "I feel safe here")
const an = (w, A = "a") => (/^[aeiou]/i.test(w) ? (A === "A" ? "An " : "an ") : A + " ") + w;   // "a fox", "an armadillo"
// moments with several things the character may say: one is picked at random each time (notify(SAY.enterHouse))
const SAY = {
  enterHouse:  ["Home sweet home", "I feel safe here", "This is my place", "I can get some rest now"],
  hutDone:     ["My hut is ready: tonight I sleep safe", "A little hut of my own", "Branches and thatch: my hut is done"],
  enterHut:    ["Safe in my hut", "Nothing can get me in here", "A good place to spend the night"],
  houseDone:   ["My house is finished!", "A roof over my head, at last", "Home, finally!"],
  chestDone:   ["A place to keep my things", "Now my things have a home", "This chest will be handy"],
  fireSpread:  ["The fire caught the plants next to it!", "Sparks from the fire: the grass is burning!", "I put the fire too close to the plants…"],
  fireStarted: ["It caught fire! I should get away", "The fire is spreading…", "Fire! The animals are running"],
  basketDone:  ["Now I can carry more things", "This basket will help a lot", "More room for my things"],
  workbenchDone: ["A good workbench: now I can make proper tools", "My workbench is ready", "With this table I can work much better"],
  backpackDone: ["A real backpack: lots of room now", "This backpack carries twice as much", "My things fit much better now"],
  sleep:       ["Time to rest…", "Good night…", "My eyes are closing…"],
  wakeUp:      ["Good morning! I slept well", "What a night! I feel rested", "A new day begins"],
  notSleepy:   ["I am not sleepy yet: maybe at dusk", "It is too early to sleep", "Sleep? The sun is still up"],
  full:        ["I cannot carry any more", "My hands are full", "No more room for that"],
  noWay:       ["I cannot get there", "There is no way there", "I cannot reach that"],
  gotAway:     ["It got away!", "Too slow… it escaped", "Gone!"],
  missed:      ["Missed! It ran off", "So close… it got away", "Missed!"],
  torchLit:    ["Some light for the night", "Better with a little light", "Now I can see a bit"],
  torchOut:    ["My torch went out", "Darkness again… the torch is out"],
  tooDark:     ["It is too dark to work here", "I need some light to see what I am doing", "I cannot see my hands… I need a fire or a torch"],
  darkStop:    ["It got too dark to keep working", "I cannot see anymore: I need some light", "Too dark now… I stop"],
  crafted:     [n => `I made ${an(n)}`, n => `Done: ${an(n)}`, n => `That ${n} came out well`],
};
const sayText = (text, args) => {                   // a string, or a list of options (strings or functions of args): one at random
  if (Array.isArray(text)) text = text[Math.floor(Math.random() * text.length)];   // Math.random: never the world's seeded rnd
  return typeof text === "function" ? text(...args) : text;
};
// ---- notifications, on the right of the screen. Two kinds:
//  - queued text (#hints): the character's thoughts (notify) and the clues and hints about knowledge (notifyHint, with a
//    golden edge). A FIFO queue: each one stays TEXT_MS and is removed; at most TEXT_SHOWN at once, the next ones wait
//    their turn in order; a text already shown or waiting is not repeated.
//  - cards (#cards, in the space above the text): a card slides in from the right, stays CARD_MS and slides away; one at
//    a time, the next ones wait (badges earned: badges.js). More uses later.
const TEXT_MS = 5000, TEXT_SHOWN = 4, textQueue = [];
const TEXT_ICON = { thought: "💭", hint: "💡" };     // a thought, an idea (clues and hints about knowledge)
function queueText(text, kind) {
  const shown = [...$("hints").children].map(el => el.dataset.text);
  if (shown.includes(text) || textQueue.some(q => q.text === text)) return;   // already there or waiting
  textQueue.push({ text, kind });
  showTexts();
}
function showTexts() {
  const box = $("hints");
  while (textQueue.length && box.children.length < TEXT_SHOWN) {
    const { text, kind } = textQueue.shift(), el = document.createElement("div");
    el.className = "hint-note " + kind; el.dataset.text = text;
    el.innerHTML = `<span class="note-icon">${TEXT_ICON[kind] || ""}</span><span></span>`;
    el.lastChild.textContent = text;
    box.appendChild(el);
    setTimeout(() => { el.classList.add("leaving"); setTimeout(() => { el.remove(); showTexts(); }, 300); }, TEXT_MS);
  }
}
function notify(text, ...args) { queueText(sayText(text, args), "thought"); }     // the character's thoughts
function notifyHint(text, ...args) { queueText(sayText(text, args), "hint"); }   // clues and hints about knowledge
const CARD_MS = 3500, cardQueue = [];
function notifyCard(card) {                          // { icon (HTML), label, title }
  cardQueue.push(card);
  if (cardQueue.length === 1) showCard();
}
function showCard() {
  const c = cardQueue[0]; if (!c) return;
  const el = document.createElement("div");
  el.className = "note-card";
  el.innerHTML = `<span class="card-icon">${c.icon || ""}</span><span><small>${c.label || ""}</small><b></b></span>`;
  el.querySelector("b").textContent = c.title || "";
  $("cards").appendChild(el);
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => { el.remove(); cardQueue.shift(); showCard(); }, 450);
  }, CARD_MS);
}
