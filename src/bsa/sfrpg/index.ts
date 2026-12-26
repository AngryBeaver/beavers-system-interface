// Starfinder (sfrpg). Was the module bsa-sfrpg, which is no longer needed.
import { Sfrpg } from "./Sfrpg.js";
import { Settings } from "./Settings.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const sfrpg: BuiltinBsa = {
  system: "sfrpg",
  create: () => new Sfrpg(),
  testClasses: () => {
    Settings.init();
    return [new SkillTest(), new AbilityTest()];
  },
};
