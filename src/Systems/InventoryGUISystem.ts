import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { GUIShapeComponent } from "../Components/GUIShapeComponent.ts";
import { InventoryRenderData } from "../Data/InventoryRenderData.ts";
import inventoryItemPositions from "../JSON/inventoryItem_positions.json";
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import Text = Phaser.GameObjects.Text;
import Graphics = Phaser.GameObjects.Graphics;
import Container = Phaser.GameObjects.Container;

/**
 * Manages the graphical user interface (GUI) elements of the player´s inventory.
 *
 * The `InventoryGUISystem` handles the visual representation of the current items in the inventory
 * and updates it dynamically by listening to various events induced by the player.
 */
export class InventoryGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private playerEntity: Entity;
    private inventoryHelper: InventoryHelper;

    private background: Entity;
    private itemDescription: Entity;
    private availableCollectibles: Map<string, Entity> = new Map();
    private itemsInInventory: InventoryRenderData[] = [];

    /**
     * Creates a new instance of the `InventoryGUISystem`.
     *
     * @param {EntityManager} entityManager - Manages all entities and their components in the ECS pattern.
     * @param {Phaser.Scene} scene - The current scene in which the GUI is rendered.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Initializes GUI elements like the inventory frame, containers for the individual inventory items
     * and their description. Also initializes the render data for dynamically updating the display of the items.
     * Sets up the required player entity reference to retrieve required data via the inventory helper.
     */
    public create(): void {
        this.initializePlayerEntityReference();
        this.initializeInventoryHelper();
        this.initializeAvailableCollectibles();
        this.initializeItemsInInventory();
        this.initializeInventoryFrame();
        this.initializeItemDescription();
        this.initializeItemsFromState();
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

    /**
     * Creates and initializes the background entity representing the inventory frame
     * which consists of a GUIImage, position and visibility component.
     * 
     * @throws {Error} If the background could not be created.
     */
    private initializeInventoryFrame(): void {
        const backgroundID = this.entityManager.addEntity();

        const backgroundImage = this.scene.add.image(960, 540, "inventory_frame");
        backgroundImage.setOrigin(0.5);
        backgroundImage.setScrollFactor(0);
        backgroundImage.setScale(0.50);
        backgroundImage.setDepth(GUIConstants.GUI_DEPTH - 2);
        backgroundImage.setAlpha(0);

        const guiImageComponent = new GUIImageComponent(backgroundImage);
        const positionComponent = new PositionComponent(backgroundImage.x, backgroundImage.y);
        const visibilityComponent = new VisibilityComponent(false);

        this.entityManager.addComponent(backgroundID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(backgroundID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(backgroundID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(backgroundID);
        if(!tempEntity) { throw new Error("Error when creating background entity."); }

        this.background = tempEntity;
    }

    /**
     * Creates and initializes the individual inventory item entities of all available collectibles
     * which consist of an ID, GUIContainer, Position, GUIImage and GUIText component.
     * Stores the created entities in a map using the idComponent as key for easier access.
     * 
     * @throws {Error} If the IDComponent of an inventory item cannot be found.
     */
    private initializeAvailableCollectibles(): void {
        const inventoryItemEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.ID,
            ComponentID.GUI_CONTAINER,
            ComponentID.POSITION,
            ComponentID.GUI_IMAGE,
            ComponentID.GUI_TEXT,
        ]);

        inventoryItemEntities.forEach((entity: Entity) => {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent | undefined;

            if(!idComponent) { throw new Error("IDComponent of inventory item cannot be found."); }

            const collectibleName = idComponent.id;
            this.availableCollectibles = this.availableCollectibles.set(collectibleName, entity);
        });
    }

    /**
     * Loads collectibles that should be in the inventory, when the collectibles are being loaded from
     * local storage. This is needed so collectibles are correctly displayed if they are already in the players
     * inventory before starting the game.
     */
    private initializeItemsFromState(): void {
        const collectibles = this.entityManager.getEntitiesWithComponent(ComponentID.COLLECTIBLE);
        const collectiblesPickedUp: Entity[] = [];

        collectibles.forEach((collectible: Entity) => {
            const collectibleComponent = collectible.getComponent<CollectibleComponent>(ComponentID.COLLECTIBLE);

            if(collectibleComponent.isPickedUp) {
                collectiblesPickedUp.push(collectible);
            }
        });

        collectiblesPickedUp.forEach((collectible: Entity) => {
            const spriteComponent = collectible.getComponent<SpriteComponent>(ComponentID.SPRITE);
            const collectibleName = spriteComponent.spriteKey;

            const isInInventory = this.checkInventory(collectibleName);
            if(isInInventory) {
                this.updateItemAmount(collectibleName);
            } else {
                const newIndexInInventory = this.findFirstEmptySlot();
                this.updateItemPosition(newIndexInInventory, collectibleName);
                this.updateItemAmount(collectibleName);
                this.setSlotOccupied(newIndexInInventory, collectibleName);
            }
        });
    }

    /**
     * 
     * Initializes an array that contains relevant data for rendering the individual inventory objects at the 
     * correct position. The array initially contains information about the index and the respective position of 
     * the items to be rendered. It is dynamically updated to also contain information about whether the index is 
     * currently occupied and by which collectible.
     */
    private initializeItemsInInventory(): void {
        let itemIndex = 1;
        inventoryItemPositions.positions.forEach((position) => {
            this.itemsInInventory.push(new InventoryRenderData(itemIndex, position, false, ""));
            itemIndex++;
        });
    }

    /**
     * Creates and initializes the item description entity which describes the currently hovered over inventory item.
     * It consists of a GUIContainer, Position, GUIShape, GUIText and Visibility component.
     * 
     * @throws {Error} If the IDComponent of an item description could not be created.
     */
    private initializeItemDescription(): void {
        const itemDescriptionID = this.entityManager.addEntity();

        const itemDescription = this.makeItemDescription();

        const containerComponent = new GUIContainerComponent(itemDescription);
        const positionComponent = new PositionComponent(itemDescription.x, itemDescription.y);
        const shapeComponent = new GUIShapeComponent(itemDescription.getByName("descriptionBackground") as Graphics);
        const textComponent = new GUITextComponent(itemDescription.getByName("descriptionText") as Text);
        const visibilityComponent = new VisibilityComponent(false);

        this.entityManager.addComponent(itemDescriptionID, ComponentID.GUI_CONTAINER, containerComponent);
        this.entityManager.addComponent(itemDescriptionID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(itemDescriptionID, ComponentID.GUI_SHAPE, shapeComponent);
        this.entityManager.addComponent(itemDescriptionID, ComponentID.GUI_TEXT, textComponent);
        this.entityManager.addComponent(itemDescriptionID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(itemDescriptionID);
        if(!tempEntity) { throw new Error("Error when creating itemDescription entity."); }

        itemDescription.setVisible(visibilityComponent.isVisible);
        this.itemDescription = tempEntity;
    }

    /**
     * Creates a phaser container object to group several phaser objects that visually represent the item description.
     * Represents the state of the item description at the start of the game. Is updated corresponding to the hovered
     * over item later. 
     * The phaser objects in the container are positioned relatively to the position of the container object.
     *
     * @returns {Phaser.GameObjects.Container} The Phaser container object created.
     */
    private makeItemDescription(): Container {
        const container = this.scene.add.container(960, 732);

        const descriptionBackground = this.scene.add.graphics();

        const rectWidth = 270;
        const rectHeight = 50;
        const originX = -rectWidth / 2;
        const originY = -rectHeight / 2;

        descriptionBackground.setName("descriptionBackground");
        descriptionBackground.fillStyle(0xFFFFFF);
        descriptionBackground.fillRoundedRect(originX, originY, rectWidth, rectHeight, 15);

        const descriptionText = this.scene.add.text(0, 0, "", {
            fontFamily: "Gurmukhi",
            fontSize: "25px",
            color: "#0000000",
        });
        descriptionText.setOrigin(0.5);
        descriptionText.setName("descriptionText");

        container.add([descriptionBackground, descriptionText]);
        container.setDepth(GUIConstants.GUI_DEPTH + 2);
        container.setScrollFactor(0);

        return container;
    }

    /**
     * Registers events which update the inventory GUI by listening to various GUI events.
     *
     * Listens for the following GUIEvents:
     * - `OPEN_INVENTORY`: To show the player the inventory which displays the currently collected collectibles.
     * - `CLOSE_INVENTORY`: To hide the player inventory.
     * - `ADD_REWARD_TO_INVENTORY`: To either update the amount if the reward is already in the inventory or to add it.
     * - `ADD_COLLECTIBLE_TO_INVENTORY`: To either update the amount if the collectible is already 
     *    in the inventory or to add it.
     * - `UPDATE_INVENTORY`: To remove the collectibles from the inventory when returning to the npc.
     */
    private registerEvents(): void {
        this.scene.events.on(GUIEvents.OPEN_INVENTORY, () => {
            this.setInventoryFrameVisible();
            this.setInventoryItemsVisible();
        });

        this.scene.events.on(GUIEvents.CLOSE_INVENTORY, () => {
            this.setInventoryFrameInvisible();
            this.setInventoryItemsInvisible();
        });

        this.scene.events.on(GUIEvents.ADD_REWARD_TO_INVENTORY, (collectibleName: string) => {
            const isInInventory = this.checkInventory(collectibleName);
            if(isInInventory) {
                this.updateItemAmount(collectibleName);
            } else {
                const newIndexInInventory = this.findFirstEmptySlot();
                this.updateItemPosition(newIndexInInventory, collectibleName);
                this.updateItemAmount(collectibleName);
                this.setSlotOccupied(newIndexInInventory, collectibleName);
            }
        });

        this.scene.events.on(GUIEvents.ADD_COLLECTIBLE_TO_INVENTORY, (collectibleName: string) => {
            const isInInventory = this.checkInventory(collectibleName);
            if(isInInventory) {
                this.updateItemAmount(collectibleName);
            } else {
                const newIndexInInventory = this.findFirstEmptySlot();
                this.updateItemPosition(newIndexInInventory, collectibleName);
                this.updateItemAmount(collectibleName);
                this.setSlotOccupied(newIndexInInventory, collectibleName);
            }
        });

        this.scene.events.on(GUIEvents.UPDATE_INVENTORY, (collectibleName: string) => {
            const isInInventory = this.checkInventory(collectibleName);
            if(isInInventory) {
                this.removeItem(collectibleName);
                this.setRemovedItemsInvisible(collectibleName);
            }
        });

        this.registerHoverEventsForInventoryItems();
    }

    /**
     * Registers the hover events which trigger the description text to show/hide beneath the hovered inventory item.
     */
    private registerHoverEventsForInventoryItems(): void {
        this.availableCollectibles.forEach((entity, collectibleName) => {
            const containerComponent = entity.components.get(
                ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
    
            if(containerComponent) {
                const container = containerComponent.container;
                
                const hoverAreaWidth = 140;
                const hoverAreaHeight = 140;
                container.setSize(hoverAreaWidth, hoverAreaHeight);
                container.setInteractive();
                container.on("pointerover", () => {
                    this.showItemDescription(collectibleName, containerComponent);
                });
    
                container.on("pointerout", () => {
                    this.hideItemDescription();
                });
            }
        });
    }

    /**
     * Makes the inventory frame visible when the player opens the inventory.
     */
    private setInventoryFrameVisible(): void {
        const visibilityComponent = this.getVisibilityComponentFromBackgroundEntity();
        const imageComponent = this.getImageComponentFromBackgroundEntity();

        visibilityComponent.isVisible = true;
        imageComponent.image.setAlpha(1);
    }

    /**
     * Makes the inventory items in the inventory visible when the player opens the inventory.
     */
    private setInventoryItemsVisible(): void {
        const occupiedItems = this.itemsInInventory.filter(item => item.isOccupied);
    
        occupiedItems.forEach(item => {
            const collectibleName = item.collectibleName;
            const inventoryItemEntity = this.availableCollectibles.get(collectibleName);
    
            if(inventoryItemEntity) {
                const containerComponent = inventoryItemEntity.components.get(
                    ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
                const visibilityComponent = inventoryItemEntity.components.get(
                    ComponentID.VISIBILITY) as VisibilityComponent | undefined;
                if(containerComponent && visibilityComponent) {
                    containerComponent.container.setVisible(true);
                    visibilityComponent.isVisible = true;
                }
            } else {
                console.warn(`Collectible "${collectibleName}" cannot be found in availableCollectibles.`);
            }
        });
    }

    /**
     * Makes the inventory frame invisible when the player closes the inventory.
     */
    private setInventoryFrameInvisible(): void {
        const visibilityComponent = this.getVisibilityComponentFromBackgroundEntity();
        const imageComponent = this.getImageComponentFromBackgroundEntity();

        visibilityComponent.isVisible = false;
        imageComponent.image.setAlpha(0);
    }

    /**
     * Makes the inventory items in the inventory invisible when the player closes the inventory.
     */
    // Bedingung, dass es nur für die Items gemacht wird, die sich in den Slots 1-8 befinden - sobald Tränke klar
    private setInventoryItemsInvisible(): void {
        const occupiedItems = this.itemsInInventory.filter(item => item.isOccupied);
    
        occupiedItems.forEach(item => {
            const collectibleName = item.collectibleName;
            const inventoryItemEntity = this.availableCollectibles.get(collectibleName);
    
            if(inventoryItemEntity) {
                const containerComponent = inventoryItemEntity.components.get(
                    ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
                const visibilityComponent = inventoryItemEntity.components.get(
                    ComponentID.VISIBILITY) as VisibilityComponent | undefined;
                if(containerComponent && visibilityComponent) {
                    containerComponent.container.setVisible(false);
                    visibilityComponent.isVisible = false;
                }
            } else {
                console.warn(`Collectible "${collectibleName}" cannot be found in availableCollectibles.`);
            }
        });
    }

    /**
     * Makes the inventory items in the inventory invisible when the player hands over the collectibles to the NPC.
     */
    private setRemovedItemsInvisible(collectibleName: string): void {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
    
        if(!inventoryItem) {
            console.warn(`Entity with key '${collectibleName}' cannot be found availableCollectibles.`);
            return;
        }

        const visibilityComponent = this.getVisibilityComponentFromInventoryItemEntity(collectibleName);
        visibilityComponent.isVisible = false;
    
        const containerComponent = this.getContainerComponentFromInventoryItemEntity(collectibleName);
        containerComponent.container.setVisible(false);
    }
    
    /**
     * Finds the first available index in the inventory where the item should be displayed.
     * @returns {number} The index of the inventory slot.
     */
    private findFirstEmptySlot(): number {
        for(const slot of this.itemsInInventory) {
            if(!slot.isOccupied) {
                return slot.itemIndex;
            }
        }
        throw new Error("No free slot available in inventory.");
    }

    /**
     * Positions the inventory item at the new index (first available slot).
     * @param {number} newIndexInInventory - The new index.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private updateItemPosition(newIndexInInventory: number, collectibleName: string): void {
        const { X: newPositionX, Y: newPositionY } = this.getInventoryPositionData(newIndexInInventory);
        
        const itemPositionComponent = this.getPositionComponentFromInventoryItemEntity(collectibleName);
        itemPositionComponent.x = newPositionX;
        itemPositionComponent.y = newPositionY;

        const containerComponent = this.getContainerComponentFromInventoryItemEntity(collectibleName);
        containerComponent.container.setPosition(itemPositionComponent.x, itemPositionComponent.y);
    }

    /**
     * Retrieves the coordinates where the added inventory item is to be displayed by using the new index.
     * @param {number} newIndexInInventory - The new index.
     * @returns {number, number} - The new coordinates of the inventory item.
     */
    private getInventoryPositionData(newIndexInInventory: number): { X: number; Y: number } {
        const inventoryItem = this.itemsInInventory.find(
            (item) => item.itemIndex === newIndexInInventory
        );

        if(!inventoryItem) {
            throw new Error(`No inventory render data found for index ${newIndexInInventory}.`);
        }
        return inventoryItem.position;
    }

    /**
     * Updates the amount of the inventory item.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private updateItemAmount(collectibleName: string): void {
        const amountInInventory = this.inventoryHelper.getCollectibleCountByKey(collectibleName);

        const itemTextComponent = this.getTextComponentFromInventoryItemEntity(collectibleName);
        itemTextComponent.text.setText(`${amountInInventory}x`);
    }

    /**
     * Occupies the free slot found.
     * @param {number} newIndexInInventory - The index of the slot.
     * @param {string} collectibleName - The key of the inventory item.
     * @throws {Error} If the render data of the index cannot be found. 
     */
    private setSlotOccupied(newIndexInInventory: number, collectibleName: string): void  {
        const inventoryItem = this.itemsInInventory.find(
            (item) => item.itemIndex === newIndexInInventory
        );

        if(!inventoryItem) {
            throw new Error(`No inventory render data found for index ${newIndexInInventory}.`);
        }
        
        inventoryItem.isOccupied = true;
        inventoryItem.collectibleName = collectibleName;
    }

    /**
     * Checks the inventory whether the collectible specified by the key is already in the inventory.
     * @param {string} collectibleName - The key of the inventory item.
     * @returns {boolean} Indicating whether the collectible is already in the inventory (true) or not (false). 
     */
    private checkInventory(collectibleName: string): boolean {
        return this.itemsInInventory.some((item) => item.collectibleName === collectibleName);
    }

    /**
     * Removes the item from the inventory.
     * @param {string} collectibleName - The key of the inventory item. 
     */
    private removeItem(collectibleName: string): void  {
        const itemToRemove = this.itemsInInventory.find(
            (item) => item.collectibleName === collectibleName
        );

        if(!itemToRemove) {
            throw new Error(`No inventory render data found for item ${collectibleName}.`);
        }

        itemToRemove.isOccupied = false;
        itemToRemove.collectibleName = "";
    }

    /**
     * Shows the item description text that is displayed under the hovered over inventory item.
     */
    private showItemDescription(collectibleName: string, collectibleContainerComponent: GUIContainerComponent): void {
        const textComponent = this.itemDescription.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        const visibilityComponent = this.itemDescription.components.get(
            ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        const containerComponent = this.itemDescription.components.get(
            ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
    
        if(!textComponent || !visibilityComponent || !containerComponent) {
            throw new Error("Required components of item description entity cannot be found.");
        }

        const newPositionX = collectibleContainerComponent.container.x;
        const newPositionY = collectibleContainerComponent.container.y + 92;
        containerComponent.container.setPosition(newPositionX, newPositionY);

        const displayName = this.inventoryHelper.getCollectibleDisplayName(collectibleName);
        textComponent.text.setText(`${displayName}`);
        containerComponent.container.setVisible(true);
        visibilityComponent.isVisible = true;
    }

    /**
     * Hides the item description text that is displayed under the hovered inventory item.
     */
    private hideItemDescription(): void {
        const visibilityComponent = this.itemDescription.components.get(
            ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        const containerComponent = this.itemDescription.components.get(
            ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
    
        if(!visibilityComponent || !containerComponent) {
            throw new Error("Required components of item description entity cannot be found.");
        }
    
        containerComponent.container.setVisible(false);
        visibilityComponent.isVisible = false;
    }

    /**
     * Retrieves the `GUIImageComponent` from the background entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the background entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getImageComponentFromBackgroundEntity(): GUIImageComponent {
        const imageComponent = this.background.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!imageComponent) {
            throw new Error("ImageComponent from background cannot be found.");
        }
        return imageComponent;
    }

    /**
     * Retrieves the `VisibilityComponent` from the background entity.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the background entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
    private getVisibilityComponentFromBackgroundEntity(): VisibilityComponent {
        const visibilityComponent = this.background.components.get(
            ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) {
            throw new Error("VisibilityComponent from background cannot be found.");
        }
        return visibilityComponent;
    }

    /**
     * Retrieves the `GUITextComponent` from an inventory item entity specified by the key.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the inventory item entity.
     * @throws {Error} If the entity cannot be retrieved via the passed key.
     * @throws {Error} If the `PositionComponent` cannot be found.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private getTextComponentFromInventoryItemEntity(collectibleName: string): GUITextComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }

        const textComponent = inventoryItem.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!textComponent) { throw new Error("TextComponent from inventory item entity cannot be found."); }
        return textComponent;
    }

    /**
     * Retrieves the `PositionComponent` from an inventory item entity specified by the key.
     *
     * @returns {PositionComponent} The `PositionComponent` associated with the inventory item entity.
     * @throws {Error} If the entity cannot be retrieved via the passed key.
     * @throws {Error} If the `PositionComponent` cannot be found.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private getPositionComponentFromInventoryItemEntity(collectibleName: string): PositionComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }
        
        const positionComponent = inventoryItem.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent from inventory item entity cannot be found."); }
        return positionComponent;
    }

    /**
     * Retrieves the `GUIContainerComponent` from an inventory item entity specified by the key.
     *
     * @returns {GUIContainerComponent} The `GUIContainerComponent` associated with the inventory item entity.
     * @throws {Error} If the entity cannot be retrieved via the passed key.
     * @throws {Error} If the `GUIContainerComponent` cannot be found.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private getContainerComponentFromInventoryItemEntity(collectibleName: string): GUIContainerComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }

        const containerComponent = inventoryItem.components.get(
            ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
        if(!containerComponent) { throw new Error("GUIContainerComponent from inventory item entity cannot be found."); }
        return containerComponent;
    }

    /**
     * Retrieves the `VisibilityComponent` from an inventory item entity specified by the key.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the inventory item entity.
     * @throws {Error} If the entity cannot be retrieved via the passed key.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     * @param {string} collectibleName - The key of the inventory item.
     */
    private getVisibilityComponentFromInventoryItemEntity(collectibleName: string): VisibilityComponent {
        const inventoryItem = this.availableCollectibles.get(collectibleName);
        if(!inventoryItem) { throw new Error(`Entity with key '${collectibleName}' not found in availableCollectibles.`); }

        const visibilityComponent = inventoryItem.components.get(
            ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("GUIContainerComponent from inventory item entity cannot be found."); }
        return visibilityComponent;
    }
}