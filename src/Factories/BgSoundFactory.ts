import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

/**
 * A factory class responsible for creating background sound entities.
 * Implements the `Factory` interface to handle the creation of entities
 * that include a background sound component.
 */
export class BgSoundFactory implements Factory {
    private entityManager: EntityManager;
    private readonly audioKey: string;

    /**
     * Creates an instance of the `BgSoundFactory`.
     *
     * @param {EntityManager} entityManager - The entity manager for managing entities.
     * @param {string} audioKey - The key of the audio that will be added as background sound.
     */
    constructor(entityManager: EntityManager, audioKey: string) {
        this.entityManager = entityManager;
        this.audioKey = audioKey;
    }

    /**
     * Creates a background sound entity by calling the private method
     * to generate and assign the relevant components to the entity.
     */
    public create(): void {
        this.makeBgSoundEntity();
    }

    /**
     * Creates an entity and attaches the background sound component.
     * The entity will be assigned the `ComponentID.BG_SOUND` with the provided audio key.
     */
    private makeBgSoundEntity(): void {
        const entityID = this.entityManager.addEntity();

        this.entityManager.addComponent(entityID, ComponentID.BG_SOUND, new BgSoundComponent(this.audioKey));
    }
}