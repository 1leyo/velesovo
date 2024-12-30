import { Component } from "./Component.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";

export class DialogueInteractionComponent implements Component {
    public dialogueInteractions: DialogueInteraction[];

    constructor(dialogueInteractions: DialogueInteraction[]) {
        this.dialogueInteractions = dialogueInteractions;
    }
}