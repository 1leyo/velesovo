import { Component } from "./Component.ts";

export class IDComponent implements Component {
    public readonly id: string;

    constructor(id: string) {
        this.id = id;
    }
}