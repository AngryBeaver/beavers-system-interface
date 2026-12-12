// Pathfinder 1e (pf1). Was the module bsa-pf1, which is no longer needed.

// The world value stays under the namespace of the module bsa-pf1 ("bsa-pf1.custom_skills"), so a world keeps its
// custom skills; it is shown in the settings of Beaver's System Interface.
export class Settings {
  static NAMESPACE = "bsa-pf1";
  static CUSTOM_SKILLS = "custom_skills";

  static init() {
    (game as any).settings.register(Settings.NAMESPACE, Settings.CUSTOM_SKILLS, {
      scope: "world",
      config: false,
      default: "",
      type: String,
    });
    (game as any).settings.register("beavers-system-interface", "pf1CustomSkills", {
      name: "Pathfinder 1e: custom skills",
      hint: "Skills available in every recipe, separated by comma",
      scope: "world",
      config: true,
      default: Settings.customSkills(),
      type: String,
      onChange: (value: string) => (game as any).settings.set(Settings.NAMESPACE, Settings.CUSTOM_SKILLS, value),
    });
  }

  /** the value of bsa-pf1 until it is changed here */
  static customSkills(): string {
    return (game as any).settings.get(Settings.NAMESPACE, Settings.CUSTOM_SKILLS) || "";
  }
}
