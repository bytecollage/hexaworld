# Task list

Status: open list (2026-11-30). Each task says why, what, and what it depends on. The buildings and the path of
knowledge are designed in [BUILDINGS_PLAN.md](BUILDINGS_PLAN.md), **under review**: tasks marked *(plan)* wait until
that review is done. When a task is done, move it to "Done" with the pull request.

Sizes: S (an afternoon), M (a day or two), L (several days).

## Ecosystem balance

None open.

## Buildings and knowledge *(plan: wait for the review of BUILDINGS_PLAN.md)*

The plan is now split into knowledge milestones (BUILDINGS_PLAN.md, *Milestones*). **Milestone 0** (the rule of
knowledge over what exists, experiences, pointers and badges, stations by traits, light at stations, coconuts at the
start) is designed in [MILESTONE_0.md](MILESTONE_0.md) and **done** in pull request #17 (`feature/milestone-0` → `release`,
checks green, waiting to be merged). It covers B1. Next: milestone 1 (food, garden and kitchen).

| # | Task | Depends on | Size |
|---|---|---|---|
| B1 | ~~**Generic stations**~~: done in milestone 0 (M0.3, stations by traits) | — | M |
| B2 | **Bow and arrows** at the workbench (arrows with feathers and a sharp stone or sharpened bone tip) | — | M |
| B3 | **The character's food**: hunger, nourishment per food, eating, the Food ring real, starving | — | L |
| B4 | **Spoilage**: food rots with time; cooking, drying and storage slow it | B3 | M |
| B5 | **Kitchen** (learned from the workbench and the campfire): cooked food, stews, dried meat | B1, B3, B4 | L |
| B6 | **Oven** (after the kitchen, with stones and mud): pottery (clay pot, storage jars, cooking pot, bricks) | B1, B5 | L |
| B7 | **Ore and metal**: an ore source (bog iron from the wetland's mud?), smelting in the oven with charcoal | B6 | M |
| B8 | **Metal pickaxe** (the hidden pickaxe comes back) and ore veins in outcrops | B7 | M |
| B9 | **Saw and planks** | B7 | M |
| B10 | **House** back in the build menu after the saw, with planks | B9 | S |
| B11 | **Workshop** (shares the workbench's menu group): metal tools with more uses, speed and strength | B1, B7, B9 | L |
| B12 | **Pen and taming** (after the cage and the fence) | B1 | L |
| B13 | **Stable** for tame animals | B9, B12 | M |
| B14 | **Seeds and fields** (wild grain from tall grass; fields that grow with water and seasons) | B3 | L |
| B15 | **Granary**: food that does not spoil through the winter | B4, B9, B14 | M |

The menu: the workbench and the future workshop share one menu group (agreed 2026-11-30): the workbench's group
grows into the workshop's, without a new rung. The code keeps the name `workshop` for the whole crafting menu.

## Tools and documentation

None open.

## Done

- E3. Opossums on some maps: closed without changes. In the 10-year simulations after E1 and E2 they no longer stay at the immigration minimum (seed 1: 10 → 31-36, seed 42: 10-44, no immigrants).
- W1. More lakes and wetlands on bigger maps: one lake per 17,000 land cells, one wetland per 38,250 (at least one each; radius 100 unchanged). Kept noise lakes count as whole pieces; the `waterSources` fallback stays as it was (it only acts when no fresh water exists).
- T1. Verb help generated in the element map: ACTION_HELP in src/player/verbs.js; build.js reads it and warns about tool verbs without help (the knife's strike, finish off and better gathering, and the axe's strike, now shown).
- E2. Beehives that renew themselves: splitting with 6 flowers, swarms when there are fewer hives than at the start. 10 years on seeds 1 and 42: they grow to the cap (11 and 10) and stay there, splits replacing the 15-18 hives lost.
- E1. Fish that keep their numbers: more fish, spawning into autumn up to 3× the start (`capFills`), immigration from the sea up to 40% in every season, gulls and herons hunting a bit less. 5 years on seeds 1 and 42: fish 50-150 without immigrants, herons 4-5 and gulls 5-7 without starving.
- T2. Faster fingerprints: each case in its own Chrome, in parallel (quick about 5 min, full about 13 min; same results).

### 2026-11-30

- 13-day seasons, ecosystem balance, desert disabled (#5).
- Workbench, Containers menu, backpack; the pickaxe hidden (#6).
- Weather and the moon, rain and mud, lakes inland and the wetland, sharks and jaguars in the water (#7).
