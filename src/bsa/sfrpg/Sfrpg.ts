// Starfinder (sfrpg). Was the module bsa-sfrpg, which is no longer needed.
import { Settings } from "./Settings.js";

export class Sfrpg implements SystemApi {

    get version() {
        return 2;
    }

    get id() {
        return "sfrpg";
    }
    async actorRollSkill(actor, skillId){
        let skill = actor.system.skills[skillId];
        if(!skill){
            Object.entries(actor.system.skills).forEach(([id,s])=> {
                // @ts-ignore
                if(s.subname && "pro"+s.subname.toLowerCase().trim() === skillId) {
                    skillId = id;
                    skill = s;
                }
            });
        }
        if(!skill){
            ui.notifications?.error("skill not found on actor");
            return null;
        }
        await actor.rollSkillCheck(skillId,skill);
        return this.waitForChatMessage()
    }

    async waitForChatMessage(maxTime = 5000):Promise<Roll|null> {
        return new Promise((resolve, reject) => {
            let hookId;
            hookId = Hooks.once("createChatMessage", (chatMessage, options, userId) => {
                clearTimeout(timeout);
                if(!chatMessage.rolls){
                    resolve(null);
                }
                resolve(chatMessage.rolls[0]);
            });
            const timeout = setTimeout(() => {
                Hooks.off("createChatMessage", hookId); // Destroy the hook to prevent it from lingering
                resolve(null); // Return `null` or handle however you want after a timeout
            }, maxTime);
        });
    }


    async actorRollAbility(actor, abilityId){
        await actor.rollAbility(abilityId);
        return this.waitForChatMessage();
    }

    actorCurrenciesGet(actor):Currencies {
        return {"credit":actor["system"].currency.credit};
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        await actor.update({system: {currency: currencies}});
    }

    actorSheetAddTab(sheet, html, actor, tabData:{ id: string, label: string, html: string }, tabBody:string):void {
        const tabs = $(html).find('nav[data-group="primary"]');
        const tabItem = $('<a class="item" data-tab="' + tabData.id + '" title="' + tabData.label + '">'+tabData.label+'</a>');
        tabs.append(tabItem);
        const body = $(html).find(".sheet-body");
        const tabContent = $('<div class="tab flexcol" data-group="primary" data-tab="' + tabData.id + '"></div>');
        body.append(tabContent);
        tabContent.append(tabBody);
    }

    itemSheetReplaceContent(app, html, element):void {
        html.find('.sheet-navigation').remove();
        var properties = html.find('.item-properties').clone();
        const sheetBody = html.find('.sheet-body');
        sheetBody.addClass("flexrow");
        sheetBody.empty();
        sheetBody.append(properties);
        sheetBody.append(element);
    }

    get configSkills():SkillConfig[] {
        const customSkillString: string = Settings.customSkills();
        const skills = Object.entries(CONFIG["SFRPG"].skills).map(skills => {
            return {
                id: skills[0],
                label: skills[1] as string
            };
        })
        customSkillString.split(",").filter(skill => skill.trim()).forEach(skill=>{
            skills.push({id:"pro"+skill.trim().toLowerCase(), label:skill.trim()})
        });
        return skills;
    }

    get configAbilities():AbilityConfig[] {
        return Object.entries(CONFIG["SFRPG"].abilities).map(ab => {
            return {
                id: ab[0],
                label:ab[1] as string
            };
        });
    }

    get configCurrencies():CurrencyConfig[] {
        return [
            {
                id: "credit",
                factor: 1,
                label: (game as any)["i18n"].localize("SFRPG.Currencies.Credits"),
            }
        ]
    }

    get configCanRollAbility():boolean {
        return true;
    }
    get configLootItemType(): string {
        return "goods";
    }

    get itemPriceAttribute(): string {
        return "system.price";
    }

    get itemQuantityAttribute(): string {
        return "system.quantity";
    }


    get configStashActorType(): string {
        return "npc2";
    }

    // bulk: "L" (light) counts 0.1, "-" nothing; credits weigh nothing
    get configWeightUnit(): string {
        return "bulk";
    }

    itemWeightGet(item): number {
        const bulk = String(item?.system?.bulk ?? "").trim().toUpperCase();
        if (bulk === "L") return 0.1;
        return Number(bulk) || 0;
    }

    itemWeightUpdate(weight: number): object {
        const bulk = weight >= 1 ? String(Math.round(weight)) : weight > 0 ? "L" : "-";
        return {"system.bulk": bulk};
    }
}
