import { Component } from "./Component.ts";

export class InstructionContentComponent implements Component {
    public movement: string;
    public interaction: string;
    public collect: string;
    public inventory: string;
    public transition: string;

    constructor(movement: string, interaction: string, collect: string, inventory: string, transition: string) {
        this.movement = movement;
        this.interaction = interaction;
        this.collect = collect;
        this.inventory = inventory;
        this.transition = transition;
    }
}