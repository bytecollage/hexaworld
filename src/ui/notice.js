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
const NOTICE_MS = 2200;
function notify(text, ...args) {                     // the character's thought, at the top center (it replaces the one on screen)
  const el = $("notice"); el.textContent = sayText(text, args); el.classList.add("visible");
  clearTimeout(notify.t); notify.t = setTimeout(() => el.classList.remove("visible"), NOTICE_MS);
}
// hints and pointers (knowledge.js, learn()): notifications on the right of the screen, a FIFO queue. Each one stays
// HINT_MS and is removed; at most HINT_SHOWN at once, the next ones wait their turn in order.
const HINT_MS = 3000, HINT_SHOWN = 4, hintQueue = [];
function notifyHint(text, ...args) {
  text = sayText(text, args);
  const shown = [...$("hints").children].map(el => el.textContent);
  if (shown.includes(text) || hintQueue.includes(text)) return;   // already there or waiting
  hintQueue.push(text);
  showHints();
}
function showHints() {
  const box = $("hints");
  while (hintQueue.length && box.children.length < HINT_SHOWN) {
    const el = document.createElement("div");
    el.className = "hint-note"; el.textContent = hintQueue.shift();
    box.appendChild(el);
    setTimeout(() => { el.classList.add("leaving"); setTimeout(() => { el.remove(); showHints(); }, 300); }, HINT_MS);
  }
}
