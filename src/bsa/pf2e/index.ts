// Pathfinder Second Edition (pf2e). Was the module bsa-pf2e, which is no longer needed.
import { Pf2e, getCurrencyItems } from "./Pf2e.js";
import { SkillTest } from "./SkillTest.js";
import type { BuiltinBsa } from "../index.js";

export const pf2e: BuiltinBsa = {
  system: "pf2e",
  create: () => new Pf2e(),
  testClasses: () => {
    // the coin items of the compendium, loaded in the background (paying and giving money)
    void getCurrencyItems();
    return [new SkillTest()];
  },
};
