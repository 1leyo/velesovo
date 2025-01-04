import { DialogueInteractionCondition } from "./DialogueInteractionCondition.ts";
import { DialogueInteractionReward } from "./DialogueInteractionReward.ts";

export class DialogueInteraction {
    public content: string;
    public isCompleted: boolean;
    public condition: DialogueInteractionCondition | null;
    public reward: DialogueInteractionReward | null;

    constructor(
        content: string,
        isCompleted: boolean,
        condition: DialogueInteractionCondition | null = null,
        reward: DialogueInteractionReward | null = null,
    ) {
        this.content = content;
        this.isCompleted = isCompleted;
        this.condition = condition;
        this.reward = reward;
    }
}