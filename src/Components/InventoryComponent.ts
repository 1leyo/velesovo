import { Component } from "./Component.ts";
import { Entity } from "../Entity/Entity.ts";

export class InventoryComponent implements Component {
    public inventory: Map<string, Entity>;

    constructor() {
        this.inventory = new Map<string, Entity>();
    }
}