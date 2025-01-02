import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";

export class CollectibleSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create() {
        console.log("This is a placeholder so there is no errors. This will be removed soon!")
    }

    public update(): void {
        const playerEntities = this.entityManager.getEntitiesWithComponent(ComponentID.INPUT);
        const collectibleEntities = this.entityManager.getEntitiesWithComponent(ComponentID.COLLECTIBLE);

        if(playerEntities.length !== 1) {
            throw new Error("Player entities either too many or not found at all.");
        }

        const playerEntity = playerEntities[0];

        const inputComponent = playerEntity.components.get(ComponentID.INPUT) as InputComponent | undefined;
        const spriteComponent = playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

        if(!inputComponent) { throw new Error("Input component does not exist."); }
        if(!spriteComponent) { throw new Error("Sprite component does not exist."); }

        const playerSprite = spriteComponent.sprite;
        if(!playerSprite) { throw new Error("Player sprite does not exist."); }

        const eKey = inputComponent.keys["E"];
        if(!eKey) { throw new Error("Input key does not exist or is not properly initialized."); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        collectibleEntities.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            const collectibleComponent = entity.components.get(ComponentID.COLLECTIBLE) as CollectibleComponent | undefined;

            if(!spriteComponent) { throw new Error("Sprite component does not exist."); }
            if(!collectibleComponent) { throw new Error("Collectible component does not exist."); }

            const collectibleSprite = spriteComponent.sprite;

            if(!collectibleSprite) { throw new Error("Collectible sprite does not exist."); }

            const distance = Phaser.Math.Distance.Between(
                playerSprite.x,
                playerSprite.y,
                collectibleSprite.x,
                collectibleSprite.y
            );

            if(distance < Constants.INTERACTION_DISTANCE) {
                this.moveToInventory(entity, playerEntity);
                this.handleCollectibleEntity(entity);
            }
        });
    }

    private handleCollectibleEntity(entity: Entity): void {
        const collectibleComponent = entity.components.get(ComponentID.COLLECTIBLE) as CollectibleComponent | undefined;
        if(!collectibleComponent) { throw new Error("Collectible component does not exist."); }

        collectibleComponent.isPickedUp = true;

        const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("Sprite component does not exist."); }

        spriteComponent.sprite.setVisible(false);

        const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("Visibility component does not exist."); }

        visibilityComponent.isVisible = false;

        this.scene.matter.world.remove(spriteComponent.sprite);
    }

    private moveToInventory(collectibleEntity: Entity, playerEntity: Entity): void {
        const inventoryComponent = playerEntity.components.get(ComponentID.INVENTORY) as InventoryComponent | undefined;

        if(!inventoryComponent) { throw new Error("InventoryComponent does not exist."); }

        inventoryComponent.inventory.set(collectibleEntity.id, collectibleEntity);
    }
}