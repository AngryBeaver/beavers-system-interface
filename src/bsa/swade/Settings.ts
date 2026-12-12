// Savage Worlds Adventure Edition (swade). Was the module bsa-swade, which is no longer needed.

// The world value stays under the namespace of the module bsa-swade ("bsa-swade.skills"), so a world keeps its
// additional skills; it is shown in the settings of Beaver's System Interface.
export class Settings {
  static NAMESPACE = "bsa-swade";
  static SKILLS = "skills";

  static init() {
    (game as any).settings.register(Settings.NAMESPACE, Settings.SKILLS, {
      scope: "world",
      config: false,
      default: "",
      type: String,
    });
    (game as any).settings.register("beavers-system-interface", "swadeSkills", {
      name: "Savage Worlds: additional skills",
      hint: "Skill names separated by comma",
      scope: "world",
      config: true,
      default: Settings.skills(),
      requiresReload: true,
      type: String,
      onChange: (value: string) => (game as any).settings.set(Settings.NAMESPACE, Settings.SKILLS, value),
    });
  }

  static skills(): string {
    return (game as any).settings.get(Settings.NAMESPACE, Settings.SKILLS) || "";
  }
}
