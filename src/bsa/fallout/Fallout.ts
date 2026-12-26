// Fallout 2d20 (fallout). Was the module bsa-fallout, which is no longer needed.
export class Fallout implements SystemApi {

    /** the skill items of the system's skill compendium, read in init (before the checks are created) */
    packSkills: any[] = [];

    get version() {
        return 2;
    }

    get id() {
        return "fallout";
    }

    async init(): Promise<void> {
        let skillsCompendium: string = "";
        try {
            skillsCompendium = (game as any).settings.get("fallout", "skillsCompendium");
        } catch (e) {
            // older fallout versions have no such setting
        }
        if (!skillsCompendium) skillsCompendium = "fallout.skills";
        this.packSkills = (await (game as any).packs.get(skillsCompendium)?.getDocuments()) ?? [];
    }

    /** the 2d20 roll dialog of the system; null when the actor has no such skill or the dialog was closed */
    async rollSkillDialog(actor, skillName): Promise<any | null> {
        const item = actor.items.find(i => i.type === "skill" && i.name === skillName);
        if (!item) return null;
        // @ts-ignore
        const result = await fallout.Dialog2d20.createDialog({
            rollName: skillName,
            diceNum: 2,
            attribute: actor.system.attributes[item.system.defaultAttribute].value,
            skill: item.system.value,
            tag: item.system.tag,
            complication: parseInt(actor.system.complication)
        });
        if (!result?.dicesRolled) return null;
        return {item, result};
    }

    async actorRollSkill(actor, skillName): Promise<Roll | null> {
        const rolled = await this.rollSkillDialog(actor, skillName);
        if (!rolled) return null;
        let totalFake = 0;
        rolled.result.dicesRolled.forEach(d => {
            totalFake += d.success;
        });
        rolled.result.roll._total = totalFake;
        return rolled.result.roll;
    }

    async actorRollAbility(actor, abilityId): Promise<Roll | null> {
        throw new Error("can not do this")
    }

    actorCurrenciesGet(actor): Currencies {
        return {caps: actor["system"].currency.caps};
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        await actor.update({system: {currency: currencies}});
    }

    actorSheetAddTab(sheet, html, actor, tabData: { id: string, label: string, html: string }, tabBody: string): void {
        const tabs = $(html).find('nav[data-group="primary"]');
        const tabItem = $('<a class="item" data-tab="' + tabData.id + '" title="' + tabData.label + '">' + tabData.html + '</a>');
        tabs.append(tabItem);
        const body = $(html).find(".sheet-body");
        const tabContent = $('<div class="tab flexcol" data-group="primary" data-tab="' + tabData.id + '"></div>');
        body.append(tabContent);
        tabContent.append(tabBody);
    }

    itemSheetReplaceContent(app, html, element): void {
        html.find('.sheet-tabs').remove();
        const sheetBody = html.find('.sheet-body');
        sheetBody.addClass("flexrow");
        sheetBody.empty();
        sheetBody.append(element);
    }

    get configSkills(): SkillConfig[] {
        return this.packSkills.map(i => ({id: i.name, label: i.name}));
    }

    get configAbilities(): AbilityConfig[] {
        return Object.entries(CONFIG["FALLOUT"].attributes).map(([key, value]) => {
            return {
                id: key,
                label: (game as any)["i18n"].localize(value)
            };
        });
    }

    get configCurrencies(): CurrencyConfig[] {
        return [
            {
                id: "caps",
                factor: 1,
                label: "CAPS",
            }
        ]
    }

    get configCanRollAbility(): boolean {
        return false;
    }

    get configLootItemType(): string {
        return "miscellany";
    }

    get itemPriceAttribute(): string {
        return "system.cost";
    }

    get itemQuantityAttribute(): string {
        return "system.quantity";
    }

    get configStashActorType(): string {
        return "npc";
    }

    // pounds; caps weigh nothing
    get configWeightUnit(): string {
        return "lb";
    }

    itemWeightGet(item): number {
        return Number(item?.system?.weight) || 0;
    }

    itemWeightUpdate(weight: number): object {
        return {"system.weight": weight};
    }
}
