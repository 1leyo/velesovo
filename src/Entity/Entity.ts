import { Component } from "../Components/Component.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

/**
 * Represents an entity in an Entity-Component-System (ECS).
 * An entity is a container for a unique identifier and a collection of components.
 */
export class Entity {
    public readonly id: string;
    public components: Map<ComponentID, Component>;

    /**
     * Creates a new instance of the `Entity` class.
     *
     * @param {string} id - A unique identifier for the entity.
     */
    constructor(id: string) {
        this.id = id;
        this.components = new Map<ComponentID, Component>();
    }

    /**
     * Retrieves a specific component from the entity.
     *
     * @param {ComponentID} id - The ComponentID of the component to be retrieved.
     * @throws Error when the specific component can not be found for this entity.
     */
    public getComponent<T extends Component>(id: ComponentID): T {
        const component = this.components.get(id) as T | undefined;
        if(!component) { throw new Error(ErrorMessage.GENERIC_COMPONENT_NOT_AVAILABLE); }

        return component;
    }
}