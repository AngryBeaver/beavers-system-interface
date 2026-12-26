// Fallout 2d20 (fallout). Was the module bsa-fallout, which is no longer needed.
import { Fallout } from "./Fallout.js";
import { SkillTest } from "./SkillTest.js";
import type { BuiltinBsa } from "../index.js";

export const fallout: BuiltinBsa = {
  system: "fallout",
  // the skills are read from the system's compendium in Fallout.init, before the checks are created
  create: () => new Fallout(),
  testClasses: () => [new SkillTest()],
};
