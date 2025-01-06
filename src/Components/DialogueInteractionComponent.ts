import { Component } from "./Component.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";

/**
 * Represents a component that stores a list of dialogue interactions.
 *
 * This component is used to associate a collection of `DialogueInteraction` instances
 * with an entity in the ECS framework. It allows managing dialogues that the entity
 * can participate in or trigger during the game.
 */
export class DialogueInteractionComponent implements Component {
    /**
     * A list of dialogue interactions associated with this component.
     *
     * These interactions define the dialogues that the entity can engage in
     * or trigger within the game world.
     */
    public dialogueInteractions: DialogueInteraction[];

    /**
     * Creates a new instance of the `DialogueInteractionComponent`.
     *
     * @param {DialogueInteraction[]} dialogueInteractions - An array of `DialogueInteraction` instances to associate
     * with this component.
     */
    constructor(dialogueInteractions: DialogueInteraction[]) {
        this.dialogueInteractions = dialogueInteractions;
    }
}