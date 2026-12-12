// Savage Worlds Adventure Edition (swade). Was the module bsa-swade, which is no longer needed.
import { Swade } from "./Swade.js";
import { Settings } from "./Settings.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const swade: BuiltinBsa = {
  system: "swade",
  create: () => new Swade(),
  testClasses: () => {
    Settings.init();
    return [new SkillTest(), new AbilityTest()];
  },
};
