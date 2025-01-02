import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import collectiblePositions from "../JSON/collectible_positions.json";
import { CollectibleType } from "../Constants/CollectibleType.ts";
import { CollectibleTypeComponent } from "../Components/CollectibleTypeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";

export class CollectibleFactory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public makeCollectibles(): void {
        collectiblePositions.collectibles.forEach((collectible) => {
            this.makeSingleCollectible(
                collectible.x,
                collectible.y,
                collectible.assetKey,
                collectible.scale,
                collectible.type,
                collectible.isVisible
            );
        });
    }

    private makeSingleCollectible(x: number, y: number, assetKey: string, scale: number, type: string, isVisible: boolean): void {
        const entityID = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(scale);
        sprite.setOrigin(0.5, 0.5);
        sprite.setStatic(true);
        sprite.setVisible(isVisible);

        const typeComponent: CollectibleTypeComponent | undefined = this.makeTypeComponent(type);

        if(!typeComponent) { throw new Error("Collectible could not be created due to invalid type."); }

        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE_TYPE, typeComponent);
        this.entityManager.addComponent(entityID, ComponentID.VISIBILITY, new VisibilityComponent(isVisible));
        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE, new CollectibleComponent(false));
    }

    private makeTypeComponent(type: string): CollectibleTypeComponent | undefined {
        let newType: CollectibleType;

        if(Object.values(CollectibleType).includes(type as CollectibleType)) {
            newType = type as CollectibleType;
        } else {
            return undefined;
        }

        return new CollectibleTypeComponent(newType);
    }
}