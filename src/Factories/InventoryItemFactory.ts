import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import inventoryItems from "../JSON/inventoryItems.json";
import Image = Phaser.GameObjects.Image;
import Container = Phaser.GameObjects.Container;
import Text = Phaser.GameObjects.Text;

/**
 * Factory class for creating inventory item entities in the game.
 * This class is responsible for creating all inventory items defined in the JSON configuration file
 * and adding the appropriate components to each inventory item.
 */
export class InventoryItemFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    /**
     * Creates an instance of the InventoryItemFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where inventory item entities will be created.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Creates all inventory item entities defined in the JSON configuration file.
     */
    public create(): void {
        inventoryItems.inventoryItems.forEach(inventoryItem => {
            const inventoryItemContainer = this.makeItemContainer(
                inventoryItem.containerPositionX, inventoryItem.containerPositionY);

            const image = this.makeItemImage(
                inventoryItem.imagePositionX, inventoryItem.imagePositionY, 
                inventoryItem.imageKey, inventoryItem.scale);

            const text = this.makeItemText(
                inventoryItem.textPositionX, inventoryItem.textPositionY, inventoryItem.text);

            inventoryItemContainer.add([image, text]);

            this.makeInventoryItemEntity(
                inventoryItem.name, inventoryItemContainer, image, text);
        });
    }

    /**
     * Creates a Phaser Container Object for storing several Phaser Objects that represent the inventory item.
     *
     * @param {number} containerPositionX - The x coordinate of the container.
     * @param {number} containerPositionY - The y coordinate of the container.
     *
     * @returns {Phaser.GameObjects.Container} The Phaser Container Object created.
     */
    private makeItemContainer(containerPositionX: number, containerPositionY: number): Container {
        const itemContainer = this.scene.add.container(containerPositionX, containerPositionY);
        itemContainer.setDepth(GUIConstants.GUI_DEPTH + 1);
        itemContainer.setScrollFactor(0);
        itemContainer.setVisible(false);

        return itemContainer;
    }

    /**
     * Creates a Phaser Image Object that represents the inventory item icon.
     *
     * @param {number} imagePositionX - The x coordinate of the image.
     * @param {number} imagePositionY - The y coordinate of the image.
     * @param {string} imageKey - The key of the image asset.
     * @param {number} scale - The scale of the image.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser Image Object created.
     */
    private makeItemImage(imagePositionX: number, imagePositionY: number, imageKey: string, scale: number): Image {
        const inventoryItem = this.scene.add.image(imagePositionX, imagePositionY, imageKey);
        inventoryItem.setOrigin(0.5);
        inventoryItem.setScale(scale);
        inventoryItem.setDepth(GUIConstants.GUI_DEPTH + 1);
        inventoryItem.setName("collectibleImage");

        return inventoryItem;
    }

    /**
     * Creates a Phaser Text Object that shows the amount of the item.
     *
     * @param {number} textPositionX - The x coordinate of the text.
     * @param {number} textPositionY - The y coordinate of the text.
     * @param {string} text - The amount of the item in the inventory.
     * 
     * @returns {Phaser.GameObjects.Image} The Phaser Text Object created.
     */
    private makeItemText(textPositionX: number, textPositionY: number, text: string): Text {
        const amount = this.scene.add.text(textPositionX, textPositionY, text, {
            fontFamily: "Gurmukhi",
            fontSize: "25px",
            color: "#000000",
        });
        amount.setOrigin(0.5);
        amount.setAlign("center");
        amount.setDepth(GUIConstants.GUI_DEPTH + 1);
        amount.setName("amount");

        return amount;
    }

    /**
     * Creates single inventory item entity with ID, GUIContainer, Position, GUIImage, GUIText and Visibility Component.
     *
     * @param {string} name - The id name of the inventory item. Matches the spriteKey of the collectible.
     * @param {Container} container - The container of the inventory item.
     * @param {Phaser.GameObjects.Image} inventoryItemImage - The image of the collectible in the inventory.
     * @param {Phaser.GameObjects.Text} amountInInventory - The amount of the item.
     *
     * @returns {string} - The unique ID of the created inventory item entity.
     */
    private makeInventoryItemEntity(
        name: string, container: Container, inventoryItemImage: Image, amountInInventory: Text
    ): string {
        const inventoryItemID = this.entityManager.addEntity();

        const idComponent = new IDComponent(name);
        const guiContainerComponent = new GUIContainerComponent(container);
        const positionComponent = new PositionComponent(container.x, container.y);
        const guiImageComponent = new GUIImageComponent(inventoryItemImage);
        const guiTextComponent = new GUITextComponent(amountInInventory);
        const visibilityComponent = new VisibilityComponent(container.visible);

        this.entityManager.addComponent(inventoryItemID, ComponentID.ID, idComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_CONTAINER, guiContainerComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_TEXT, guiTextComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(inventoryItemID);
        if(!tempEntity) { throw new Error("Error when creating inventoryItem Entity."); }

        return inventoryItemID;
    }
}