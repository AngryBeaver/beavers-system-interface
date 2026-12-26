// Daggerheart (Foundryborne's system "daggerheart", Foundry v14). Built in since 2.6.0, there never was a separate bsa module.
//  - checks: the six traits (agility … knowledge) with a difficulty, rolled with the system's duality roll (its dialog,
//    chat card, hope / fear); daggerheart has no skills (experiences are free text per character)
//  - money: gold as coins, handfuls, bags, chests (10 of one = 1 of the next); only those the world's homebrew enables
//  - items: loot (system.quantity); items have no price

const g = () => game as any;

/** the gold denominations from the lowest: its key on the actor (system.gold.<key>) and its worth in the lowest */
const GOLD = [
  { id: "coins", factor: 1 },
  { id: "handfuls", factor: 10 },
  { id: "bags", factor: 100 },
  { id: "chests", factor: 1000 },
];

export class Daggerheart implements SystemApi {
  get version() {
    return 2;
  }

  get id() {
    return "daggerheart";
  }

  async actorRollSkill(actor, skillId): Promise<Roll | null> {
    // @ts-ignore
    ui.notifications.warn("Daggerheart has no skills, use a trait check");
    return null;
  }

  /**
   * a trait roll (duality dice + trait) with the system's dialog and chat card. The roll carries isCritical (matching
   * duality dice: a success whatever the difficulty) and withHope / withFear.
   */
  async actorRollAbility(actor, abilityId): Promise<Roll | null> {
    const context = await actor.rollTrait(abilityId);
    return context?.evaluated ?? null;
  }

  /** the denominations the world uses (homebrew settings of the system can switch some off and rename them) */
  get _gold() {
    const currency = g().system?.settings?.homebrew?.currency ?? {};
    return GOLD.filter((c) => currency[c.id]?.enabled !== false).map((c) => ({
      ...c,
      label: g().i18n.localize(currency[c.id]?.label || c.id),
    }));
  }

  actorCurrenciesGet(actor): Currencies {
    const gold = actor.system?.gold ?? {};
    return Object.fromEntries(this._gold.map((c) => [c.id, Number(gold[c.id]) || 0]));
  }

  async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
    await actor.update({ system: { gold: currencies } });
  }

  get configCurrencies(): CurrencyConfig[] {
    // highest first, as the other adapters
    return [...this._gold].reverse().map((c) => ({ id: c.id, factor: c.factor, label: c.label }));
  }

  /** ApplicationV2 sheet: foundry switches tabs for links with data-action="tab" (as swnr) */
  actorSheetAddTab(sheet, html, actor, tabData: { id: string; label: string; html: string }, tabBody: string): void {
    const root = $(sheet.element instanceof HTMLElement ? sheet.element : sheet.element?.[0] ?? html);
    const nav = root.find('nav.sheet-tabs[data-group="primary"]');
    if (nav.length === 0) return;
    const group = "primary";
    const body = root.find(`.tab[data-group="${group}"]`).first().parent();
    root.find(`[data-group="${group}"][data-tab="${tabData.id}"]`).remove();
    const tabItem = $(
      `<a data-action="tab" data-group="${group}" data-tab="${tabData.id}" data-tooltip="${tabData.label}"><span>${tabData.label}</span></a>`,
    );
    const tabContent = $(`<section class="tab flexcol beavers-tab" data-group="${group}" data-tab="${tabData.id}"></section>`);
    if (sheet.tabGroups?.[group] === tabData.id) {
      nav.find(`[data-group="${group}"]`).removeClass("active");
      body.children(".tab").removeClass("active");
      tabItem.addClass("active");
      tabContent.addClass("active");
    }
    nav.append(tabItem);
    body.append(tabContent);
    tabContent.append(tabBody);
    // beavers-crafting asks for its tab by setting activeTab and calls changeTab on every render: used once, or the
    // user could not leave the tab (foundry keeps the active tab in tabGroups itself)
    if (!sheet._bsaDaggerheartChangeTab) {
      sheet._bsaDaggerheartChangeTab = true;
      const changeTab = sheet.changeTab.bind(sheet);
      sheet.changeTab = (tab, tabGroup, options) => {
        if (sheet.activeTab === tab) delete sheet.activeTab;
        return changeTab(tab, tabGroup, options);
      };
    }
  }

  itemSheetReplaceContent(app, html, element): void {
    const content = html.find(".window-content");
    content.css("overflow-y", "auto");
    content.empty();
    content.append(element);
  }

  get configSkills(): SkillConfig[] {
    return [];
  }

  get configAbilities(): AbilityConfig[] {
    const traits = (CONFIG as any).DH?.ACTOR?.abilities ?? {};
    return Object.entries(traits).map(([id, trait]: [string, any]) => ({ id, label: g().i18n.localize(trait.label ?? id) }));
  }

  get configCanRollAbility(): boolean {
    return true;
  }

  get configLootItemType(): string {
    return "loot";
  }

  /** daggerheart items have no price */
  get itemPriceAttribute(): string {
    return "flags.beavers-system-interface.price";
  }

  get itemQuantityAttribute(): string {
    return "system.quantity";
  }
    // the only Daggerheart actor type that takes every item; items have no weight
    get configStashActorType(): string {
        return "character";
    }
}
