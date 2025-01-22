import { Component } from "./Component.ts";
import { Quest } from "../Data/Quest.ts";

/**
 * The `QuestComponent` associates a quest with an entity in an Entity-Component-System (ECS).
 * It is used to track quest-related data for entities in the game.
 */
export class QuestComponent implements Component {
    /**
     * The quest object associated with the entity.
     * @type {Quest}
     */
    public quest: Quest;

    /**
     * Creates a new instance of the `QuestComponent`.
     *
     * @param {Quest} quest - The quest object to associate with the entity.
     */
    constructor(quest: Quest) {
        this.quest = quest;
    }
}