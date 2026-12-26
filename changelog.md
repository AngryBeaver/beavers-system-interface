## 2.8.2
- coins added without exchange (`actorCurrenciesAdd(actor, currencies, false)`): the coins not added stay as the
  actor has them. pf2e stores every coin: an actor without coin items still got a coin item with an invalid quantity
- pf2e: storing coins leaves a coin that is not given as it is

## 2.8.1
- coins added without exchange (`actorCurrenciesAdd(actor, currencies, false)`) to an actor that has none of that coin
  yet: it got nothing (pf1, a new character) or a coin item with an invalid quantity (pf2e). A missing coin counts 0 now

## 2.8.0
- every system adapter is now built in: the modules bsa-D35E, bsa-dnd4e, bsa-fallout and bsa-sfrpg are no longer needed and can be uninstalled; no longer recommended
- D35E: included, was bsa-D35E 1.1.0
- dnd4e: included, was bsa-dnd4e 1.3.0
- fallout: included, was bsa-fallout 2.1.0
- sfrpg: included, was bsa-sfrpg 1.2.0. The profession skills stay (now in the settings of Beaver's System Interface)
- D35E, dnd4e, sfrpg: the result of a check has a margin (total − DC); a roll dialog closed without rolling no longer throws, the check can be rolled again
- fallout: the result of a skill check has a margin (successes above or below the ones needed); a roll dialog closed without rolling no longer throws
- weight and a stash actor, for modules that keep items for a party (e.g. a shared stash): `configStashActorType` (an actor type that takes every physical item), `configWeightUnit`, `itemWeightGet(item)`, `itemWeightUpdate(weight)` and `currenciesWeight(currencies)`. Every built-in adapter has them; without an adapter the actor type is guessed (stash, loot, container, npc, npc2, vehicle, character) and items weigh 0
  - pounds: a5e, D35E, dnd4e, fallout, pf1, swade; dnd5e in pounds or, with its metric setting, kilograms
  - bulk: pf2e, sf2e, sfrpg (light bulk counts 0.1)
  - encumbrance: swnr, wfrp4e
  - no weight: CoC7, cyberpunk-red-core, daggerheart, projectfu
  - coins weigh as the system counts them: dnd5e, a5e and dnd4e with their setting "currency weight", pf1 by its coin divisor; coins that are items (pf2e, wfrp4e) weigh as items

## 2.7.1
- pf1: works with pf1 12 (Foundry 14) again, pf1 11 (Foundry 13) stays supported. pf1 12 keeps skills as items, changed its rolls, its item price and its sheets (ApplicationV2): skill and ability checks roll again, the skill list shows the skills of the world (with the custom skills), the crafting tab shows on the actor sheet, the item price is read again. Recipes made with pf1 11 keep their skill (e.g. "acr" is Acrobatics)
- pf1: the ability check shows the names of the abilities (showed the translation key)

## 2.7.0
- the result of a check has a margin: how far the roll was above (+) or below (-) what it needed, in the system's own measure (`TestResult.margin`, a number; empty where a system has none, e.g. IncrementStep). Beaver's Crafting 5.2 passes it on to recipe code as `info.result.margin`
  - total − DC: dnd5e (skill, ability, tool), a5e, pf1, pf2e, sf2e, cyberpunk-red-core, swnr, projectfu, daggerheart (total − difficulty), swade (total − target number)
  - success levels: CoC7 (levels above / below the required one; a fumble one below a failure), wfrp4e (SL)
- a5e: included, was bsa-a5e 1.3.0; the module bsa-a5e is no longer needed and can be uninstalled
- pf1: included, was bsa-pf1 1.1.1; the module bsa-pf1 is no longer needed and can be uninstalled. The custom skills stay (now in the settings of Beaver's System Interface)
- swade: included, was bsa-swade 1.3.1; the module bsa-swade is no longer needed and can be uninstalled. The additional skills stay (now in the settings of Beaver's System Interface)
- wfrp4e: included, was bsa-wfrp4e 1.2.2; the module bsa-wfrp4e is no longer needed and can be uninstalled. The additional skills and "allow critical rolls" stay (now in the settings of Beaver's System Interface)
- sf2e (Starfinder Second Edition): new, built in. Skill checks (with margin) and credits as currency (on the credstick, as the system keeps them; UPB stay items and can be used as ingredients). Needs Foundry 14.371 as sf2e itself
- the old bsa module of a built-in adapter (e.g. bsa-pf1) still installed: the Gamemasters get a whisper in the chat that it is no longer needed (ignored if active, can be uninstalled), once per release of Beaver's System Interface
- no longer recommends installing bsa-a5e, bsa-pf1, bsa-swade, bsa-swnr and bsa-wfrp4e: they are built in
- pf1, swade: a roll dialog closed without rolling no longer throws; the check can be rolled again
- dnd5e: a new world failed at start since 2.6.0 ("beavers-crafting.toolConfig;" is not a registered game setting): the move of the old tool list read a setting that only worlds of crafting before 2.1 have. Beaver's Crafting was not ready in such a world

## 2.6.0
- needs Foundry v13 or newer (was v11): the built-in adapters use ApplicationV2
- dnd5e: included, was bsa-dnd5e 2.2.0; the module bsa-dnd5e is no longer needed and can be uninstalled
- dnd5e: the tool list of the tool check stays as it was (the setting keeps its place); "Configure tools available" is now in the settings of Beaver's System Interface
- pf2e: included, was bsa-pf2e 1.2.2; the module bsa-pf2e is no longer needed and can be uninstalled
- cyberpunk-red-core: included, was bsa-cyberpunk-red-core 1.4.0; the module bsa-cyberpunk-red-core is no longer needed and can be uninstalled
- daggerheart: new, Daggerheart (Foundryborne, Foundry v14): trait checks with a difficulty, rolled with the system's duality roll (its dialog and chat card; a critical succeeds whatever the difficulty); gold as coins, handfuls, bags and chests (only those the world's homebrew settings enable, 10 make the next); loot items
- cyberpunk-red-core: works with Cyberpunk RED 0.93 (Foundry v13): the crafting tab opens on its ApplicationV2 sheet, skill and stat checks read the total of 0.93's rolls

## 2.5.0
- CoC7: included, Call of Cthulhu 7th Edition (CoC7 9.x, Foundry v13 and v14)
- CoC7: skill, characteristic/luck and sanity checks, rolled with CoC7's own roll dialog and chat card; the recipe sets the required success (regular, hard, extreme)
- CoC7: "max successes" per check (default 1): above 1 every success level beyond the required one counts as another success
- CoC7: a sanity check takes the sanity loss for success/failure (number or dice) through CoC7
- CoC7: no currencies, CoC7 has no coins (prices are text per era)
- check descriptions show their hint instead of the translation key
## 2.4.0
- built-in system adapters, one directory per system in src/bsa/<system>; they win over separately installed bsa-x modules
- only the css of the running system's built-in adapter is loaded
- projectfu: included, was bsa-projectfu 1.2.0
- projectfu: crafting tab opens on the ApplicationV2 actor sheet (projectfu 4.x, Foundry v13)
- projectfu: crafted items are treasure items and stack (quantity is system.quantity.value)
- swnr: included, was bsa-swnr 1.2.0
- swnr: crafting tab opens on the ApplicationV2 actor sheet (swnr 2.x, Foundry v14)
- swnr: skill checks offer the skills of every swnr skill list (classic, revised, cwn, psionic, space magic)
- swnr: a skill the actor does not have is rolled untrained (rank -1) instead of failing
## 2.3.5
- build with esbuild and pnpm, release through GitHub actions
- template loading compatible with Foundry v13+ (no deprecated getTemplate)
## 2.3.4
- fix can add currency
## 2.3.3
- add Selector for actorTabs
## 2.3.2
- fix input field note class.
- branch v13+
## 2.3.1
- branch v11-v13
- update typescript 2.3.1
- remove TokenMovement
- remove inner dependency to gamepad module.
## 2.3.0
- add color theme
## 2.2.5
- fix bug with created objects not cloning dnd5e system activities e.g. use potion.
## 2.2.4
- fix bug with beavers-test
- upgrade typescript
## 2.2.3
- fix SelectDialog for Tests with html rendered values
- ready for v13
- remove some deprecations for v14
## 2.2.2
- add Handlebar Partial beavers-input-field
- rename Handlebar Partial beavers-test-options -> beavers-test-selection
- add option renderType to Tests
## 2.2.1
- remove compatibility warnings for v14
## 2.2.0
- add modular Tests
## 2.1.10
- fixed wrong recommends id
- add all currently known bsa-x adaptions
- v12 ready
## 2.1.9
- fixed "Components did not copy over the nested flags correctly from source"
  - was using foundries helper setProperty which is not creating deep structures. -> using now objectAttributeSet
## 2.1.8
- own vtt-10 branch (eol)
## 2.1.7
- fix bug with asymmetric isSame implementations.
## 2.1.6
- add Module Extension for components
- allow asymmetric isSame implementations.
## 2.1.5
- refactor gamepad types to new beavers-gamepad npm package,
- update tokenMovementGamepadModule to beavers gamepad 2.0.0
- fix sensitivity for tokenMovementGamepadModule reduces possibility ot accidentally move diagonally.
## 2.1.4
- Add Beavers Token Movement smoothly move tokens while still snapping to grid.
Beavers Token Movement will also register as GamepadModule to beavers-gamepads.
## 2.1.3
- Fix submitting event "change" on beavers-selection
## 2.1.2
- Fix itemChange returning createdItems
- Fix objectAttributeGet will return fallback value when undefined
## 2.1.1
- allow null values for rolls to indicate rollabort
## 2.1.0
- Add: itemSheetReplaceContent?:(app, html,element)=>void;
## 2.0.0
- Fix quantity zero
- change: objectAttributeGet has now optional fallback parameter
- change: actorComponentListAdd will now return ItemChange
- change: componentData may now have the original ItemData stored
- breaking bsa.x componentFromEntity has now an additional parameter "hasJsonData"
- new currenciesSum:(source: Currencies, add: Currencies, doExchange:boolean)=>Currencies
- breaking bsa.x actorAddCurrencies is gone and now replaced by actorStoreCurrencies and should now longer sumUp the currencies.
## 1.1.1
- Add compatibility to v11
## 1.1.x
- Add CustomElement `<beavers-selection>`
- Add uiDialogSelect
- Add `actorRollItem: (actor,item) => Promise<Roll>`;
- Fix actorRollSkill returns now `Promise<Roll>` instead of `Promise<any>`
- Fix actorRollAbility returns now `Promise<Roll>` instead of `Promise<any>`
## 1.0.7
Fix objectAttributeGet will return undefined if object is undefined on any subpath of the attribute string instead of throwing an exception.
