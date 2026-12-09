// Grain heads: cut with the knife from tall grass gone to seed (the middle of summer to the end of autumn). Fresh, the seeds
// do not come out: hung on a drying rack they become dry grain heads in a day (not while it rains). Getting them the first
// time is the cutGrain experience, which opens the drying rack.
defineItem({
  baitPriority: 4, birdBait: true,                 // trap bait for crows only: small mammals ignore it (content/fauna/crow.js)
  teaches: "cutGrain",                             // getting them is an experience (src/player/knowledge.js, obtained)
  dries: { into: "dryGrainHeads", days: 1 },       // on a drying rack (src/player/drying.js)
  pointers: [   // clues in the character's voice (src/player/knowledge.js), until threshing is learned
    { on: "get", leadsTo: "threshing", lines: ["These heads are full of little seeds…", "If I dried these, the seeds might come out",
      "Those golden heads… there must be grain in them", "Little seeds… could I eat them?"] },
  ],
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  fuel: 0.02,                                       // dry stalks: they burn on a fire
  id: "grainHeads", name: "Grain heads", icon: "🌾",
});
