/**
 * System adaptations (BSA) that ship with beavers-system-interface, one directory per system: src/bsa/<system>/.
 * Each directory has an index.ts exporting a BuiltinBsa, the implementation, its test classes and bsa.css.
 *
 * A built-in adaptation wins over a separately installed bsa-<system> module: it is registered before
 * "beavers-system-interface.init" is called, and later registrations for the same system and its test types are ignored.
 * Only the adaptation of the running system is created, and only its bsa.css is loaded.
 */
import { coc7 } from "./CoC7/index.js";
import { projectfu } from "./projectfu/index.js";
import { swnr } from "./swnr/index.js";
import { dnd5e } from "./dnd5e/index.js";
import { pf2e } from "./pf2e/index.js";
import { cyberpunkRedCore } from "./cyberpunk-red-core/index.js";
import { daggerheart } from "./daggerheart/index.js";
import { a5e } from "./a5e/index.js";
import { pf1 } from "./pf1/index.js";
import { swade } from "./swade/index.js";
import { wfrp4e } from "./wfrp4e/index.js";
import { sf2e } from "./sf2e/index.js";
import { d35e } from "./D35E/index.js";
import { dnd4e } from "./dnd4e/index.js";
import { fallout } from "./fallout/index.js";
import { sfrpg } from "./sfrpg/index.js";

export interface BuiltinBsa {
  /** game.system.id this adaptation is for, also the directory name */
  system: string;
  create: () => SystemApi;
  /** created on "ready", when game.i18n is available; synchronous: "beavers-system-interface.ready" follows at once */
  testClasses: () => TestClass<any>[];
}

const BUILTIN: BuiltinBsa[] = [coc7, projectfu, swnr, dnd5e, pf2e, cyberpunkRedCore, daggerheart, a5e, pf1, swade, wfrp4e, sf2e, d35e, dnd4e, fallout, sfrpg];

export function builtinBsa(systemId: string): BuiltinBsa | undefined {
  return BUILTIN.find((b) => b.system === systemId);
}

/** loads modules/beavers-system-interface/bsa/<system>/bsa.css */
export function loadBsaCss(namespace: string, systemId: string) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `modules/${namespace}/bsa/${systemId}/bsa.css`;
  link.dataset.bsa = systemId;
  document.head.append(link);
}
