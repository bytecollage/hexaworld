// Cracking coconuts: learned the first time a coconut is broken open (with stones, the only way until the hammer).
// It opens the hammer and the jar (their requires name it); the coconut's combine rule fires it (`learns`).
defineKnowledge({
  id: "crackedCoconut",
  name: "Cracking coconuts",
  icon: "🥥",
  todo: "crack a coconut open",                   // for "first I have to …"
  hint: ["Hitting it with a stone did it… I could make a tool for hitting things",
         "A stone is enough to crack it open. A proper hammer would be better",
         "So that is how it opens. With two of these shells I could carry water"],
  reachedBy: "coconut && stones",                 // what makes it possible (for the validator and the element map)
});
