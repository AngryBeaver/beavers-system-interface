// Starfinder (sfrpg). Was the module bsa-sfrpg, which is no longer needed.

// The world value stays under the namespace of the module bsa-sfrpg ("bsa-sfrpg.custom_skills"), so a world keeps its
// profession skills; it is shown in the settings of Beaver's System Interface.
export class Settings {
  static NAMESPACE = "bsa-sfrpg";
  static CUSTOM_SKILLS = "custom_skills";

  static init() {
    (game as any).settings.register(Settings.NAMESPACE, Settings.CUSTOM_SKILLS, {
      scope: "world",
      config: false,
      default: "",
      type: String,
    });
    (game as any).settings.register("beavers-system-interface", "sfrpgCustomSkills", {
      name: "Starfinder: profession skills",
      hint: "Skills that are globally available, separated by comma",
      scope: "world",
      config: true,
      default: Settings.customSkills(),
      requiresReload: true,
      type: String,
      onChange: (value: string) => (game as any).settings.set(Settings.NAMESPACE, Settings.CUSTOM_SKILLS, value),
    });
  }

  static customSkills(): string {
    return (game as any).settings.get(Settings.NAMESPACE, Settings.CUSTOM_SKILLS) || "";
  }
}
