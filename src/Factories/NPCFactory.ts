import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import npcPositions from "../JSON/npc_positions.json";

export class NPCFactory {
    private entityManager: EntityManager;
    private scene: Scene;

    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        npcPositions.npcs.forEach(npc => {
            this.createNPC(npc.x, npc.y, npc.type);
        })
    }

    private createNPC(x: number, y: number, assetKey: string): string {
        const npcEntity = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(0.05, 0.05);
        sprite.setFixedRotation();
        sprite.setStatic(true);

        this.entityManager.addComponent(npcEntity, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(npcEntity, ComponentID.SPRITE, new SpriteComponent(sprite));

        return npcEntity;
    }
}