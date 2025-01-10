import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { IDComponent } from "../../Components/IDComponent.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";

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
        this.displayEnemyNumbers();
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

    private displayEnemyNumbers(): void {
        this.enemies.forEach((enemy) => {
            this.displaySingleEnemyNumber(enemy);
        });
    }

    private displaySingleEnemyNumber(enemy: Entity): void {
        const idComponent = enemy.components.get(ComponentID.ID) as IDComponent | undefined;
        if(!idComponent) { throw new Error("No IDComponent found."); }

        const positionComponent = enemy.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("No PositionComponent found."); }

        const numberID = idComponent.id;
        const verticalOffset = -300;

        this.scene.add.text(
            positionComponent.x,
            positionComponent.y + verticalOffset,
            numberID
        );
    }
}