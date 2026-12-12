// Daggerheart trait check: a duality roll of a trait against a difficulty; a critical (matching duality dice) succeeds
// whatever the difficulty.

const i18n = () => (game as any)["i18n"];

export class AbilityTest implements TestClass<"ability" | "difficulty"> {
  public type = "AbilityTest";
  _choices: Record<string, { text: string }> = {};

  constructor() {
    this._choices = beaversSystemInterface.configAbilities.reduce((object, trait) => {
      object[trait.id] = { text: trait.label };
      return object;
    }, {});
  }

  create(data: Record<"ability" | "difficulty", any>) {
    const result = new AbilityTestCustomized();
    result.data = data;
    result.parent = this;
    return result;
  }

  public informationField: InfoField = {
    name: "type",
    type: "info",
    label: i18n().localize("beaversSystemInterface.tests.abilityTest.info.label"),
    note: i18n().localize("beaversSystemInterface.tests.abilityTest.info.note"),
  };

  get customizationFields(): Record<"ability" | "difficulty", InputField> {
    return {
      ability: { name: "ability", label: "trait", note: "Trait", type: "selection", choices: this._choices },
      difficulty: { name: "difficulty", label: "difficulty", note: "Difficulty", defaultValue: 12, type: "number" },
    };
  }
}

class AbilityTestCustomized implements Test<"ability" | "difficulty"> {
  parent: AbilityTest;
  data = { ability: "", difficulty: 12 };

  public action = async (initiatorData: InitiatorData): Promise<TestResult> => {
    const actor = beaversSystemInterface.initiator(initiatorData).actor;
    const roll: any = await beaversSystemInterface.actorRollAbility(actor, this.data.ability);
    if (!roll) throw new Error("the trait roll was cancelled");
    const success = roll.isCritical || roll.total >= Number(this.data.difficulty);
    return { success: success ? 1 : 0, fail: success ? 0 : 1, margin: roll.total - Number(this.data.difficulty) };
  };

  public render = (): string => {
    const trait = this.parent._choices[this.data.ability]?.text ?? this.data.ability;
    return `${trait}: difficulty ${this.data.difficulty}`;
  };
}
