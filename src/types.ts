declare global {
    interface SystemApi {
        version: number;
        id: string;
        init?: () => Promise<void>;
        configSkills: SkillConfig[];
        configAbilities: AbilityConfig[];
        configCurrencies: CurrencyConfig[];
        configCanRollAbility: boolean;
        configLootItemType: string;
        actorRollSkill: (actor:Actor, skillId: string) => Promise<Roll | null>;
        actorRollAbility: (actor:Actor, abilityId: string) => Promise<Roll | null>;
        actorRollTool?: (actor:Actor, item:Item) => Promise<Roll | null>;
        actorCurrenciesAdd?: (actor:Actor, currencies: Currencies) => Promise<void>; //deprecated
        actorCurrenciesGet?: (actor:Actor) => Currencies;
        actorCurrenciesStore?: (actor:Actor, currencies: Currencies) => Promise<void>;
        actorSheetTabSelector?: string;
        actorSheetAddTab: (sheet:any, html:any, actor:Actor, tabData: {
            id: string,
            label: string,
            html: string
        }, tabBody: string) => void;
        componentIsSame?: (a: ComponentData, b: ComponentData) => boolean,
        componentFromEntity?: (entity: any, hasJsonData?: boolean) => Component,
        componentDefaultData?: ComponentData,
        itemQuantityAttribute: string,
        itemPriceAttribute: string,
        itemSheetReplaceContent?: (app:any, html:any, element:any) => void;
        /** actor type of the system that can hold any physical item, e.g. a hidden actor for a shared stash */
        configStashActorType?: string;
        /** unit of itemWeightGet and currenciesWeight, e.g. "lb", "bulk"; empty when items have no weight */
        configWeightUnit?: string;
        /** weight of one unit of the item (not times its quantity), in configWeightUnit */
        itemWeightGet?: (item:any) => number;
        /** the update data that gives an item this weight per unit, e.g. {"system.weight.value": 3} */
        itemWeightUpdate?: (weight:number) => object;
        /** weight of these coins, as the system counts them (0 when coins weigh nothing or are items) */
        currenciesWeight?: (currencies: Currencies) => number;
    }

    interface BeaverSystem extends SystemApi {
        init?: () => Promise<void>;
        checkValidity: () => void;
        initiator: (data: InitiatorData) => InitiatorI;
        testClasses: Record<string, TestClass<any>>
        registerTestClass: (clazz: TestClass<any>) => void;
        addModule: (name: string) => void;
        addExtension: (moduleName: string, extension: Partial<Extension>) => void;
        register: (implementation: SystemApi) => void;
        currenciesToLowestValue: (currencies: Currencies) => number;
        currencyToCurrencies: (lowestValue: number) => Currencies;
        actorCurrenciesGet: (actor:Actor) => Currencies;
        actorCurrenciesAdd: (actor:Actor, currencies: Currencies) => Promise<void>; //may throw Error
        actorCurrenciesCanAdd: (actor:Actor, currencies: Currencies) => boolean;
        actorComponentListAdd: (actor:Actor, componentList: Component[]) => Promise<ItemChange>,
        uuidToDocument: (arg0:string) => Promise<foundry.abstract.Document<any, any>>
        componentCreate: (data:any) => Component
        componentDefaultData: ComponentData,
        componentFromEntity: (entity:any, hasJsonData?: boolean) => Component,
        componentIsSame: (a: ComponentData, b: ComponentData) => boolean,
        currenciesSum: (source: Currencies, add: Currencies, doExchange: boolean) => Currencies
        objectAttributeGet: (obj: any, attribute: string, fallback?: any) => any,
        objectAttributeSet: (obj: any, attribute: string, value:any) => void,
        itemListComponentFind: (itemList:any, component: ComponentData) => { components: Component[], quantity: number },
        uiDialogSelect: (data: SelectData) => Promise<string>
        configStashActorType: string,
        configWeightUnit: string,
        itemWeightGet: (item:any) => number,
        itemWeightUpdate: (weight:number) => object,
        currenciesWeight: (currencies: Currencies) => number,
    }

    interface Extension {
        componentIsSame: (a: ComponentData, b: ComponentData, previousResult: boolean) => boolean,
        componentAddFlags: string[],
    }

    interface SelectData {
        choices: {
            [id: string]: {     //id of your choice
                text: string,  //text of your choice
                img?: string   //optional image of your choice
            }
        },
        selected?: string,    //id of preselection
        name?: string         //name of input for usage within form
        size?: string          //height of the selection default 20px size:l=30px
        disabled?: string      //simulates disabled
    }

    /**
     * System independent presentation of an Object
     */
    interface Component extends ComponentData {
        isSame: (component: ComponentData) => boolean
        getEntity: () => Promise<any>
    }

    /**
     * System independent presentation of an Object
     */
    interface ComponentData {
        id: string
        uuid: string;
        type: string;
        name: string;
        img: string;
        quantity: number;
        itemType?: string;      //if it is of type item there is an itemType
        jsonData?: string;      //to store a component completly
        flags?: { [moduleId: string]: any }          //module specific flags
        [key: string]: unknown; //this is system dependent information! do not relay on it. It is only needed for internal behavior e.g. isSame.
    }

    /**
     * System independent presentation Currency values
     */
    interface Currencies {
        [id: string]: number
    }

    interface SkillConfig {
        id: string,
        label: string,
        uuid?: string //system dependent if this is an item
    }

    interface AbilityConfig {
        id: string,
        label: string,
        uuid?: string //system dependent if this is an item
    }

    interface CurrencyConfig {
        id: string,
        label: string,
        factor: number, //factor how often the lowest currency fits into this currency
        uuid?: string, //system dependent if this is an item
        component?: Component //will get automatically attached when an uuid is given
    }

    interface ItemChange {
        create: any[]
        update: any[],
        merge: string[],
        delete: ComponentData[]
    }

    interface TokenMovementInstance {
        move: (x: number, y: number) => void
    }

    interface BeaversTests {
        fails: number,
        ands: {
            [key: number]: BeaversTestAnd,
        }
    }

    interface BeaversTestAnd {
        hits: number,
        ors: {
            [key: number]: SerializedTest<any>,
        }
    }

    interface SerializedTest<T extends string> {
        type: string
        data: Record<T, any>
    }

    interface TestClass<T extends string> {
        type: string,

        create(data: Record<T, any>): Test<T>

        customizationFields: Record<T, InputField>
        informationField: InfoField
        renderTypes?: Record<T, TestRenderType>
    }

    interface Test<T extends string> {
        parent: TestClass<T>
        data: Partial<Record<T, any>>
        action: (initiatorData: InitiatorData) => Promise<TestResult>
        render: () => string
    }

    interface TestResult {
        success: number,
        fail: number,
        /**
         * how far the roll was above (+) or below (-) what it needed, in the system's own measure: total - DC for a
         * roll against a DC (d20 systems), success levels in CoC7 and wfrp4e. Empty when the system has no such measure
         * (e.g. IncrementStep) or the roll was not made. Only comparable within one system.
         */
        margin?: number
    }

    interface InitiatorData {
        userId: string,
        actorId: string,
        tokenId?: string,
        sceneId: string,
    }

    interface InitiatorI extends InitiatorData {
        user: User,
        token: Token,
        actor: Actor,
        data: InitiatorData
    }

    type InputType = "info" | "selection" | "number" | "text" | "area" | "boolean" | "button";
    type InputField = InfoField | TextField | SelectionField | BooleanField | NumberField | ButtonField;
    type TestRenderType = "setup" | "config" | "info"

    interface RenderOptions {
        prefixName?: string;
        disabled?: boolean;
        minimized?: boolean;
        value?: any;
    }

    interface TestRenderOptions extends RenderOptions {
        testRenderType?: TestRenderType
    }

    type BeaversInputField = InputField & RenderOptions

    interface InputFieldSetup {
        label: string,
        name: string,
        type: InputType,
        note?: string,
        defaultValue?: any,
    }

    interface ButtonField extends InputFieldSetup {
        type: "button",
        content: string,
    }

    interface InfoField extends InputFieldSetup {
        type: "info",
        defaultValue?: number,
    }

    interface NumberField extends InputFieldSetup {
        type: "number",
        defaultValue?: number,
    }

    interface BooleanField extends InputFieldSetup {
        type: "boolean",
        defaultValue?: boolean,
    }

    interface TextField extends InputFieldSetup {
        type: "text" | "area",
        defaultValue?: string,
    }

    interface SelectionField extends InputFieldSetup {
        type: "selection",
        defaultValue?: string,
        choices: {
            [id: string]: { text: string, img?: string }
        },
    }
}
export {}