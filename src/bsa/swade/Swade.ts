// Savage Worlds Adventure Edition (swade). Was the module bsa-swade, which is no longer needed.
import { Settings } from "./Settings.js";

export class Swade implements SystemApi {

    get version() {
        return 1;
    }

    get id() {
        return "swade";
    }

    async actorRollSkill(actor, skillId){
        let skills = actor.items.filter(i=>i.type === "skill" && i.name.toLowerCase() === skillId.toLowerCase())
        if(skills.length === 0 ){
            skills = actor.items.filter(i=>i.type === "skill" && i.name.toLowerCase() === "unskilled attempt")
        }
        if(skills.length === 0 ) {
            throw Error(`Skill ${skillId} not found on actor`);
        }
        const skill = skills[0].id;
        const result = await actor.rollSkill(skill);
        return result;
    }

    async actorRollAbility(actor, abilityId){
        const result =  await actor.rollAttribute(abilityId);
        return result;
    }

    actorCurrenciesGet(actor):Currencies {
        return {"main":actor["system"].details.currency};
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        await actor.update({system: {details: { currency: currencies["main"]}}});
    }
    get actorSheetTabSelector():string{
        return 'nav [data-group="primary"][data-tab]';
    }

    actorSheetAddTab(sheet, html, actor, tabData:{ id: string, label: string, html: string }, tabBody:string):void {
        const tabs = $(html).find(this.actorSheetTabSelector).parent();
        const tabItem = $('<a data-action="tab" data-group="primary" class="item" data-tab="' + tabData.id + '" title="' + tabData.label + '"><span>'+tabData.label+'</span></a>');
        tabs.append(tabItem);
        const tabContent = $('<section class="gridcell sheet-body tab scrollable edges" data-group="primary" data-tab="' + tabData.id + '"></section>');
        tabs.find("section[data-tab='"+tabData.id+"']").remove();
        tabs.after(tabContent);
        tabContent.append(tabBody);
    }

    itemSheetReplaceContent(app, html, element):void {
        html.find('.main-grid > .sheet-sidebar').remove();
        html.find('.main-grid > nav.tabs').remove();
        const sheetBody = html.find('.main-grid > .sheet-body');
        sheetBody.empty();
        sheetBody.append(element);
        sheetBody.css('grid-column','1/-1');
    }

    get configSkills():SkillConfig[] {
        const skills = (game as any)['packs'].get((game as any)['settings'].get('swade', 'coreSkillsCompendium')).index.map(skill=>{
            return {
                id: skill.name,
                label: skill.name
            }
        });
        Settings.skills().split(",").filter(skill=>skill.trim()).forEach(skill=>{
            skills.push({id:skill.trim(),label:skill.trim()})
        });
        return skills;
    }

    get configAbilities():AbilityConfig[] {
        return Object.entries(CONFIG["SWADE"].attributes).map(ab => {
            // @ts-ignore
            const long = ab[1].long;
            return {
                id: ab[0],
                label: (game as any)["i18n"].localize(long)
            };
        });
    }

    get configCurrencies():CurrencyConfig[] {
        return [
            {
                id: "main",
                factor: 1,
                label: (game as any)["i18n"].localize("SWADE.Currency")
            }
        ]
    }

    get configCanRollAbility():boolean {
        return true;
    }
    get configLootItemType(): string {
        return "gear";
    }

    get itemPriceAttribute(): string {
        return "system.price";
    }

    get itemQuantityAttribute(): string {
        return "system.quantity";
    }

    get configStashActorType(): string {
        return "npc";
    }

    // pounds; currency weighs nothing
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