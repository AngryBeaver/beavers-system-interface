// Dungeons & Dragons 3.5 (D35E). Was the module bsa-D35E, which is no longer needed.
import { D35E } from "./D35E.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const d35e: BuiltinBsa = {
  system: "D35E",
  create: () => new D35E(),
  testClasses: () => [new SkillTest(), new AbilityTest()],
};
