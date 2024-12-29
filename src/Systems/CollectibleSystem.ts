import { EntityManager } from "../Entity/EntityManager.ts";

export class CollectibleSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.scene.matter.world.on("collisionstart", this.handleCollision.bind(this));
    }

    private handleCollision(event: Phaser.Types.Physics.Matter.MatterCollisionData): void {
        console.log("collision", event);
    }
}