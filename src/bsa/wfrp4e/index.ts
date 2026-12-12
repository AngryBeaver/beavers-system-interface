// Warhammer Fantasy Roleplay 4th / 5th Edition (wfrp4e). Was the module bsa-wfrp4e, which is no longer needed.
import { Wfrp4e } from "./Wfrp4e.js";
import { Settings } from "./Settings.js";
import { SkillTest } from "./SkillTest.js";
import type { BuiltinBsa } from "../index.js";

export const wfrp4e: BuiltinBsa = {
  system: "wfrp4e",
  create: () => new Wfrp4e(),
  testClasses: () => {
    Settings.init();
    return [new SkillTest()];
  },
};
