import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";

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

    private handleCollision(event: Phaser.Physics.Matter.Events.CollisionStartEvent): void {
        const pairs = event.pairs;

        pairs.forEach((pair) => {
            const { bodyA, bodyB } = pair;

            const collectibleEntity = this.findCollectibleBody(bodyA) || this.findCollectibleBody(bodyB);
            const isPlayer = this.isPlayerBody(bodyA) || this.isPlayerBody(bodyB);

            if(collectibleEntity && isPlayer) {
                console.log("Collectible successfully");
                this.handleCollectibleEntity(collectibleEntity);
            }
        });
    }

    private handleCollectibleEntity(entity: Entity): void {
        const collectibleComponent = entity.components.get(ComponentID.COLLECTIBLE) as CollectibleComponent;
        collectibleComponent.isPickedUp = true;

        const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent;
        spriteComponent.sprite.setVisible(false);
    }

    private findCollectibleBody(body: MatterJS.BodyType): Entity | null {
        const collectibleEntities = this.entityManager.getEntitiesWithComponent(ComponentID.COLLECTIBLE);

        for(const entity of collectibleEntities) {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

            if(spriteComponent?.sprite.body === body) {
                return entity;
            }
        }

        return null;
    }

    private isPlayerBody(body: MatterJS.BodyType): boolean {
        const playerEntities = this.entityManager.getEntitiesWithComponent(ComponentID.INPUT);

        for(const entity of playerEntities) {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

            if(spriteComponent?.sprite.body === body) {
                return true;
            }
        }

        return false;
    }
}