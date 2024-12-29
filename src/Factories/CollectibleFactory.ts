import { EntityManager } from "../Entity/EntityManager.ts";
import { Constants } from "../Constants/Constants.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";

export class CollectibleFactory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public makeCollectibles(): void {
        this.makeSingleCollectible(
            Constants.SPAWN_COORDINATES.X,
            Constants.SPAWN_COORDINATES.Y,
            "placeholder_collectible"
        );
    }

    private makeSingleCollectible(x: number, y: number, assetKey: string): void {
        const entityID = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(0.1);

        this.scene.matter.world.add(sprite);

        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE, new CollectibleComponent(false));
    }
}