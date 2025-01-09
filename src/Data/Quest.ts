import { CollectibleData } from "./CollectibleData.ts";

/**
 * Represents a quest in the game, which requires specific collectibles
 * and provides a reward upon completion.
 */
export class Quest {
    /**
     * The collectibles required to complete the quest.
     * Each item represents a type of collectible and its amount needed.
     */
    public collectiblesRequired: CollectibleData[];

    /**
     * The reward for completing the quest.
     * Each item represents a type of collectible and an amount the player receives upon quest completion.
     */
    public reward: CollectibleData[];

    /**
     * Creates a new instance of the Quest class.
     *
     * @param {CollectibleData[]} collectiblesRequired - An array of collectibles required to complete the quest.
     * @param {CollectibleData[]} reward - An array of collectibles given as a reward upon quest completion.
     */
    constructor(collectiblesRequired: CollectibleData[], reward: CollectibleData[]) {
        this.collectiblesRequired = collectiblesRequired;
        this.reward = reward;
    }
}