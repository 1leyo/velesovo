import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
// import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import Image = Phaser.GameObjects.Image;
import Container = Phaser.GameObjects.Container;
import Text = Phaser.GameObjects.Text;

export class InventoryItemFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private inventoryItems: string;

    /**
     * Creates an instance of the ButtonFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where button entities will be created.
     * @param {string} buttons - The name of the  json file that should be used.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene, inventoryItems: string) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.inventoryItems = inventoryItems;
    }

    public create(): void {
        const inventoryItems = this.scene.cache.json.get(this.inventoryItems);
        inventoryItems.inventoryItems.forEach(inventoryItem => {
            const inventoryItemContainer = this.makeItemContainer(
                inventoryItem.containerPositionX, inventoryItem.containerPositionY);

            const image = this.makeItemImage(
                inventoryItem.imagePositionX, inventoryItem.imagePositionY, 
                inventoryItem.imageKey, inventoryItem.scale);

            const text = this.makeItemText(
                inventoryItem.textPositionX, inventoryItem.textPositionY, inventoryItem.text);

            inventoryItemContainer.add([image, text]);

            // eigenartig hier ist, dass return Wert in Methode makeInventoryItemsEntity, aber dieser nie genutzt wird (an Button System orientiert)
            this.makeInventoryItemEntity(
                inventoryItem.name, inventoryItem.inventoryItemContainer, inventoryItem.image, inventoryItem.text);
        });
    }

    private makeItemContainer(containerPositionX: number, containerPositionY: number): Container {
        const itemContainer = this.scene.add.container(containerPositionX, containerPositionY);

        return itemContainer;
    }

    private makeItemImage(imagePositionX: number, imagePositionY: number, imageKey: string, scale: number): Image {
        const inventoryItem = this.scene.add.image(imagePositionX, imagePositionY, imageKey);
        inventoryItem.setOrigin(0.5);
        inventoryItem.setScale(scale);
        inventoryItem.setDepth(GUIConstants.GUI_DEPTH + 1);
        inventoryItem.setName("collectibleImage"); // evtl. unnötig

        return inventoryItem;
    }

    private makeItemText(textPositionX: number, textPositionY: number, text: string): Text {
        const amount = this.scene.add.text(textPositionX, textPositionY, text, {
            fontFamily: "Gurmukhi",
            fontSize: "20px",
            color: "#000000",
        });
        amount.setOrigin(0.5);
        amount.setAlign("center");
        amount.setDepth(GUIConstants.GUI_DEPTH + 1);
        amount.setName("amount"); // evtl. unnötig

        return amount;
    }

    // der name entspricht hier dem SpriteKey (dem Name der vorne bei Assets steht, wird als eindeutiger Key in Map von InventoryGUISystem für availableCollectibles genutzt)
    private makeInventoryItemEntity(name: string, container: Container, inventoryItemImage: Image, amountInInventory: Text): string {
        const inventoryItemID = this.entityManager.addEntity();

        const idComponent = new IDComponent(name);
        const guiContainerComponent = new GUIContainerComponent(container);
        const positionComponent = new PositionComponent(container.x, container.y);
        const guiImageComponent = new GUIImageComponent(inventoryItemImage);
        const guiTextComponent = new GUITextComponent(amountInInventory);
        // const visibilityComponent = new VisibilityComponent(false); kann evtl entfernt werden, da es sowieso eine separate szene ist, die nicht immer sichtbar ist sondern nur geswitched wird, wenn Spieler I drückt. Vllt. reichts dann auch nur aus, wenn Position immer außerhalb Sichtfeld gesetzt wird

        this.entityManager.addComponent(inventoryItemID, ComponentID.ID, idComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_CONTAINER, guiContainerComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(inventoryItemID, ComponentID.GUI_TEXT, guiTextComponent);
        // this.entityManager.addComponent(inventoryItemID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(inventoryItemID);
        if(!tempEntity) { throw new Error("Error when creating inventoryItem Entity."); }

        return inventoryItemID;
    }
}