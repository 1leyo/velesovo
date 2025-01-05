/**
 * Represents a reward given upon completing a dialogue interaction.
 *
 * A `DialogueInteractionReward` defines the item or resource rewarded to the player,
 * including its type and quantity.
 */
export class DialogueInteractionReward {
    /**
     * The key identifying the type of reward.
     *
     * This key is used to specify the item or resource granted to the player.
     */
    public rewardKey: string;

    /**
     * The amount of the reward given to the player.
     */
    public amount: number;

    /**
     * Creates a new instance of the `DialogueInteractionReward`.
     *
     * @param {string} rewardKey - The key identifying the type of reward.
     * @param {number} rewardAmount - The amount of the reward to be given.
     */
    constructor(rewardKey: string, rewardAmount: number) {
        this.rewardKey = rewardKey;
        this.amount = rewardAmount;
    }
}