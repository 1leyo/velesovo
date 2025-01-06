import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EventComponent } from "../Components/EventComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

/**
 * A factory class responsible for creating event entities related to sound handling.
 * It associates the event component with the created entity, enabling sound-related events
 * to be managed in the game.
 *
 * @class SoundEventFactory
 * @implements Factory
 */
export class SoundEventFactory implements Factory {
    private entityManager: EntityManager;

    /**
     * Constructs a new instance of the SoundEventFactory.
     *
     * @param entityManager - The entity manager responsible for handling entities.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Initiates the creation of a sound event entity.
     * This method serves as the entry point for the factory.
     */
    public create(): void {
        this.makeEventEntity();
    }

    /**
     * Creates an entity representing a sound-related event and associates the event component
     * with it.
     *
     * @returns {string} The unique ID of the created entity.
     */
    private makeEventEntity(): string {
        const entityID = this.entityManager.addEntity();
        this.entityManager.addComponent(entityID, ComponentID.EVENT, new EventComponent());

        return entityID;
    }
}