import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActionKeyComponent } from "../Components/ActionKeyComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import Image = Phaser.GameObjects.Image;

/**
 * A factory class responsible for creating button entities in a Phaser scene.
 * The factory uses the information from a JSON file to instantiate buttons with images, text, and components.
 */
export class ButtonFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private readonly buttons: string;

    /**
     * Creates an instance of the ButtonFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where button entities will be created.
     * @param {string} buttons - The name of the button json file that should be used.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene, buttons: string) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.buttons = buttons;
    }

    /**
     * Creates all button entities defined in the JSON configuration file.
     * This method iterates over the predefined button attributes and initializes.
     */
    public create(): void {
        const buttons = this.scene.cache.json.get(this.buttons);

        // @ts-expect-error("Any is allowed here as this data is loaded from JSON.")
        buttons.buttons.forEach(button => {
            const buttonImage = this.makeButton(button.x, button.y, button.image, button.scale, button.isVisible);
            const infoText = this.makeButtonText(button.infoText[0].text, button.infoText[0].x, button.infoText[0].y);
            this.makeButtonEntity(button.name, buttonImage, infoText, button.key, button.isVisible);
        });
    }

    /**
     * Creates a single button entity with image, position, input and text components.
     *
     * @param {string} name - The id name of the button.
     * @param {Image} button - The image of the button icon.
     * @param {Phaser.GameObjects.Text} infoText - The info text of the button.
     * @param {string} key - The key to trigger the buttons' event.
     * @param {boolean} isVisible - If the button is visible or not.
     *
     * @returns {string} - The unique ID of the created button entity.
     */
    private makeButtonEntity(
        name: string,
        button: Image,
        infoText: Phaser.GameObjects.Text,
        key: string,
        isVisible: boolean
    ): void {
        const buttonID = this.entityManager.addEntity();

        const idComponent = new IDComponent(name);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);
        const actionKeyComponent = new ActionKeyComponent(key);
        const guiTextComponent = new GUITextComponent(infoText);
        const visibilityComponent = new VisibilityComponent(isVisible);

        this.entityManager.addComponent(buttonID, ComponentID.ID, idComponent);
        this.entityManager.addComponent(buttonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(buttonID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(buttonID, ComponentID.ACTION_KEY, actionKeyComponent);
        this.entityManager.addComponent(buttonID, ComponentID.GUI_TEXT, guiTextComponent);
        this.entityManager.addComponent(buttonID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(buttonID);
        if(!tempEntity) { throw new Error("Error when creating button Entity."); }
    }

    /**
     * Creates a Phaser image object which acts as a button by setting it interactive.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser image object created.
     */
    private makeButton(originX: number, originY: number, imageKey: string, scale: number, isVisible: boolean): Image {
        const button = this.scene.add.image(originX, originY, imageKey);
        button.setScrollFactor(0);
        button.setDepth(GUIConstants.GUI_DEPTH);
        button.setInteractive();
        button.setScale(scale);
        button.setVisible(isVisible);
        return button;
    }

    /**
     * Creates a Phaser text object which acts as info text when hovering over the button.
     *
     * @param {string} text - The info text for this button
     * @param {number} originX - The horizontal position of the button image.
     * @param {number} originY - The vertical position of the button image.
     *
     * @returns {Phaser.GameObjects.Text} The Phaser text object created.
     */
    private makeButtonText(text: string, originX: number, originY: number): Phaser.GameObjects.Text {
        const infoText = this.scene.add.text(originX, originY, text, {
                fontFamily: "Gurmukhi",
                fontSize: "20px",
                color: "#ffffff",
        });
        infoText.setAlpha(0);
        infoText.setDepth(GUIConstants.GUI_DEPTH);
        infoText.setScrollFactor(0);

        return infoText;
    }
}