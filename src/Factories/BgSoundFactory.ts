import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

export class BgSoundFactory implements Factory {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public create(): void {
        this.makeBgSoundEntity();
    }

    private makeBgSoundEntity(): string {
        const entityID = this.entityManager.addEntity();

        this.entityManager.addComponent(entityID, ComponentID.BG_SOUND, new BgSoundComponent("snd_LightWorld"));

        return entityID;
    }
}