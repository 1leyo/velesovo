import { DialogueInteractionCondition } from "./DialogueInteractionCondition.ts";
import { DialogueInteractionReward } from "./DialogueInteractionReward.ts";

/**
 * Represents a single dialogue interaction in the game.
 *
 * A `DialogueInteraction` defines the content of the dialogue, its completion status,
 * and any conditions or rewards associated with it. This can be used to create
 * dynamic and interactive dialogues within the game world.
 */
export class DialogueInteraction {
    /**
     * The textual content of the dialogue interaction.
     *
     * This represents the dialogue line or message that is displayed to the player when the condition is met.
     */
    public content: string;

    /**
     * Indicates whether this dialogue interaction has been completed.
     *
     * A completed interaction will not typically be available for reuse unless explicitly reset.
     */
    public isCompleted: boolean;

    /**
     * The condition that must be met for this dialogue interaction to be triggered.
     *
     * If no condition is required, this value will be `null`.
     */
    public condition: DialogueInteractionCondition | null;

    /**
     * The reward given when this dialogue interaction is completed.
     *
     * If no reward is associated with the interaction, this value will be `null`.
     */
    public reward: DialogueInteractionReward | null;

    /**
     * Creates a new instance of the `DialogueInteraction`.
     *
     * @param {string} content - The textual content of the dialogue interaction.
     * @param {boolean} isCompleted - Whether the dialogue interaction is already completed.
     * @param {DialogueInteractionCondition | null} condition - The condition required to trigger this interaction,
     *                                                          or `null` if none. Defaults to `null`.
     * @param {DialogueInteractionReward | null} reward - The reward for completing this interaction,
     *                                                    or `null` if none. Defaults to `null`.
     */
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