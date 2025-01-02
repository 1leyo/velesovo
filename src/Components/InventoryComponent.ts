import { Component } from "./Component.ts";
import { Entity } from "../Entity/Entity.ts";

/**
 * Represents a component that holds an inventory of entities.
 * This component is used in an ECS to store and manage a collection of entities in an inventory.
 */
export class InventoryComponent implements Component {
    /**
     * A map that stores entities in the inventory by their unique string identifiers.
     * Each entry maps a string key to an entity.
     */
    public inventory: Map<string, Entity>;

    /**
     * Creates an instance of the `InventoryComponent`.
     * Initializes the inventory as an empty map.
     */
    constructor() {
        this.inventory = new Map<string, Entity>();
    }
}