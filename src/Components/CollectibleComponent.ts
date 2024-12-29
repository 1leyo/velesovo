import { Component } from "./Component.ts";

export class CollectibleComponent implements Component {
    public isPickedUp: boolean;

    constructor(isPickedUp: boolean = false) {
        this.isPickedUp = isPickedUp;
    }
}