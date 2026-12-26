import { SelectDialog } from "./apps/SelectDialog.js";
import { Initiator } from "./classes/Initiator.js";

export class CoreSystem implements BeaverSystem {
  _version: number = 2;
  _implementation: SystemApi;
  _modules: string[] = [];
  _configCurrencies: CurrencyConfig[];
  _extensions: { [moduleName: string]: Partial<Extension> } = {};
  _testClasses: { [name: string]: TestClass<any> } = {};
  /** system of the built-in adaptation (src/bsa/<system>) in use, it wins over separately installed bsa modules */
  _builtin?: string;
  _builtinTestTypes = new Set<string>();

  checkValidity() {
    if (this._modules.length > 0 && this._implementation === undefined) {
      // @ts-ignore
      ui.notifications.error(
        "Beavers System Interface | missing module BSA - " +
        (game as foundry.Game).system.id +
          " <a href='https://github.com/AngryBeaver/beavers-system-interface/wiki/BSA-x-links'>module links</a>",
        { permanent: true },
      );
      console.error("The following modules will not work", this._modules);
      throw Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.SystemNotFound"));
    }
    if (this._modules.length === 0) {
      console.warn((game as foundry.Game)["i18n"].localize("beaversSystemInterface.NoModulesRegistered"));
    }
    if (this._implementation === undefined) {
      console.warn((game as foundry.Game)["i18n"].localize("beaversSystemInterface.NoImplementationRegistered"));
    }
  }

  registerTestClass<T extends string>(clazz: TestClass<T>) {
    if (this._builtinTestTypes.has(clazz.type)) {
      console.info(`Beavers System Interface | test ${clazz.type} of a bsa module ignored, the built-in bsa-${this._builtin} provides it`);
      return;
    }
    this._testClasses[clazz.type] = clazz;
  }

  /** test classes of the built-in adaptation, they replace those of a separately installed bsa module */
  registerBuiltinTestClass<T extends string>(clazz: TestClass<T>) {
    this._testClasses[clazz.type] = clazz;
    this._builtinTestTypes.add(clazz.type);
  }

  get testClasses() {
    return { ...this._testClasses };
  }

  initiator(data: InitiatorData): InitiatorI {
    return new Initiator(data);
  }

  addModule(name: string) {
    this._modules.push(name);
  }

  addExtension(moduleName: string, extension: Partial<Extension>) {
    this._extensions[moduleName] = this._extensions[moduleName] || {};
    Object.entries(extension).forEach(([key, value]) => {
      this._extensions[moduleName][key] = value;
    });
  }

  register(implementation) {
    if (implementation.id !== (game as foundry.Game)["system"].id) return;
    if (this._builtin) {
      console.info(`Beavers System Interface | bsa module for ${implementation.id} ignored, the built-in bsa-${this._builtin} is used`);
      return;
    }
    this._implementation = implementation;
  }

  /** the adaptation that ships with beavers-system-interface (src/bsa/<system>) */
  registerBuiltin(implementation) {
    this._implementation = implementation;
    this._builtin = implementation.id;
  }
  async init() {
    if (this._implementation?.init !== undefined) {
      await this._implementation.init();
      const configCurrencies = beaversSystemInterface.configCurrencies;
      for (const currency of configCurrencies) {
        if (currency.uuid != undefined) {
          const currencyItem = await beaversSystemInterface.uuidToDocument(currency.uuid);
          currency.component = beaversSystemInterface.componentFromEntity(currencyItem);
        } else {
          return;
        }
      }
      this._configCurrencies = configCurrencies;
    }
  }

  get id(): string {
    return this._implementation.id;
  }

  get version(): number {
    return this._implementation.version;
  }

