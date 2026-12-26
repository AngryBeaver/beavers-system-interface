// Pathfinder 1e (pf1). Was the module bsa-pf1, which is no longer needed.
// Supports pf1 11 (Foundry 13) and pf1 12 (Foundry 14): pf1 12 keeps skills as items, its rolls return
// {roll, message} and its sheets use ApplicationV2.
import { Settings } from "./Settings.js";

/** a skill id of a recipe made with pf1 11 (e.g. "acr") as pf1 12 names it ("acrobatics"); else unchanged */
export function currentSkillId(skillId: string): string {
    const getSkillId = (globalThis as any).pf1?.utils?.compat?.getSkillId;
    if (!skillId || !getSkillId) return skillId;
    try {
        return getSkillId(skillId, { warn: false }) ?? skillId;
    } catch {
        return skillId;
    }
}

export class Pf1 implements SystemApi {

    get version() {
        return 2;
    }

    get id() {
        return "pf1";
    }

    get isV12(): boolean {
        return parseInt((game as any).system.version) >= 12;
    }

    async actorRollSkill(actor, skillId){
        const id = this.isV12 ? this._skillIdV12(actor, skillId) : this._skillIdLegacy(actor, skillId);
        return this._rollOf(await actor.rollSkill(id));
    }

    /** pf1 11: an id of system.skills, or the name of a (sub)skill */
    _skillIdLegacy(actor, skillId: string): string {
        if(!Object.keys(actor.system.skills).includes(skillId)){
            Object.entries(actor.system.skills).forEach(([id,skill])=>{
                // @ts-ignore
                if(skill.name && skill.name.toLowerCase().trim() === skillId){
                   skillId = id;
                }
                // @ts-ignore
                if(skill.subSkills){
                    // @ts-ignore
                    Object.entries(skill.subSkills).forEach(([subId,subSkill])=>{
                        // @ts-ignore
                        if(subSkill.name && subSkill.name.toLowerCase().trim() === skillId){
                            skillId = `${id}.subSkills.${subId}`;
                        }
                    })
                }
            });
        }
        return skillId;
    }

    /**
     * pf1 12: the id of a skill item of the actor. An old id (e.g. "acr", "crf.subSkills.alchemy") pf1 converts itself;
     * a custom skill is found by its name.
     */
    _skillIdV12(actor, skillId: string): string {
        const skills: Map<string, any> | undefined = actor.skills;
        if (!skills || skills.has(skillId)) return skillId;
        const name = skillId.toLowerCase().trim();
        for (const [id, skill] of skills) {
            if (skill.name?.toLowerCase().trim() === name) return id;
        }
        return skillId;
    }

    /** pf1 11 returns the ChatMessage, pf1 12 {roll, message}; nothing when the roll dialog was closed */
    _rollOf(result): any {
        if (!result) return null;
        if (result.roll) return result.roll;
        return (result.rolls ?? result.message?.rolls)?.[0] ?? null;
    }

    async actorRollAbility(actor, abilityId){
        // pf1 12: actor.rollAbilityTest is deprecated and returns nothing
        const result = actor.system.rollAbility
            ? await actor.system.rollAbility(abilityId)
            : await actor.rollAbilityTest(abilityId);
        return this._rollOf(result);
    }

    actorCurrenciesGet(actor):Currencies {
        return actor["system"].currency;
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        await actor.update({system: {currency: currencies}});
    }

    actorSheetAddTab(sheet, html, actor, tabData:{ id: string, label: string, html: string }, tabBody:string):void {
        if (this.isV12) {
            this._actorSheetAddTabV12(sheet, html, tabData, tabBody);
            return;
        }
        const tabs = $(html).find('nav[data-group="primary"]');
        const tabItem = $('<a class="item" data-tab="' + tabData.id + '" title="' + tabData.label + '">'+tabData.html+'</a>');
        tabs.append(tabItem);
        const body = $(html).find(".primary-body");
        const tabContent = $('<div class="tab flexcol" data-group="primary" data-tab="' + tabData.id + '"></div>');
        body.append(tabContent);
        tabContent.append(tabBody);
    }

    /** pf1 12 (ApplicationV2): the tabs are sections next to the primary navigation */
    _actorSheetAddTabV12(sheet, html, tabData:{ id: string, label: string, html: string }, tabBody:string):void {
        const root = $(html);
        root.find(".bsa-pf1-tab").remove();
        const nav = root.find('nav.tabs[data-group="primary"]').first();
        const active = sheet.tabGroups?.primary === tabData.id ? " active" : "";
        nav.append($('<a class="item bsa-pf1-tab' + active + '" data-action="tab" data-group="primary" data-tab="' + tabData.id
            + '" data-tooltip="' + tabData.label + '">' + tabData.html + '</a>'));
        const tabContent = $('<section class="tab bsa-pf1-tab flexcol' + active + '" data-group="primary" data-tab="' + tabData.id + '"></section>');
        const lastTab = nav.parent().children('.tab[data-group="primary"]').last();
        if (lastTab.length) lastTab.after(tabContent); else nav.parent().append(tabContent);
        tabContent.append(tabBody);
    }

