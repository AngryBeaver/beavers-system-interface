// Dungeons & Dragons 4th Edition (dnd4e). Was the module bsa-dnd4e, which is no longer needed.
import { Dnd4e } from "./Dnd4e.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const dnd4e: BuiltinBsa = {
  system: "dnd4e",
  create: () => new Dnd4e(),
  testClasses: () => [new SkillTest(), new AbilityTest()],
};
