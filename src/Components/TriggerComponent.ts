import { Component } from "./Component.ts";

/**
 * The `TriggerComponent` stores a Matter.js body as a trigger in an Entity-Component-System (ECS).
 * It is used to detect collisions and trigger events for an entity.
 */
export class TriggerComponent implements Component {
    /**
     * The Matter.js body representing the trigger.
     * This body will be used for collision detection in the game.
     * @type {MatterJS.BodyType}
     */
    public trigger: MatterJS.BodyType;

    /**
     * Creates a new instance of the `TriggerComponent`.
     *
     * @param {MatterJS.BodyType} trigger - The Matter.js body that represents the trigger.
     * This body is used to handle collision detection and trigger events.
     */
    constructor(trigger: MatterJS.BodyType) {
        this.trigger = trigger;
    }
}