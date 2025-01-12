import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

export class BgSoundFactory implements Factory {
    private entityManager: EntityManager;
    private audioKey: string;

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

    public create(): void {
        this.makeBgSoundEntity();
    }

    private makeBgSoundEntity(): string {
        const entityID = this.entityManager.addEntity();

        this.entityManager.addComponent(entityID, ComponentID.BG_SOUND, new BgSoundComponent(this.audioKey));

        return entityID;
    }
}