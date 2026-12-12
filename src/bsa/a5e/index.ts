// Level Up: Advanced 5th Edition (a5e). Was the module bsa-a5e, which is no longer needed.
import { A5e } from "./A5e.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import type { BuiltinBsa } from "../index.js";

export const a5e: BuiltinBsa = {
  system: "a5e",
  create: () => {
    // a5e's svelte sheets update themselves without a foundry render, so the crafting tab would show stale data.
    Hooks.on("updateActor", (actor: any) => {
      const sheet = actor?._sheet;
      if (sheet?.rendered && sheet.beaversCraftingTabSheet) sheet.beaversCraftingTabSheet.init();
    });
    return new A5e();
  },
  testClasses: () => [new SkillTest(), new AbilityTest()],
};
