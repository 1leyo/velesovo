import { Entity } from "./Entity.ts";
import { Component } from "../Components/Component.ts";

export class EntityManager {
    private entities: Map<string, Entity>;

    constructor() {
        this.entities = new Map<string, Entity>();
    }

    public addEntity(): string {
        const id = Math.random().toString(36).substring(2, 11);
        const entity = new Entity(id);

        this.entities.set(id, entity);
        return id;
    }

    public addComponent<T extends Component>(entityID: string, componentID: string, component: T): void {
        const entity = this.entities.get(entityID);

        if (entity) {
            entity.components.set(componentID, component);
        }
    }

    public getEntity(entityID: string): Entity | undefined {
        return this.entities.get(entityID);
    }

    public getEntitiesWithComponent(componentID: string): Entity[] {
        const entitiesWithComponent: Entity[] = [];

        this.entities.forEach((entity) => {
            if(entity.components.has(componentID)) {
                entitiesWithComponent.push(entity);
            }
        });

        return entitiesWithComponent;
    }

    public getEntitiesWithComponents(componentIDs: string[]): Entity[] {
        const entitiesWithComponents: Entity[] = [];

        this.entities.forEach((entity) => {
            const entitiesWithAllComponents = componentIDs.every(componentID => entity.components.has(componentID));

            if(entitiesWithAllComponents) {
                entitiesWithComponents.push(entity);
            }
        });

        return entitiesWithComponents;
    }
}