    get actorSheetTabSelector():string{
        return 'nav[data-group="primary"] [data-tab]';
    }

    itemSheetReplaceContent(app, html, element):void {
        html = $(html);
        if (this.isV12) {
            // pf1 12 (ApplicationV2): header and sidebar stay, navigation and tabs are replaced
            html.find('nav.sheet-navigation').remove();
            const tabs = html.find('.tab[data-group="primary"]');
            const content = $('<section class="bsa-pf1-item-content flexrow"></section>');
            if (tabs.length) tabs.first().before(content); else html.find(".window-content").append(content);
            tabs.remove();
            content.append(element);
            return;
        }
        html.find('.sheet-navigation').remove();
        var properties = html.find('.item-properties').clone();
        const sheetBody = html.find('.primary-body');
        sheetBody.addClass("flexrow");
        sheetBody.empty();
        sheetBody.append(properties);
        sheetBody.append(element);
    }

    get configSkills():SkillConfig[] {
        const customSkillString: string = Settings.customSkills();
        const skills = this.isV12 ? this._configSkillsV12() : Object.entries(CONFIG["PF1"].skills).map(skills => {
            return {
                id: skills[0],
                label: skills[1] as string
            };
        })
        customSkillString.split(",").filter(skill=>skill.trim()).forEach(skill=>{
            skills.push({id:skill.trim().toLowerCase(), label:skill.trim()})
        });
        return skills;
    }

    /** pf1 12: the skills of the skill packs the world uses (pf1 reads them when the world is ready) */
    _configSkillsV12(): SkillConfig[] {
        const packs = (globalThis as any).pf1?.utils?.packs;
        const cache = packs?.skills;
        if (!cache) {
            void packs?.generateSkillCache?.();
            return [];
        }
        const setting = (game as any).settings.get("pf1", "skills") ?? {};
        const used = (skill) =>
            !skill.extra ||
            (skill.pack === "pf1.skills-background" && setting.background) ||
            (skill.pack === "pf1.skills-consolidated" && setting.consolidated);
        return Object.entries(cache)
            .filter(([, skill]) => used(skill))
            .map(([id, skill]: [string, any]) => ({ id, label: skill.fullName ?? skill.label }));
    }

    get configAbilities():AbilityConfig[] {
        // CONFIG.PF1.abilities holds the i18n keys of the names in pf1 11 and 12
        return Object.entries(CONFIG["PF1"].abilities).map(([id, label]) => {
            return {
                id,
                label: (game as any)["i18n"].localize(label as string)
            };
        });
    }

    get configCurrencies():CurrencyConfig[] {
        return [
            {
                id: "pp",
                factor: 1000,
                label: (game as any)["i18n"].localize("PF1.Currency.Full.pp"),
            },
            {
                id: "gp",
                factor: 100,
                label: (game as any)["i18n"].localize("PF1.Currency.Full.gp"),
            },
            {
                id: "sp",
                factor: 10,
                label: (game as any)["i18n"].localize("PF1.Currency.Full.sp"),
            },
            {
                id: "cp",
                factor: 1,
                label: (game as any)["i18n"].localize("PF1.Currency.Full.cp"),
            }
        ]
    }

    get configCanRollAbility():boolean {
        return true;
    }
    get configLootItemType(): string {
        return "loot";
    }

    get itemPriceAttribute(): string {
        // pf1 12: the price is {base, unit}
        return this.isV12 ? "system.price.base" : "system.price";
    }

    get itemQuantityAttribute(): string {
        return "system.quantity";
    }

    get configStashActorType(): string {
        return "npc";
    }

    // pounds, as pf1 stores them; coins as pf1 counts them: its house rule "coin divisor" (50, 0 = weightless)
    get configWeightUnit(): string {
        return "lb";
    }

    itemWeightGet(item): number {
        const weight = item?.system?.weight;
        return Number(typeof weight === "object" ? weight?.value : weight) || 0;
    }

    itemWeightUpdate(weight: number): object {
        return {"system.weight.value": weight};
    }

    currenciesWeight(currencies: Currencies): number {
        let divisor = 50;
        try {
            divisor = Number((game as any).settings.get("pf1", "coinWeight"));
        } catch (e) {
            // older pf1: the rule of the book
        }
        if (!divisor) return 0;
        return Object.values(currencies ?? {}).reduce((w: number, n) => w + (Number(n) || 0), 0) / divisor;
    }
}
