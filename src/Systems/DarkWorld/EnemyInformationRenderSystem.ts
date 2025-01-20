import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";

export class EnemyInformationRenderSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private enemies: Entity[];

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.enemies = [];
    }

    public create(): void {
        this.initializeEnemyEntities();
    }

    private initializeEnemyEntities(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.HEALTH,
            ComponentID.ID,
            ComponentID.POSITION
        ]);

        if(validEntities.length <= 0) { throw new Error("No enemy entities found."); }

        this.enemies = validEntities;
    }

}