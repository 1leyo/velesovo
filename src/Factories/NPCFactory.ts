import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Constants } from "../Constants/Constants.ts";
// InteractionComponent

export class NPCFactory {
    private entityManager: EntityManager;
    private scene: Scene;

    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.createNPC(Constants.SPAWN_COORDINATES.X, Constants.SPAWN_COORDINATES.Y, "npc_witch");
        this.createNPC(-2400, 4600, "npc_fisher");
        this.createNPC(-2500, 4444, "npc_villager");
    }

    private createNPC(x: number, y: number, assetKey: string): string {
        const npcEntity = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(0.05, 0.05);
        sprite.setFixedRotation();
        sprite.setStatic(true);

        this.entityManager.addComponent(npcEntity, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(npcEntity, ComponentID.SPRITE, new SpriteComponent(sprite));

        //Erstellen der InteractionComponent

        return npcEntity;
    }
}