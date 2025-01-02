import { Component } from "./Component.ts";
import { CollectibleType } from "../Constants/CollectibleType.ts";

/**
 * Represents a component that defines the type of a collectible entity.
 * This component is used in an ECS to categorize collectibles by type.
 */
export class CollectibleTypeComponent implements Component {
    /**
     * The type of the collectible entity.
     * This type is used to distinguish between different kinds of collectibles.
     */
    public type: CollectibleType;

    /**
     * Creates an instance of the CollectibleTypeComponent.
     *
     * @param {CollectibleType} type - The type of the collectible entity.
     */
    constructor(type: CollectibleType) {
        this.type = type;
    }
}