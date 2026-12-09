// D&D 5th Edition (dnd5e). Was the module bsa-dnd5e, which is no longer needed.
import { Dnd5e } from "./Dnd5e.js";
import { Settings } from "./Settings.js";
import { SkillTest } from "./SkillTest.js";
import { AbilityTest } from "./AbilityTest.js";
import { ToolTest, getChoices } from "./ToolTest.js";
import type { BuiltinBsa } from "../index.js";

export const dnd5e: BuiltinBsa = {
  system: "dnd5e",
  create: () => new Dnd5e(),
  testClasses: () => {
    Settings.init();
    // the tools of the tool list (setting) are documents: loaded in the background, the choices fill in when they are
    // there (waiting here would delay "beavers-system-interface.ready" and with it the settings of other modules)
    const tool = new ToolTest({});
    void getChoices().then((choices) => Object.assign(tool._choices, choices));
    return [new SkillTest(), new AbilityTest(), tool];
  },
};
