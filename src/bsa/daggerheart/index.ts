// Daggerheart (Foundryborne's system "daggerheart"). Built in since 2.6.0, there never was a separate bsa module.
import { Daggerheart } from "./Daggerheart.js";
import { AbilityTest } from "./TraitTest.js";
import type { BuiltinBsa } from "../index.js";

export const daggerheart: BuiltinBsa = {
  system: "daggerheart",
  create: () => new Daggerheart(),
  testClasses: () => [new AbilityTest()],
};
