import { Component } from "./Component.ts";

/**
 * Component for storing the name of an entity.
 */
export class NameComponent implements Component {
    public name: string;

    constructor(name: string) {
        this.name = name;
    }
}