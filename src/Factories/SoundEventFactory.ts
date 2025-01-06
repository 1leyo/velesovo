import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EventComponent } from "../Components/EventComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

export class SoundEventFactory implements Factory {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public create(): void {
        this.makeEventEntity();
    }

    private makeEventEntity(): string {
        const entityID = this.entityManager.addEntity();
        this.entityManager.addComponent(entityID, ComponentID.EVENT, new EventComponent());

        return entityID;
    }
}