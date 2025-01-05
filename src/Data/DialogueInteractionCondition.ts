/**
 * Represents a condition that must be met to trigger a dialogue interaction.
 *
 * A `DialogueInteractionCondition` defines the requirements for a dialogue interaction,
 * such as the necessary collectible item and the amount needed. If the condition is not met,
 * a rejection message is provided to inform the player.
 */
export class DialogueInteractionCondition {
    /**
     * The key identifying the required collectible item. _(This key is equal to a sprites asset-key in most cases.)_
     *
     * This key is used to match the type of the item required to meet this condition.
     */
    public collectibleKey: string;

    /**
     * The number of collectible items needed to satisfy the condition.
     */
    public amountNeeded: number;

    /**
     * The message displayed to the player if the condition is not met.
     *
     * This message explains why the interaction cannot proceed, and can often contain hints for the quest.
     */
    public rejectionMessage: string;

    /**
     * Creates a new instance of the `DialogueInteractionCondition`.
     *
     * @param {string} collectibleKey - The key identifying the required type of collectible item.
     * @param {number} amountNeeded - The number of items needed to satisfy the condition.
     * @param {string} rejectionMessage - The message displayed when the condition is not met.
     */
    constructor(collectibleKey: string, amountNeeded: number, rejectionMessage: string) {
        this.collectibleKey = collectibleKey;
        this.amountNeeded = amountNeeded;
        this.rejectionMessage = rejectionMessage;
    }
}