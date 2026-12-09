// Cyberpunk RED (cyberpunk-red-core). Was the module bsa-cyberpunk-red-core, which is no longer needed.
import { CyberpunkRedCore } from "./CyberpunkRedCore.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const cyberpunkRedCore: BuiltinBsa = {
  system: "cyberpunk-red-core",
  create: () => new CyberpunkRedCore(),
  testClasses: () => [new SkillTest(), new AbilityTest()],
};
