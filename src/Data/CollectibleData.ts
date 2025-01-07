/**
 * Stores an amount coupled to a type of collectible entity.
 * This class is mainly used for quests,
 * storing the amount and type of item needed to complete the quest or
 * the amount and type of items received when finishing a quest.
 */
export class CollectibleData {
    /**
     * The key describing the type of collectible.
     * This key is equal to the SpriteKey / AssetKey of a collectible entity.
     */
    public itemKey: string;

    /**
     * The amount of the collectible item in question.
     * This can be used for quests to handle conditions and rewards.
     */
    public amount: number;

    /**
     * Creates a new instance of the CollectibleData class.
     *
     * @param {string} itemKey - The unique key identifying the collectible item.
     * @param {amount} amount - The amount of the collectible item.
     */
    constructor(itemKey: string, amount: number) {
        this.itemKey = itemKey;
        this.amount = amount;
    }
}