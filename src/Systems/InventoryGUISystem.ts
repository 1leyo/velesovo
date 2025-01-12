import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { ActionKeyComponent } from "../Components/ActionKeyComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { InventoryRenderData } from "../Data/InventoryRenderData.ts";
import inventoryItemPositions from "../JSON/inventoryItem_positions.json"
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";

export class InventoryGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private playerEntity: Entity;
    private inventoryHelper: InventoryHelper;

    private background: Entity;
    private availableCollectibles: Map<string, Entity>;
    private itemsInInventory: InventoryRenderData[];

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.initializePlayerEntityReference();
        this.initializeInventoryHelper();
        this.initializeInventoryFrame();
        this.initializeAvailableCollectibles();
        this.initializeItemsInInventory();
        this.registerEvents();
    }

    /**
     * Initializes the reference to the player required for access to the inventory helper.
     *
     * @throws {Error} - If the player entity does not exist or required components are missing.
     */
    private initializePlayerEntityReference(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.VELOCITY,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.INPUT
        ])[0];
        if(!this.playerEntity) { throw new Error("Player entity does not exist."); }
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

    private initializeInventoryFrame(): void {
        const backgroundID = this.entityManager.addEntity();

        const backgroundImage = this.scene.add.image(this.scene.scale.width / 2, this.scene.scale.height / 2, "inventory_frame");
        backgroundImage.setScale(0.75);

        const guiImageComponent = new GUIImageComponent(backgroundImage);
        const visibilityComponent = new VisibilityComponent(true);
        const actionKeyComponent = new ActionKeyComponent("I");

        this.entityManager.addComponent(backgroundID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(backgroundID, ComponentID.VISIBILITY, visibilityComponent);
        this.entityManager.addComponent(backgroundID, ComponentID.ACTION_KEY, actionKeyComponent);

        const tempEntity = this.entityManager.getEntity(backgroundID);
        if (!tempEntity) { throw new Error("Error when creating background Entity."); }

        backgroundImage.setVisible(visibilityComponent.isVisible);
        this.background = tempEntity;
    }

    private initializeAvailableCollectibles(): void {
        const inventoryItemEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.ID,
            ComponentID.GUI_CONTAINER,
            ComponentID.POSITION,
            ComponentID.GUI_IMAGE,
            ComponentID.GUI_TEXT,
            ComponentID.VISIBILITY
        ]);

        inventoryItemEntities.forEach((entity: Entity) => {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent | undefined;

            if(!idComponent) { throw new Error("IDComponent of inventory item cannot be found."); }

            const collectibleName = idComponent.id;
            this.availableCollectibles = this.availableCollectibles.set(collectibleName, entity);
        });
    }

    private initializeItemsInInventory(): void {
        const itemIndex = 1;
        inventoryItemPositions.positions.forEach((position) => {
            this.itemsInInventory.push(new InventoryRenderData(itemIndex + 1, position, false, ""));
        });
    }

    private registerEvents(): void {
        this.scene.events.on(GUIEvents.ADD_REWARD_TO_INVENTORY, (collectibleName: string) => {
            const isInInventory = this.checkInventory(collectibleName);
            if (isInInventory) {
                this.updateItemAmount(collectibleName);
            } else {
                const newIndexInInventory = this.findFirstEmptySlot();
                this.updateItemPosition(newIndexInInventory, collectibleName);
                this.updateItemAmount(collectibleName);
            }
        });
    }

    private findFirstEmptySlot(): number {
        for (const slot of this.itemsInInventory) {
            if (!slot.isOccupied) {
                return slot.itemIndex;
            }
        }
        throw new Error("No free slot available in inventory.");
    }

    private updateItemPosition(newIndexInInventory: number, collectibleName: string): void {
        const { X: newPositionX, Y: newPositionY } = this.getInventoryPositionData(newIndexInInventory);
        
        const itemPositionComponent = this.getPositionComponentFromInventoryItemEntity(collectibleName);
        itemPositionComponent.x = newPositionX;
        itemPositionComponent.y = newPositionY;

        const containerComponent = this.getContainerComponentFromInventoryItemEntity(collectibleName);
        containerComponent.container.setPosition(itemPositionComponent.x, itemPositionComponent.y);
    }

    private getInventoryPositionData(newIndexInInventory: number): { X: number; Y: number } {
        const inventoryItem = this.itemsInInventory.find(
            (item) => item.itemIndex === newIndexInInventory
        );

        if (!inventoryItem) {
            throw new Error(`No inventory render data found for index ${newIndexInInventory}.`);
        }
        return inventoryItem.position;
    }

    private updateItemAmount(collectibleName: string): void {
        const amountInInventory = this.inventoryHelper.getCollectibleCountByKey(collectibleName);

        const itemTextComponent = this.getTextComponentFromInventoryItemEntity(collectibleName);
        itemTextComponent.text.setText(`${amountInInventory}x`);
    }

    private checkInventory(collectibleName: string): boolean {
        return this.itemsInInventory.some((item) => item.collectibleName === collectibleName);
    }

    private getTextComponentFromInventoryItemEntity(collectibleName: string): GUITextComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }

        const textComponent = inventoryItem.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!textComponent) { throw new Error("TextComponent from PickupMessage not found."); }
        return textComponent;
    }

    private getPositionComponentFromInventoryItemEntity(collectibleName: string): PositionComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }
        
        const positionComponent = inventoryItem.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent from inventoryItem cannot be found."); }
        return positionComponent;
    }

    private getContainerComponentFromInventoryItemEntity(collectibleName: string): GUIContainerComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }

        const containerComponent = inventoryItem.components.get(ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
        if(!containerComponent) { throw new Error("GUIContainerComponent from pickupMessage cannot be found."); }
        return containerComponent;
    }
}