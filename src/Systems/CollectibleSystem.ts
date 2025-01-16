import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { ActionPromptSystem } from "./ActionPromptSystem.ts";
import Sprite = Phaser.GameObjects.Sprite;

/**
 * Manages the collection of items in the game, handling player interaction with collectible objects.
 *
 * The `CollectibleSystem` listens for player input and determines if the player is close enough to collect an item.
 * It then moves the collected item to the player's inventory and updates the visibility of the item.
 */
export class CollectibleSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;
    private inventoryHelper: InventoryHelper;
    private actionPromptSystem: ActionPromptSystem;
    private playerSprite: Sprite;

    /**
     * Creates a new instance of the `CollectibleSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing entities and their components.
     * @param {Phaser.Scene} scene - The current scene in the game where the collectibles
     * and player interactions are handled.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.initializePlayerEntityReference();
        this.initializeInventoryHelper();
        this.initializeActionPrompt();
    }

    /**
     * Updates the state of the `CollectibleSystem`, checking for player input and handling collectible interaction.
     *
     * The method checks if the player is within range of any collectibles and processes the collection by
     * moving the item to the player's inventory and hiding it from the world.
     */
    public update(): void {
        const playerEntities = this.entityManager.getEntitiesWithComponent(ComponentID.INPUT);

        if(playerEntities.length !== 1) {
            throw new Error("Player entities either too many or not found at all.");
        }

        const playerEntity = playerEntities[0];

        const inputComponent = playerEntity.components.get(ComponentID.INPUT) as InputComponent | undefined;
        const spriteComponent = playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

        if(!inputComponent) { throw new Error("Input component does not exist."); }
        if(!spriteComponent) { throw new Error("Sprite component does not exist."); }

        this.playerSprite = spriteComponent.sprite;
        if(!this.playerSprite) { throw new Error("Player sprite does not exist."); }

        this.prompt();

        const eKey = inputComponent.keys["E"];
        if(!eKey) { throw new Error("Input key does not exist or is not properly initialized."); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        this.handleCollectibles((entity, distance) => {
            if(distance < Constants.INTERACTION_DISTANCE) {
                this.moveToInventory(entity, playerEntity);
                this.handleCollectibleEntity(entity);
            }
        });
    }

    /**
     * Handles the collected item by marking it as picked up and hiding its sprite from the world.
     *
     * @param {Entity} entity - The entity representing the collectible item.
     */
    private handleCollectibleEntity(entity: Entity): void {
        const collectibleComponent = entity.components.get(ComponentID.COLLECTIBLE) as CollectibleComponent | undefined;
        if(!collectibleComponent) { throw new Error("Collectible component does not exist."); }

        if(collectibleComponent.isPickedUp) {
            return;
        }

        collectibleComponent.isPickedUp = true;

        this.scene.events.emit(SoundEvents.COLLECT_COLLECTIBLE);

        const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("Sprite component does not exist."); }

        spriteComponent.sprite.setVisible(false);

        const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("Visibility component does not exist."); }

        visibilityComponent.isVisible = false;

        this.scene.matter.world.remove(spriteComponent.sprite);
        
        const collectibleName = this.inventoryHelper.getCollectibleDisplayName(spriteComponent.spriteKey);
        const collectibleKey = spriteComponent.spriteKey;
        this.scene.events.emit(GUIEvents.SHOW_PICKUPMESSAGE, collectibleName, collectibleKey);
        this.scene.events.emit(GUIEvents.UPDATE_QUESTDISPLAY_PROGRESS, collectibleKey);
        this.scene.events.emit(GUIEvents.ADD_COLLECTIBLE_TO_INVENTORY, collectibleKey);
    }

    /**
     * Moves the collected item to the player's inventory.
     *
     * @param {Entity} collectibleEntity - The entity representing the collectible item.
     * @param {Entity} playerEntity - The entity representing the player who is collecting the item.
     */
    private moveToInventory(collectibleEntity: Entity, playerEntity: Entity): void {
        const inventoryComponent = playerEntity.components.get(ComponentID.INVENTORY) as InventoryComponent | undefined;

        if(!inventoryComponent) { throw new Error("InventoryComponent does not exist."); }

        inventoryComponent.inventory.set(collectibleEntity.id, collectibleEntity);
    }

    /**
     * Initializes the player entity by fetching it from the entity manager.
     *
     * The player entity is expected to have the `INPUT`, `INVENTORY`, `VELOCITY`, and `SPRITE` components.
     *
     * @throws {Error} If the player entity cannot be found.
     */
    // hinzugefügt, um auf inventoryHelper zugreifen zu können
    // (um assetKey als String für pickupMessage je nach eingesammelten Collectible anpassen zu können)
    private initializePlayerEntityReference(): void {
        const playerEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.VELOCITY,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.INPUT
        ]);

        if(playerEntities.length !== 1) {
            throw new Error("Player entities either too many or not found at all.");
        }

        this.playerEntity = playerEntities[0];
    }

    /**
     * Initializes the inventory helper for the player.
     *
     * @throws {Error} - If the player's inventory component is not found.
     */
    private initializeInventoryHelper(): void {
        const inventoryComponent = this.playerEntity.components.get(
            ComponentID.INVENTORY
        ) as InventoryComponent | undefined;
        if(!inventoryComponent) { throw new Error("InventoryComponent not found"); }

        this.inventoryHelper = new InventoryHelper(inventoryComponent);
    }

    private initializeActionPrompt(): void {
        const actionPromptEntities = this.entityManager.getEntitiesWithComponent(ComponentID.ACTION_PROMPT);

        actionPromptEntities.forEach((entity: Entity) => {
            const actionPromptComponent = entity.components.get(
                ComponentID.ACTION_PROMPT
            ) as ActionPromptComponent | undefined;
            if(!actionPromptComponent) { throw new Error("ActionPrompt component does not exist."); }
        });

        this.actionPromptSystem = new ActionPromptSystem(this.entityManager, this.scene);
        this.actionPromptSystem.create();
    }

    /**
     * Handles collectible prompts based on player distance.
     */
    private prompt(): void {
        this.handleCollectibles((entity, distance) => {
            if(distance < Constants.INTERACTION_DISTANCE) {
                this.scene.events.emit(GUIEvents.PROMPT_ON, entity.id);
            } else {
                this.scene.events.emit(GUIEvents.PROMPT_OFF, entity.id);
            }
        });
    }

    /**
     * Handles interactions with collectible entities based on distance.
     *
     * @param {Function} action - The action to execute when a collectible is within interaction range.
     */
    private handleCollectibles(action: (entity: Entity, distance: number) => void): void {
        const collectibleEntities = this.entityManager.getEntitiesWithComponent(ComponentID.COLLECTIBLE);

        collectibleEntities.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            const collectibleComponent = entity.components.get(
                ComponentID.COLLECTIBLE
            ) as CollectibleComponent | undefined;

            if(!spriteComponent) { throw new Error("Sprite component does not exist."); }
            if(!collectibleComponent) { throw new Error("Collectible component does not exist."); }

            const collectibleSprite = spriteComponent.sprite;
            if(!collectibleSprite) { throw new Error("Collectible sprite does not exist."); }

            const distance = Phaser.Math.Distance.Between(
                this.playerSprite.x,
                this.playerSprite.y,
                collectibleSprite.x,
                collectibleSprite.y
            );

            action(entity, distance);
        });
    }

    /**
     * Moves the collected item to the player's inventory.
     *
     * @param {Entity} collectibleEntity - The entity representing the collectible item.
     * @param {Entity} playerEntity - The entity representing the player who is collecting the item.
     */
    private moveToInventory(collectibleEntity: Entity, playerEntity: Entity): void {
        const inventoryComponent = playerEntity.components.get(ComponentID.INVENTORY) as InventoryComponent | undefined;

        if(!inventoryComponent) { throw new Error("InventoryComponent does not exist."); }

        inventoryComponent.inventory.set(collectibleEntity.id, collectibleEntity);
    }

    /**
     * Handles the collected item by marking it as picked up and hiding its sprite from the world.
     *
     * @param {Entity} entity - The entity representing the collectible item.
     */
    private handleCollectibleEntity(entity: Entity): void {
        const collectibleComponent = entity.components.get(ComponentID.COLLECTIBLE) as CollectibleComponent | undefined;
        if(!collectibleComponent) { throw new Error("Collectible component does not exist."); }

        if(collectibleComponent.isPickedUp) {
            return;
        }

        collectibleComponent.isPickedUp = true;

        this.scene.events.emit(SoundEvents.COLLECT_COLLECTIBLE);
        this.scene.events.emit(GUIEvents.PROMPT_OFF, entity.id);
        this.scene.events.emit(GUIEvents.PROMPT_DELETE, entity.id);

        const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("Sprite component does not exist."); }

        spriteComponent.sprite.setVisible(false);

        const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("Visibility component does not exist."); }

        visibilityComponent.isVisible = false;

        this.scene.matter.world.remove(spriteComponent.sprite);

        const collectibleName = this.inventoryHelper.getCollectibleDisplayName(spriteComponent.spriteKey);
        const collectibleKey = spriteComponent.spriteKey;
        this.scene.events.emit(GUIEvents.SHOW_PICKUPMESSAGE, collectibleName, collectibleKey);
        this.scene.events.emit(GUIEvents.UPDATE_QUESTDISPLAY_PROGRESS, collectibleKey);
    }
}