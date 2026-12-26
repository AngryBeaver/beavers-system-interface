// Fallout 2d20 (fallout). Was the module bsa-fallout, which is no longer needed.
import type { Fallout } from "./Fallout.js";

export class SkillTest implements TestClass<"skill"|"complexity"> {
    public type:string =  "SkillTest"
    _choices:{[key:string]:{text:string, img?:string}} = {};
    constructor(){
        this._choices = beaversSystemInterface.configSkills.reduce((object, skill) => {
            object[skill.id] = { text: skill.label };
            return object;
        }, {})
    }
    public create(data:Record<"skill"|"complexity",any>){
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

    get customizationFields(): Record<"skill"|"complexity",InputField>{
        return {
            skill: {
                name: "skill",
                label: "skill",
                note: "Skill",
                type: "selection",
                choices: this._choices
            },
            complexity: {
                name: "complexity",
                label: "complexity",
                note: "Complexity",
                type: "number",
            }
        };
    }

}

class SkillTestCustomized implements Test<"skill"|"complexity"> {

    parent: SkillTest
    data:{skill:string,complexity:number} = {skill:"",complexity:1}

    public action = async (initiatorData: InitiatorData):Promise<TestResult> => {
        const actor = beaversSystemInterface.initiator(initiatorData).actor;
        if (!actor.items.find(i => i.type === "skill" && i.name === this.data.skill)) {
            // @ts-ignore
            ui.notifications.warn("Skill not found: "+this.data.skill)
            throw new Error("Skill not found: "+this.data.skill);
        }
        const rolled = await ((beaversSystemInterface as any)._implementation as Fallout).rollSkillDialog(actor, this.data.skill);
        if (!rolled) {
            // roll dialog closed without rolling: nothing happens, the check can be rolled again
            return {success: 0, fail: 0};
        }
        const neededSuccesses = Math.max(0, this.data.complexity - rolled.item.system.value);
        let rolledSuccess = 0;
        rolled.result.dicesRolled.forEach(d => {
            rolledSuccess += d.success;
        });
        const success = neededSuccesses <= rolledSuccess;
        return {
            success: success ? 1 : 0,
            fail: success ? 0 : 1,
            // successes above (+) or below (-) the ones needed
            margin: rolledSuccess - neededSuccesses
        }
    }

    public render = (): string => {
        const skill = this.parent._choices[this.data.skill]?.text||"process";
        return `${skill} vs ${this.data.complexity}`;
    };

}
