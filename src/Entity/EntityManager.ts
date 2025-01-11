import { Entity } from "./Entity.ts";
import { Component } from "../Components/Component.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

/**
 * Manages the creation and organization of entities and their components in an Entity-Component-System (ECS).
 */
export class EntityManager {
    private entities: Map<string, Entity>;

    /**
     * Creates a new `EntityManager` instance.
     */
    constructor() {
        this.entities = new Map<string, Entity>();
    }

    /**
     * Adds a new entity to the manager and returns its unique ID.
     *
     * @returns The unique ID of the newly created entity.
     */
    public addEntity(): string {
        const id = Math.random().toString(36).substring(2, 11);
        const entity = new Entity(id);

        this.entities.set(id, entity);
        return id;
    }

    /**
     * Adds a component to an existing entity.
     *
     * @param entityID - The ID of the entity to which the component will be added.
     * @param componentID - The unique ID of the specific component.
     * @param component - The component instance to add.
     */
    public addComponent<T extends Component>(entityID: string, componentID: ComponentID, component: T): void {
        const entity = this.entities.get(entityID);

        if (entity) {
            entity.components.set(componentID, component);
        }
    }

    /**
     * Retrieves a specific component from an entity by its ID.
     *
     * This method allows fetching a component of a given type from an entity within
     * the Entity-Component System (ECS). If the entity or the component is not found,
     * the method returns `undefined`.
     *
     * @template T - The type of the component to retrieve.
     *               This ensures type safety when accessing the component.
     *
     * @param {string} entityID - The unique identifier of the entity containing the component.
     * @param {string} componentID - The unique identifier of the component to retrieve.
     *
     * @returns {T | undefined} - The component of type `T` if found, or `undefined` if the
     *                            entity or component does not exist.
     */
    public getComponent<T extends Component>(entityID: string, componentID: ComponentID): T | undefined {
        const entity = this.entities.get(entityID);

        return entity?.components.get(componentID) as T;
    }

    /**
     * Retrieves an entity by its ID.
     *
     * @param entityID - The unique ID of the entity to retrieve.
     * @returns The entity with the specified ID, or `undefined` if not found.
     */
    public getEntity(entityID: string): Entity | undefined {
        return this.entities.get(entityID);
    }

    /**
     * Finds all entities that contain a specific component.
     *
     * @param componentID - The ID of the component to search for.
     * @returns An array of entities containing the specified component.
     */
    public getEntitiesWithComponent(componentID: ComponentID): Entity[] {
        const entitiesWithComponent: Entity[] = [];

        this.entities.forEach((entity) => {
            if(entity.components.has(componentID)) {
                entitiesWithComponent.push(entity);
            }
        });

        return entitiesWithComponent;
    }

    /**
     * Finds all entities that contain **all** specified components.
     *
     * @param componentIDs - An array of component IDs to search for.
     * @returns An array of entities containing all specified components.
     */
    public getEntitiesWithComponents(componentIDs: ComponentID[]): Entity[] {
        const entitiesWithComponents: Entity[] = [];

        this.entities.forEach((entity) => {
            const entitiesWithAllComponents = componentIDs.every(componentID => entity.components.has(componentID));

            if(entitiesWithAllComponents) {
                entitiesWithComponents.push(entity);
            }
        });

        return entitiesWithComponents;
    }

    /**
     * Removes an entity by its unique ID.
     *
     * @param {string} entityID - The unique ID of the entity to remove.
     */
    public removeEntityByID(entityID: string): void {
        this.entities.delete(entityID);
    }

    /**
     * Removes an entity from the EntityManager.
     *
     * @param {Entity} entity - The entity to be removed.
     */
    public removeEntity(entity: Entity): void {
        this.entities.delete(entity.id);
    }
}