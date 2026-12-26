// The old bsa module of a built-in adapter (e.g. bsa-pf1) is still installed: it is ignored, the built-in one is used.
// The Gamemasters get a whisper in the chat, once per release of Beaver's System Interface.

const NAMESPACE = "beavers-system-interface";
const SETTING = "oldModuleNotice";
/** built-in adapters whose old module had settings: they stay, now in the settings of Beaver's System Interface */
const WITH_SETTINGS = ["pf1", "swade", "wfrp4e", "sfrpg"];

export function registerOldModuleSetting() {
  (game as any).settings.register(NAMESPACE, SETTING, {
    scope: "world",
    config: false,
    default: "",
    type: String,
  });
}

/** the installed modules that were the adapter of this system before it was built in (active or not) */
export function oldModulesOf(systemId: string): any[] {
  const id = `bsa-${systemId}`.toLowerCase();
  return [...(game as any).modules].filter((m: any) => m.id.toLowerCase() === id);
}

export async function noticeOldModules(systemId: string): Promise<void> {
  const g = game as any;
  const old = oldModulesOf(systemId);
  if (old.length === 0) return;
  // one Gamemaster writes it, not every one that is online
  const activeGM = g.users.activeGM ?? g.users.find((u: any) => u.isGM && u.active);
  if (!g.user.isGM || activeGM?.id !== g.user.id) return;
  const version = g.modules.get(NAMESPACE)?.version ?? "";
  // once per release: the version it was shown for
  if (g.settings.get(NAMESPACE, SETTING) === version) return;

  const lines = old.map((m: any) =>
    g.i18n.format(`beaversSystemInterface.oldModule.${m.active ? "active" : "inactive"}`, {
      system: g.system.title,
      module: m.title ? `${m.title} (${m.id})` : m.id,
    }),
  );
  if (WITH_SETTINGS.includes(systemId)) lines.push(g.i18n.localize("beaversSystemInterface.oldModule.settings"));
  await ChatMessage.create({
    content: `<p><b>Beaver's System Interface ${version}</b></p>` + lines.map((l: string) => `<p>${l}</p>`).join(""),
    whisper: g.users.filter((u: any) => u.isGM).map((u: any) => u.id),
    speaker: { alias: "Beaver's System Interface" },
  });
  await g.settings.set(NAMESPACE, SETTING, version);
}
