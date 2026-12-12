// Starfinder Second Edition (sf2e), built from the pf2e code base.
import { Sf2e } from "./Sf2e.js";
import { SkillTest } from "./SkillTest.js";
import type { BuiltinBsa } from "../index.js";

export const sf2e: BuiltinBsa = {
  system: "sf2e",
  create: () => new Sf2e(),
  testClasses: () => [new SkillTest()],
};
