import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { CollectibleType } from "../Constants/CollectibleType.ts";
import { CollectibleTypeComponent } from "../Components/CollectibleTypeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { Factory } from "./Factory.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { StateManager } from "../StateStorage/StateManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";

/**
 * Factory class for creating collectible entities in the game.
 * This class handles the creation of collectible entities with various components, such as sprite,
 * type, visibility, and collectible status.
 */
export class CollectibleFactory implements Factory {
    /**
     * The entity manager responsible for managing entities in the game.
     */
    private entityManager: EntityManager;

    /**
     * The Phaser scene where the collectibles will be placed.
     */
    private scene: Phaser.Scene;

    /**
     * Creates an instance of the `CollectibleFactory`.
     *
     * @param {EntityManager} entityManager - The entity manager for managing entities.
     * @param {Phaser.Scene} scene - The Phaser scene where the collectibles will be added.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Creates multiple collectibles based on pre-defined positions and properties from the `collectiblePositions` data.
     * This method iterates over the positions and creates individual collectibles using the
     * `makeSingleCollectible` method.
     */
    public create(): void {
        const stateManager = StateManager.getInstance();
        const stateData = stateManager.loadCollectibleState();

        stateData.collectibles.forEach((collectible) => {
            const entity = this.makeSingleCollectible(
                collectible.x,
                collectible.y,
                collectible.assetKey,
                collectible.scale,
                collectible.type,
                collectible.isVisible,
                collectible.isPickedUp
            );

            if(collectible.isPickedUp) {
                this.addToPlayerInventory(entity);
                this.removeFromWorld(entity);
            }
        });
    }

    /**
     * Creates a single collectible entity with specified properties.
     * This method adds the necessary components to the entity, such as sprite,
     * type, visibility, and collectible status.
     *
     * @param {number} x - The x-coordinate of the collectible.
     * @param {number} y - The y-coordinate of the collectible.
     * @param {string} assetKey - The key for the asset to be used for the collectible's sprite.
     * @param {number} scale - The scale of the collectible sprite.
     * @param {string} type - The type of the collectible (e.g., "STORY", "NPC_QUEST").
     * @param {boolean} isVisible - Whether the collectible should be visible or not.
     * @param {boolean} isPickedUp - Whether the collectible has been picked up or not.
     *
     * @throws {Error} Throws an error if the collectible type is invalid.
     */
    private makeSingleCollectible(
        x: number,
        y: number,
        assetKey: string,
        scale: number,
        type: string,
        isVisible: boolean,
        isPickedUp: boolean
    ): Entity {
        const entityID = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);

        sprite.setScale(scale);
        sprite.setOrigin(0.5, 0.5);
        sprite.setStatic(true);
        sprite.setVisible(isVisible);

        const typeComponent: CollectibleTypeComponent | undefined = this.makeTypeComponent(type);

        if(!typeComponent) { throw new Error("Collectible could not be created due to invalid type."); }

        this.entityManager.addComponent(entityID, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE_TYPE, typeComponent);
        this.entityManager.addComponent(entityID, ComponentID.VISIBILITY, new VisibilityComponent(isVisible));
        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.COLLECTIBLE, new CollectibleComponent(isPickedUp));
        const visibleHeight = sprite.height * sprite.scaleY;
        this.entityManager.addComponent(entityID, ComponentID.ACTION_PROMPT, new ActionPromptComponent("actionPrompt", sprite.x, sprite.y, visibleHeight*1.25));

        return this.entityManager.getEntity(entityID)!;
    }

    /**
     * Creates a `CollectibleTypeComponent` based on the provided collectible type.
     *
     * @param {string} type - The type of the collectible (e.g., "STORY", "NPC_QUEST").
     *
     * @returns {CollectibleTypeComponent | undefined} - Returns the `CollectibleTypeComponent` if the type is valid,
     * or `undefined` if the type is invalid.
     */
    private makeTypeComponent(type: string): CollectibleTypeComponent | undefined {
        let newType: CollectibleType;

        if(Object.values(CollectibleType).includes(type as CollectibleType)) {
            newType = type as CollectibleType;
        } else {
            return undefined;
        }

        return new CollectibleTypeComponent(newType);
    }

    /**
     * Adds a collected item to the player's inventory.
     * The player's inventory is retrieved using the `INVENTORY` component.
     *
     * @param {Entity} entity - The collectible entity to add to the inventory.
     */
    private addToPlayerInventory(entity: Entity): void {
        const playerEntity = this.entityManager.getEntitiesWithComponent(ComponentID.INVENTORY)[0];
        const inventoryComponent = playerEntity.getComponent<InventoryComponent>(ComponentID.INVENTORY);

        inventoryComponent.inventory.set(entity.id, entity);
    }

    /**
     * Removes a collectible entity from the world.
     * The entity’s sprite is removed from the physics world and the action prompt is deleted.
     *
     * @param {Entity} entity - The collectible entity to be removed.
     */
    private removeFromWorld(entity: Entity): void {
        const collectibleSpriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);
        this.scene.matter.world.remove(collectibleSpriteComponent.sprite);

        entity.components.delete(ComponentID.ACTION_PROMPT);
    }
}