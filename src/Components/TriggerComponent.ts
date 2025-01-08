import { Component } from "./Component.ts";

export class TriggerComponent implements Component {
    public trigger: MatterJS.BodyType;

    constructor(trigger: MatterJS.BodyType) {
        this.trigger = trigger;
    }
}