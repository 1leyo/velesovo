import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import collectiblePositions from "../JSON/collectible_positions.json";

export class CollectibleFactory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public makeCollectibles(): void {
        collectiblePositions.collectibles.forEach((collectible) => {
            this.makeSingleCollectible(collectible.x, collectible.y, collectible.assetKey, collectible.scale);
        });
    }

    private makeSingleCollectible(x: number, y: number, assetKey: string, scale: number): void {
        const entityID = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(scale);
        sprite.setOrigin(0.5, 0.5);
        sprite.setStatic(true);

        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE, new CollectibleComponent(false));
    }
}