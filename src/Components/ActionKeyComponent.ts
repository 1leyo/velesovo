import { Component } from "./Component.ts";

export class ActionKeyComponent implements Component {
    public readonly key: string;

    constructor(key: string) {
        this.key = key;
    }
}