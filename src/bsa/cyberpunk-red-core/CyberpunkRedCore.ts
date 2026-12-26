// Cyberpunk RED (cyberpunk-red-core). Was the module bsa-cyberpunk-red-core, which is no longer needed.

/** the chat card of the system's rolls: loaded from the system when needed (a path in a variable: not bundled) */
/**
 * the Foundry Roll of a CPR roll with the total of the check (dice + stat + skill + mods): before 0.93 kept in _roll,
 * since 0.93 the CPR roll is a Roll itself
 */
function rollOf(x) {
  const roll = x._roll ?? x;
  roll._total = x.resultTotal;
  return roll;
}

async function renderRollCard(roll) {
  const path = "/systems/cyberpunk-red-core/modules/chat/cpr-chat.js";
  const { default: CPRChat } = await import(path);
  return CPRChat.RenderRollCard(roll);
}

export class CyberpunkRedCore implements SystemApi {

    skillList: SkillConfig[] = [];
    _currencyComponent: Component;

    get version() {
        return 2;
    }

    get id() {
        return "cyberpunk-red-core";
    }


    async actorRollSkill(actor, skillId) {
        const pack = (game as any)["packs"].get("cyberpunk-red-core.internal_skills");
        const packItem = await pack.getDocument(skillId);
        const item = actor.items.filter(i => i.type === "skill" && packItem?.name === i.name)[0];
        if (!item || !packItem) {
            ui.notifications?.warn("I do not know skill " + skillId);
            return null;
        }
        const x = item.createRoll("skill", actor);
        const doRoll = await x.handleRollDialog({}, actor, item);
        if (doRoll) {
            await x.roll();
            await renderRollCard(x);
            return rollOf(x);
        }
        return null
    }

    async actorRollAbility(actor, abilityId) {
        const x = actor.createRoll("stat", abilityId);
        const doRoll = await x.handleRollDialog({}, actor, null);
        if (doRoll) {
            await x.roll();
            await renderRollCard(x);
            return rollOf(x);
        }
        return null
    }

    actorCurrenciesGet(actor): Currencies {
        return {"wealth": actor["system"].wealth.value};
    }

    async actorCurrenciesStore(actor, currencies: Currencies): Promise<void> {
        await actor.update({system: {wealth: {value: currencies.wealth}}});
    }

    actorSheetAddTab(sheet, html, actor, tabData: { id: string, label: string, html: string }, tabBody: string): void {
        const tabs = $(html).find('nav.navtabs-right[data-group="primary"]');
        const tabItem = $('<div class="tab-pink-underlay"><a class="tab-label text-semi tab-indent" data-tab="' + tabData.id + '" title="' + tabData.label + '">' + tabData.label + '</a></div>');
        tabs.append(tabItem);
        const body = $(html).find(".right-content-section");
        const tabContent = $('<div class="tab flexcol" style="width:inherit" data-group="primary" data-tab="' + tabData.id + '"></div>');
        body.append(tabContent);
        tabContent.append(tabBody);

        $(html).find('nav.navtabs-right[data-group="primary"] [data-tab]').on("click", e => {
            sheet.activeTab = e.currentTarget.dataset.tab;
        });
        if (sheet.tabGroups) this._rightPaneChangeTab(sheet);
    }

    /**
     * 0.93 (ApplicationV2 sheets): the right pane switches its tabs with foundry's Tabs, not with the sheet's
     * changeTab, which beavers-crafting calls to show its tab (and which throws for tabs it does not know).
     * changeTab shows a tab of the right pane itself; any other tab goes on to the sheet.
     */
    _rightPaneChangeTab(sheet): void {
        if (sheet._bsaCprChangeTab) return;
        sheet._bsaCprChangeTab = true;
        const changeTab = sheet.changeTab.bind(sheet);
        sheet.changeTab = (tab: string, group: string, options?: any) => {
            const root: HTMLElement | undefined = sheet.element instanceof HTMLElement ? sheet.element : sheet.element?.[0];
            if (!root?.querySelector(`nav.navtabs-right [data-tab="${tab}"]`)) return changeTab(tab, group, options);
            root.querySelectorAll<HTMLElement>("nav.navtabs-right [data-tab]")
                .forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
            root.querySelectorAll<HTMLElement>(".right-content-section > .tab[data-tab]")
                .forEach((d) => d.classList.toggle("active", d.dataset.tab === tab));
        };
    }

    itemSheetReplaceContent(app, html, element): void {
        let value = html.find('.item-details-name').text().trim();
        html.find('.item-details-name').html(`<input name="name" type="text" value='${value}'>`);
        html.find('.item-bottom-tabs-section').remove();
        const sheetBody = html.find('.item-bottom-content-section');
        sheetBody.addClass("flexrow");
        sheetBody.empty();
        sheetBody.append(element);
    }

    get configSkills(): SkillConfig[] {
        if (this.skillList.length === 0) {
            this.skillList = (game as any)["packs"].get("cyberpunk-red-core.internal_skills").index.map(skill => {
                return {id: skill._id, label: skill.name}
            })
        }
        return this.skillList;
    }

    get configAbilities(): AbilityConfig[] {
        return Object.entries((game as any)["i18n"].translations.CPR.global.stats)
            .filter(stat => !((stat[0].endsWith("Max") || stat[0].endsWith("Tip"))))
            .map(stat => {
                return {
                    id: stat[0],
                    label: stat[1] as string
                }
            })
    }

    get currencyComponent(): Component {
        if (!this._currencyComponent) {
            this._currencyComponent = beaversSystemInterface.componentCreate(
                {
                    type: "Currency",
                    name: "Eurobucks",
                    img: 'modules/beavers-system-interface/icons/bsa/cpr-money-stack.svg'
                });
        }
        return this._currencyComponent;
    }

    get configCurrencies(): CurrencyConfig[] {
        return [
            {
                id: "wealth",
                factor: 1,
                label: "Eurobucks",
                component: this.currencyComponent,
            }
        ]
    }

    get configCanRollAbility(): boolean {
        return true;
    }

    get configLootItemType(): string {
        return "gear";
    }

    get itemPriceAttribute(): string {
        return "system.price";
    }

    get itemQuantityAttribute(): string {
        return "system.amount";
    }


    // Cyberpunk RED's items have no weight
    get configStashActorType(): string {
        return "container";
    }
}