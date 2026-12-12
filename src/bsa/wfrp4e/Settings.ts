// Warhammer Fantasy Roleplay 4th / 5th Edition (wfrp4e). Was the module bsa-wfrp4e, which is no longer needed.

// The world values stay under the namespace of the module bsa-wfrp4e ("bsa-wfrp4e.skills", "bsa-wfrp4e.allowCritical"),
// so a world keeps them; they are shown in the settings of Beaver's System Interface.
export class Settings {
  static NAMESPACE = "bsa-wfrp4e";
  static SKILLS = "skills";
  static ALLOW_CRITICAL = "allowCritical";

  static init() {
    const settings = (game as any).settings;
    settings.register(Settings.NAMESPACE, Settings.SKILLS, { scope: "world", config: false, default: "", type: String });
    settings.register(Settings.NAMESPACE, Settings.ALLOW_CRITICAL, { scope: "world", config: false, default: false, type: Boolean });
    settings.register("beavers-system-interface", "wfrp4eSkills", {
      name: "Warhammer: additional skills",
      hint: "Skill names separated by comma",
      scope: "world",
      config: true,
      default: Settings.skills(),
      requiresReload: true,
      type: String,
      onChange: (value: string) => settings.set(Settings.NAMESPACE, Settings.SKILLS, value),
    });
    settings.register("beavers-system-interface", "wfrp4eAllowCritical", {
      name: "Warhammer: allow critical rolls",
      hint: "Allow critical success and failures e.g. one roll can produce multiple fails or success",
      scope: "world",
      config: true,
      default: Settings.allowCritical(),
      type: Boolean,
      onChange: (value: boolean) => settings.set(Settings.NAMESPACE, Settings.ALLOW_CRITICAL, value),
    });
  }

  static skills(): string {
    return (game as any).settings.get(Settings.NAMESPACE, Settings.SKILLS) || "";
  }

  static allowCritical(): boolean {
    return !!(game as any).settings.get(Settings.NAMESPACE, Settings.ALLOW_CRITICAL);
  }
}
