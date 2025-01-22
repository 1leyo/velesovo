import { Component } from "./Component.ts";

/**
 * The `EnemyTypeComponent` represents the type of enemy in the game.
 * It is used to distinguish between different kinds of enemies, such as bosses and minions.
 */
export class EnemyTypeComponent implements Component {
    /**
     * The type of the enemy. Can be either `"boss"` or `"minion"`.
     * @type {"boss" | "minion"}
     */
    public enemyType: "boss" | "minion";

    /**
     * Creates a new instance of the `EnemyTypeComponent`.
     *
     * @param {"boss" | "minion"} enemyType - The type of the enemy.
     */
    constructor(enemyType: "boss" | "minion") {
        this.enemyType = enemyType;
    }
}