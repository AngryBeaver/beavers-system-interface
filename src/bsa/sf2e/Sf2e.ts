// Starfinder Second Edition (sf2e): built from the pf2e code base (CONFIG.PF2E, the same actor and item API).
// Money is credits: the system keeps them on credstick items and adds / removes them itself (actor.inventory).
export class Sf2e implements SystemApi {

    get version() {
        return 1;
    }

    get id() {
        return "sf2e";
    }

    async actorRollSkill(actor, skillId){
        return await actor.skills[skillId].check.roll()
    }

    async actorRollAbility(actor, abilityId){
        throw Error("sf2e: ability checks are not supported");
        return null;
    }

    actorCurrenciesGet(actor):Currencies {
        return { credits: Number(actor.inventory?.currency?.credits) || 0 };
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        const diff = (Number(currencies.credits) || 0) - this.actorCurrenciesGet(actor).credits;
        if (diff > 0) await actor.inventory.addCurrency({ credits: diff });
        if (diff < 0 && !(await actor.inventory.removeCurrency({ credits: -diff }, { byValue: false }))) {
            throw Error("sf2e: not enough credits on " + actor.name);
        }
    }

    actorSheetAddTab(sheet, html, actor, tabData:{ id: string, label: string, html: string }, tabBody:string):void {
        const tabs = $(html).find('nav[data-group="primary"]');
        const tabItem = $('<a class="item" data-tab="' + tabData.id + '" title="' + tabData.label + '">'+tabData.html+'</a>');
        tabs.append(tabItem);
        const body = $(html).find(".sheet-content");
        const tabContent = $('<div class="tab" data-group="primary" data-tab="' + tabData.id + '"></div>');
        body.append(tabContent);
        tabContent.append(tabBody);
    }

    get actorSheetTabSelector():string{
        return 'nav[data-group="primary"] [data-tab]';
    }

    itemSheetReplaceContent(app, html, element):void {
        html.find('.sheet-navigation').remove();
        html.find('.sheet-tabs').remove();
        const sheetBody = html.find('.sheet-content');
        sheetBody.empty();
        sheetBody.append(element);
    }

    get configSkills():SkillConfig[] {
        if(CONFIG["PF2E"].skillList) {
            return Object.entries(CONFIG["PF2E"].skillList).map(skills => {
                return {
                    id: skills[0],
                    label: (game as any)["i18n"].localize(skills[1])
                };
            })
        }
        return Object.entries(CONFIG["PF2E"].skills).map((entry)=>{
            return {
                id: entry[0],
                // @ts-ignore
                label: (game as any)["i18n"].localize(entry[1].label)
            };
        })
    }

    get configAbilities():AbilityConfig[] {
        return Object.entries(CONFIG["PF2E"].abilities).map(ab => {
            return {
                id: ab[0],
                label: (game as any)["i18n"].localize(ab[1])
            };
        });
    }

    get configCurrencies():CurrencyConfig[] {
        return [{ id: "credits", factor: 1, label: (game as any)["i18n"].localize("PF2E.Currency.credits") }];
    }

    get configCanRollAbility():boolean {
        return false;
    }
    get configLootItemType(): string {
        return "treasure";
    }

    get itemPriceAttribute(): string {
        return "system.price";
    }

    get itemQuantityAttribute(): string {
        return "system.quantity";
    }

    // sf2e's loot actor type; credits weigh nothing
    get configStashActorType(): string {
        return "loot";
    }

    get configWeightUnit(): string {
        return "bulk";
    }

    // bulk of one item: light bulk is 0.1; "per" items share the value
    itemWeightGet(item): number {
        const bulk = item?.system?.bulk;
        return (Number(bulk?.value) || 0) / (Number(bulk?.per) || 1);
    }

    itemWeightUpdate(weight: number): object {
        const bulk = weight >= 1 ? Math.round(weight) : weight > 0 ? 0.1 : 0;
        return {"system.bulk.value": bulk};
    }
}
