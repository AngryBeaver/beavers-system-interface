// Pathfinder 1e (pf1). Was the module bsa-pf1, which is no longer needed.
import { Pf1 } from "./Pf1.js";
import { Settings } from "./Settings.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const pf1: BuiltinBsa = {
  system: "pf1",
  create: () => new Pf1(),
  testClasses: () => {
    Settings.init();
    return [new SkillTest(), new AbilityTest()];
  },
};