  get configSkills(): SkillConfig[] {
    this._checkImplementation();
    if (this._implementation?.configSkills !== undefined) {
      return this._implementation.configSkills;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + " configSkills",
      );
    }
  }

  get configAbilities(): AbilityConfig[] {
    this._checkImplementation();
    if (this._implementation?.configAbilities !== undefined) {
      return this._implementation.configAbilities;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + " configAbilities",
      );
    }
  }

  get configCurrencies(): CurrencyConfig[] {
    if (this._configCurrencies) {
      return this._configCurrencies;
    }
    if (this._implementation?.configCurrencies !== undefined) {
      return this._implementation.configCurrencies;
    } else {
      this._checkImplementation();
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + " configCurrencies",
      );
    }
  }

  get configCanRollAbility(): boolean {
    this._checkImplementation();
    if (this._implementation?.configCanRollAbility !== undefined) {
      return this._implementation.configCanRollAbility;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + " configCanRollAbility",
      );
    }
  }

  get configLootItemType(): string {
    this._checkImplementation();
    if (this._implementation?.configLootItemType !== undefined) {
      return this._implementation.configLootItemType;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + " configLootItemType",
      );
    }
  }

  currenciesToLowestValue(currencies: Currencies): number {
    let result = 0;
    this.configCurrencies.forEach((currency) => {
      result = result + (currencies[currency.id] | 0) * currency.factor;
    });
    return result;
  }

  currencyToCurrencies(lowestValue: number): Currencies {
    const sortedSystemCurrencies = this.configCurrencies.sort((a, b) => {
      if (a.factor < b.factor) {
        return 1;
      }
      if (a.factor > b.factor) {
        return -1;
      }
      return 0;
    });
    const result = {};
    sortedSystemCurrencies.forEach((currency) => {
      result[currency.id] = Math.floor(lowestValue / currency.factor);
      lowestValue = lowestValue - result[currency.id] * currency.factor;
    });
    return result;
  }

  actorRollAbility(actor, abilityId: string): Promise<Roll | null> {
    this._checkImplementation();
    if (this._implementation?.actorRollAbility !== undefined) {
      return this._implementation.actorRollAbility(actor, abilityId);
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorRollAbility",
      );
    }
  }

  actorRollSkill(actor, skillId: string): Promise<Roll | null> {
    this._checkImplementation();
    if (this._implementation?.actorRollSkill !== undefined) {
      return this._implementation.actorRollSkill(actor, skillId);
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorRollSkill",
      );
    }
  }

  actorRollTool(actor, item): Promise<Roll | null> {
    this._checkImplementation();
    if (this._implementation?.actorRollTool !== undefined) {
      return this._implementation.actorRollTool(actor, item);
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorRollTool",
      );
    }
  }

  actorCurrenciesGet(actor): Currencies {
    if (this._implementation?.actorCurrenciesGet !== undefined) {
      return this._implementation.actorCurrenciesGet(actor);
    } else {
      if (this._configCurrencies === undefined) {
        this._checkImplementation();
        throw Error(
          (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorGetCurrencies",
        );
      }
      return this._actorCurrenciesGet(actor);
    }
  }

  _actorCurrenciesGet(actor): Currencies {
    const result: Currencies = {};
    beaversSystemInterface.configCurrencies.forEach((currency) => {
      const actorFindings = beaversSystemInterface.itemListComponentFind(actor.items, currency.component);
      result[currency.id] = actorFindings.quantity;
    });
    return result;
  }

  currenciesSum(source: Currencies, add: Currencies, doExchange: boolean): Currencies {
    if (doExchange) {
      return this._currenciesSumExchange(source, add);
    } else {
      return this._currenciesSumExact(source, add);
    }
  }

  _currenciesSumExchange(source: Currencies, add: Currencies): Currencies {
    const actorValue = beaversSystemInterface.currenciesToLowestValue(source);
    const addValue = beaversSystemInterface.currenciesToLowestValue(add);
    const result = actorValue + addValue;
    if (result < 0) {
      throw new Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.NotEnoughMoney"));
    }
    return beaversSystemInterface.currencyToCurrencies(result);
  }
  _currenciesSumExact(source: Currencies, add: Currencies): Currencies {
    // the coins not added stay as the actor has them (an adapter may store every coin: pf2e)
    let resultCurrencies = { ...(source ?? {}) };
    for (const [key, value] of Object.entries(add)) {
      // a coin the actor has none of yet counts 0 (a new pf1 character has no currency, a pf2e actor no coin items)
      const sum = (Number(source?.[key]) || 0) + (Number(value) || 0);
      if (sum < 0) {
        throw new Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.NotEnoughMoney"));
      }
      resultCurrencies[key] = sum;
    }
    return resultCurrencies;
  }

  async actorCurrenciesAdd(actor, currencies: Currencies, doExchange: boolean = true): Promise<void> {
    if (this._implementation?.actorCurrenciesAdd !== undefined) {
      if (doExchange) {
        console.warn("actorCurrenciesAdd is deprecated plz upgrade your bsa-x module");
      } else {
        ui.notifications?.error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.VersionsMismatch"));
        throw Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.VersionsMismatch"));
      }
      return await this._implementation.actorCurrenciesAdd(actor, currencies);
    }
    const actorCurrencies = beaversSystemInterface.actorCurrenciesGet(actor);
    let resultCurrencies = this.currenciesSum(actorCurrencies, currencies, doExchange);
    if (this._implementation?.actorCurrenciesStore !== undefined) {
      return await this._implementation.actorCurrenciesStore(actor, resultCurrencies);
    } else {
      if (this._configCurrencies === undefined) {
        throw Error(
          (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorCurrenciesAdd",
        );
      }
      await this._actorStoreCurrency(actor, resultCurrencies);
    }
  }

  async _actorStoreCurrency(actor, resultCurrencies: Currencies): Promise<void> {
    actor = await fromUuid(actor.uuid);
    const deleteItems: string[] = [];
    const createItems: any[] = [];
    //delete all previous currency items
    beaversSystemInterface.configCurrencies.forEach((currency) => {
      const actorFindings = beaversSystemInterface.itemListComponentFind(actor.items, currency.component);
      if (actorFindings.quantity > 0) {
        deleteItems.push(...actorFindings.components.map((c) => c.id));
      }
    });
    //add currency
    for (const [key, value] of Object.entries(resultCurrencies)) {
      const configCurrency = this.configCurrencies.find((c) => c.id === key);
      if (configCurrency === undefined) {
        throw new Error("currency" + key + " not valid");
      }
      const item = await beaversSystemInterface.uuidToDocument(configCurrency.uuid);
      const itemData = item.toObject();
      this.objectAttributeSet(itemData, beaversSystemInterface.itemQuantityAttribute, value);
      if ((value as number) > 0) {
        createItems.push(itemData);
      }
    }
    await actor.deleteEmbeddedDocuments("Item", deleteItems);
    await actor.createEmbeddedDocuments("Item", createItems);
  }

  actorCurrenciesCanAdd(actor: Actor, currencies: Currencies): boolean {
    const actorCurrencies = this.actorCurrenciesGet(actor);
    const payValue = this.currenciesToLowestValue(currencies);
    const actorValue = this.currenciesToLowestValue(actorCurrencies);
    return 0 <= actorValue + payValue;
  }

  get actorSheetTabSelector(): string {
    this._checkImplementation();
    if (this._implementation?.actorSheetTabSelector !== undefined) {
      return this._implementation.actorSheetTabSelector;
    } else {
      return '[data-group="primary"] [data-tab]';
    }
  }

  actorSheetAddTab(
    sheet,
    html,
    actor: Actor,
    tabData: { id: string; label: string; html: string },
    tabBody: string,
  ): void {
    this._checkImplementation();
    if (this._implementation?.actorSheetAddTab !== undefined) {
      return this._implementation.actorSheetAddTab(sheet, html, actor, tabData, tabBody);
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "actorSheetAddTab",
      );
    }
  }

  itemSheetReplaceContent(app, html, element): void {
    if (this._implementation?.itemSheetReplaceContent !== undefined) {
      return this._implementation.itemSheetReplaceContent(app, html, element);
    } else {
      html.find(".sheet-body").empty();
      html.find(".sheet-body").append(element);
    }
  }

  itemListComponentFind(itemList, component: ComponentData): { components: Component[]; quantity: number } {
    const resultComponent = beaversSystemInterface.componentCreate(component);
    const result = {
      quantity: 0,
      components: [] as Component[],
    };
    itemList.forEach((i) => {
      const componentItem = beaversSystemInterface.componentFromEntity(i);
      if (resultComponent.isSame(componentItem)) {
        result.components.push(componentItem);
        result.quantity = result.quantity + componentItem.quantity;
      }
    });
    return result;
  }
  //isSame does not mean they are  Equivalent isSame can be not symetrical !
  async actorComponentListAdd(actor, componentList: Component[]): Promise<ItemChange> {
    //unique Components
    const uniqueComponents: Component[] = [];
    componentList.forEach((component) => {
      const result = beaversSystemInterface.componentCreate(component);
      let exists = false;
      uniqueComponents.forEach((uniqueComponent) => {
        if (uniqueComponent.isSame(component) && component.isSame(uniqueComponent)) {
          exists = true;
          uniqueComponent.quantity = uniqueComponent.quantity + result.quantity;
        }
      });
      if (!exists) {
        uniqueComponents.push(beaversSystemInterface.componentCreate(component));
      }
    });
    //create ItemChange from unique components;
    const itemChange: ItemChange = {
      create: [],
      update: [],
      merge: [],
      delete: [],
    };
    for (const component of uniqueComponents) {
      const actorFindings = beaversSystemInterface.itemListComponentFind(actor.items, component);
      if (actorFindings.quantity != 0) {
        const remainingQuantity = component.quantity + actorFindings.quantity;
        if (remainingQuantity < 0) {
          throw new Error(
            "Beavers System Interface | " +
              (game as foundry.Game)["i18n"].localize("beaversSystemInterface.RemainingQuantityLessThenZero") +
              component.name,
          );
        }
        let equivalentQuantity = 0;
        const equivalentComponent: Component[] = [];
        const rest: Component[] = [];
        actorFindings.components.forEach((c) => {
          if (c.isSame(component) && component.isSame(c)) {
            equivalentQuantity += c.quantity;
            equivalentComponent.push(c);
          } else {
            rest.push(c);
          }
        });
        let remainingEquivalentQuantity = equivalentQuantity + component.quantity;
        //equivalentComponents are not enough
        if (remainingEquivalentQuantity <= 0) {
          //remove all equivalentComponents
          if (equivalentComponent[0]) {
            const entity = await equivalentComponent[0].getEntity();
            component.jsonData = entity.toObject();
            itemChange.delete.push(component);
            itemChange.merge.push(...equivalentComponent.map((c) => c.id));
          }
          for (const c of rest) {
            remainingEquivalentQuantity += c.quantity;
            if (remainingEquivalentQuantity <= 0) {
              const entity = await c.getEntity();
              c.jsonData = entity.toObject();
              itemChange.delete.push(c);
              itemChange.merge.push(c.id);
            }
            if (remainingEquivalentQuantity > 0) {
              const update = { _id: c.id };
              this.objectAttributeSet(
                update,
                beaversSystemInterface.itemQuantityAttribute,
                remainingEquivalentQuantity,
              );
              itemChange.update.push(update);
              break;
            }
          }
        } else {
          //equivalentComponents are enough update those
          const ec = equivalentComponent.shift();
          if (ec) {
            const update = { _id: ec.id };
            this.objectAttributeSet(update, beaversSystemInterface.itemQuantityAttribute, remainingEquivalentQuantity);
            itemChange.update.push(update);
            itemChange.merge.push(...equivalentComponent.map((c) => c.id));
          }
        }
      } else {
        if (component.quantity < 0) {
          throw new Error(
            "Beavers System Interface | " +
              (game as foundry.Game)["i18n"].localize("beaversSystemInterface.RemainingQuantityLessThenZero") +
              component.name,
          );
        }
        if (component.quantity != 0) {
          const entity = await component.getEntity();
          const data = entity.toObject(true);
          // @ts-ignore
          data.flags = foundry.utils.mergeObject(data.flags, component.flags || {}, { insertKeys: true });
          this.objectAttributeSet(data, beaversSystemInterface.itemQuantityAttribute, component.quantity);
          itemChange.create.push(data);
        }
      }
    }
    const itemCreated = await actor.createEmbeddedDocuments("Item", itemChange.create);
    await actor.updateEmbeddedDocuments("Item", itemChange.update);
    await actor.deleteEmbeddedDocuments("Item", itemChange.merge);
    itemChange.create = itemCreated;
    return itemChange;
  }

  async uuidToDocument(uuid: string): Promise<foundry.abstract.Document<any, any>> {
    const parts = uuid.split(".");
    let result: foundry.abstract.Document<any, any> | null = null;
    if (parts[0] === "Compendium") {
      const pack = (game as foundry.Game)["packs"].get(parts[1] + "." + parts[2]);
      if (pack !== undefined) {
        let id = parts[3];
        if (parts.length >= 5) {
          id = parts[4];
        }
        result = await pack.getDocument(id);
      }
    } else {
      result = await fromUuid(uuid);
    }
    if (result === null) {
      throw new Error(
        "Beavers System Interface | " +
          (game as foundry.Game)["i18n"].localize("beaversSystemInterface.DocumentNotFound") +
          uuid,
      );
    }
    return result;
  }

  componentCreate(data: any): Component {
    // @ts-ignore
    const result = foundry.utils.mergeObject(this.componentDefaultData, data, { insertKeys: false });
    result.getEntity = async () => {
      if (result.jsonData) {
        if (result.type === "Item") {
          return await Item["fromSource"](result.jsonData);
        }
        if (result.type === "RollTable") {
          return await RollTable["fromSource"](result.jsonData);
        }
      }
      return await beaversSystemInterface.uuidToDocument(result.uuid);
    };
    result.isSame = (component: ComponentData) => {
      return beaversSystemInterface.componentIsSame(result, component);
    };
    return result as Component;
  }

  get componentDefaultData(): ComponentData {
    let data: ComponentData;
    if (this._implementation?.componentDefaultData !== undefined) {
      data = this._implementation.componentDefaultData;
    } else {
      data = {
        id: "invalid",
        uuid: "invalid",
        img: "invalid",
        type: "invalid",
        name: "invalid",
        quantity: 1,
        itemType: undefined,
        jsonData: undefined,
      };
    }
    Object.entries(this._extensions).forEach(([moduleId, ext]) => {
      if (ext.componentAddFlags) {
        ext.componentAddFlags.forEach((flag) => {
          this.objectAttributeSet(data, `flags.${moduleId}.${flag}`, undefined);
        });
      }
    });
    return data;
  }

  componentIsSame(a: ComponentData, b: ComponentData): boolean {
    let result: boolean;
    if (this._implementation?.componentIsSame !== undefined) {
      result = this._implementation.componentIsSame(a, b);
    } else {
      const isSameName = a.name === b.name;
      const isSameType = a.type === b.type;
      const isSameItemType = a.itemType === b.itemType;
      result = isSameName && isSameType && isSameItemType;
    }
    Object.values(this._extensions).forEach((ext) => {
      if (ext.componentIsSame) {
        result = ext.componentIsSame(a, b, result);
      }
    });
    return result;
  }

  componentFromEntity(entity: any, hasJsonData: boolean = false): Component {
    let result: Component;
    if (this._implementation?.componentFromEntity !== undefined) {
      if (this._implementation.version < 2) {
        ui.notifications?.error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.VersionsMismatch"));
        throw Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.VersionsMismatch"));
      }
      result = this._implementation.componentFromEntity(entity, hasJsonData);
    } else {
      const data = {
        id: entity.id,
        uuid: entity.uuid,
        img: entity.img,
        name: entity.name,
        type: entity.documentName,
        quantity: this.objectAttributeGet(entity, beaversSystemInterface.itemQuantityAttribute, 1),
        itemType: entity.documentName === "Item" ? entity.type : undefined,
        jsonData: hasJsonData ? entity.toObject() : undefined,
      };
      result = beaversSystemInterface.componentCreate(data);
    }
    Object.entries(this._extensions).forEach(([moduleId, ext]) => {
      if (ext.componentAddFlags) {
        ext.componentAddFlags.forEach((flag) => {
          // @ts-ignore
          const property = foundry.utils.getProperty(entity, `flags.${moduleId}.${flag}`);
          // @ts-ignore
          foundry.utils.setProperty(result, `flags.${moduleId}.${flag}`, property);
        });
      }
    });
    return result;
  }

  get itemQuantityAttribute(): string {
    this._checkImplementation();
    if (this._implementation?.itemQuantityAttribute !== undefined) {
      return this._implementation.itemQuantityAttribute;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "itemQuantityAttribute",
      );
    }
  }

  get itemPriceAttribute(): string {
    this._checkImplementation();
    if (this._implementation?.itemPriceAttribute !== undefined) {
      return this._implementation.itemPriceAttribute;
    } else {
      throw Error(
        (game as foundry.Game)["i18n"].localize("beaversSystemInterface.MethodNotSupported") + "itemQuantityAttribute",
      );
    }
  }

  objectAttributeGet(obj: any, attribute: string, fallback: any): any {
    const arr: string[] = attribute.split(".");
    while (arr.length) {
      const prop = arr.shift();
      if (prop != undefined && prop !== "") {
        obj = obj[prop];
      }
      if (obj === undefined) {
        return fallback;
      }
    }
    return obj;
  }

  objectAttributeSet(obj: any, attribute: string, value): void {
    const arr: string[] = attribute.split(".");
    while (arr.length) {
      const prop = arr.shift();
      if (prop != undefined && prop != "") {
        if (obj[prop] == undefined) {
          obj[prop] = {};
        }
        if (arr.length === 0) {
          obj[prop] = value;
        }
        obj = obj[prop];
      }
    }
  }

  /**
   * Actor type that can hold any physical item (e.g. a hidden actor for a shared stash). The adapter's type, or else
   * the first the system has of: stash, loot, container, npc, npc2, vehicle, character; else its first actor type.
   */
  get configStashActorType(): string {
    const types: string[] = ((game as any).documentTypes?.Actor ?? Object.keys(CONFIG.Actor?.dataModels ?? {}))
      .filter((t: string) => t !== "base");
    const own = this._implementation?.configStashActorType;
    if (own && types.includes(own)) return own;
    const guess = ["stash", "loot", "container", "npc", "npc2", "vehicle", "character"];
    return guess.find((t) => types.includes(t)) ?? types[0];
  }

  /** unit of itemWeightGet and currenciesWeight; empty when the system's items have no weight (or no adapter says) */
  get configWeightUnit(): string {
    return this._implementation?.configWeightUnit ?? "";
  }

  /** weight of one unit of the item in configWeightUnit; 0 without an adapter that knows it */
  itemWeightGet(item: any): number {
    if (!item || this._implementation?.itemWeightGet === undefined) return 0;
    return Number(this._implementation.itemWeightGet(item)) || 0;
  }

  /** update data that gives an item this weight per unit; empty without an adapter that knows it */
  itemWeightUpdate(weight: number): object {
    if (this._implementation?.itemWeightUpdate === undefined) return {};
    return this._implementation.itemWeightUpdate(weight);
  }

  /** weight of these coins as the system counts them; 0 without an adapter that knows it */
  currenciesWeight(currencies: Currencies): number {
    if (this._implementation?.currenciesWeight === undefined) return 0;
    return Number(this._implementation.currenciesWeight(currencies ?? {})) || 0;
  }

  async uiDialogSelect(data: SelectData): Promise<string> {
    return SelectDialog.promise(data);
  }

  private _checkImplementation() {
    if (this._implementation === undefined) {
      console.warn((game as foundry.Game)["i18n"].localize("beaversSystemInterface.SystemAdaptionNeededAddition"));
      throw Error((game as foundry.Game)["i18n"].localize("beaversSystemInterface.SystemAdaptionNeeded"));
    }
  }
}
