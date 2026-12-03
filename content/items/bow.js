// NOT IN THE GAME FOR NOW: this file is left out of content/registry.js; the spear (spear.js) took its place.
// TODO when the bow comes back, made another way:
//   - the arrows will need FEATHERS (the `feathers` item, cut with the knife from birds hunted on the ground) for their
//     fletching: add `feathers` to the cost, and probably make the arrows a separate, used-up item;
//   - it should hunt birds on the ground like the spear (the "shoot" verb already does it);
//   - register it again in content/registry.js and update BEHAVIOR.md (workshop, wear) and the element map.
// Bow and arrows: shoots land animals up to 9 cells away.
defineItem({
  tool: { belt: true, verbs: ["shoot"], wear: 0.025, reach: 9 },
  id: "bow", name: "Bow and arrows",
  recipe: {
    group: "tools",
    requires: ["axe", "tannedHide", "sharpBone", "resin"],
    text: "Bow with its arrows (a single object). With it in your hand: click a land animal less than 9 cells away to shoot it (the axe only reaches 4.5). It also works against the jaguar.",
    cost: { wood: 3, rope: 2, tannedHide: 1, sharpBone: 1, resin: 1 },
    time: 6,
    order: 14,
  },
});
