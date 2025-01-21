import { Component } from "./Component.ts";

export class ActiveComponent implements Component {
    public active: boolean;

    constructor(active: boolean) {
        this.active = active;
    }
}