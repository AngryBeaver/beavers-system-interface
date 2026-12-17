// Pathfinder 1e (pf1). Was the module bsa-pf1, which is no longer needed.
import { currentSkillId } from "./Pf1.js";

export class SkillTest implements TestClass<"skill"|"dc"> {
    public type:string =  "SkillTest"
    #choices?:{[key:string]:{text:string, img?:string}};

    /** read when first needed: pf1 12 reads its skills from the compendiums only when the world is ready */
    get _choices():{[key:string]:{text:string, img?:string}} {
        if (this.#choices) return this.#choices;
        const skills = beaversSystemInterface.configSkills;
        const choices = skills.reduce((object, skill) => {
            object[skill.id] = { text: skill.label };
            return object;
        }, {});
        if (skills.length) this.#choices = choices;
        return choices;
    }

    /** the choice of a skill id, also of an id from pf1 11 (e.g. "acr") */
    choiceOf(skillId: string) {
        return this._choices[skillId] ?? this._choices[currentSkillId(skillId)];
    }
    public create(data:Record<"skill"|"dc",any>){
        const result = new SkillTestCustomized();
        result.data = data;
        result.parent = this;
        return result;
    }
    public informationField:InfoField = {
        name: "type",
        type: "info",
        label: (game as any)['i18n'].localize("beaversSystemInterface.tests.skillTest.info.label"),
        note: (game as any)['i18n'].localize("beaversSystemInterface.tests.skillTest.info.note")
    }

    get customizationFields(): Record<"dc"|"skill",InputField>{
        return {
            skill: {
                name: "skill",
                label: "skill",
                note: "Skill",
                type: "selection",
                choices: this._choices
            },
            dc: {
                name: "dc",
                label: "dc",
                note: "Difficulty Class ",
                defaultValue: 8,
                type: "number",
            }
        };
    }

}

class SkillTestCustomized implements Test<"skill"|"dc"> {

    parent: SkillTest
    data = {dc:8,skill:""}

    public action = async (initiatorData: InitiatorData):Promise<TestResult> => {
        const actor = beaversSystemInterface.initiator(initiatorData).actor;
        const roll = await beaversSystemInterface.actorRollSkill(actor,this.data.skill);
        if (!roll) {
            // roll dialog closed without rolling: nothing happens, the check can be rolled again
            return {success: 0, fail: 0};
        }
        return {
            success:roll.total>=this.data.dc?1:0,
            fail: roll.total<this.data.dc?1:0,
            margin: roll.total - Number(this.data.dc)
        }
    }

    public render = (): string => {
        const skill = this.parent.choiceOf(this.data.skill)?.text||"process";
        return `${skill}:dc ${this.data.dc}`;
    };

}

