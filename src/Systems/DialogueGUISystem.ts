import { EntityManager } from "../Entity/EntityManager.ts";
import { Constants } from "../Constants/Constants.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { InstructionContentComponent } from "../Components/InstructionContentComponent.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import crystalInstructions from "../JSON/crystal_instructions.json";
import Text = Phaser.GameObjects.Text;
import TextStyle = Phaser.Types.GameObjects.Text.TextStyle;
import Image = Phaser.GameObjects.Image;

/**
 * Handles the graphical user interface (GUI) for dialogue interactions in the game.
 *
 * The `DialogueGUISystem` manages the visual components related to dialogues,
 * such as displaying and positioning text, handling background images,
 * and managing close-up images during interactions with the player.
 */
export class DialogueGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;
    private textEntity: Entity;
    private crystalEntity: Entity;
    private backgroundImage: Image;
    private closeUpImage: Image | undefined;

    /**
     * Creates a new instance of the `DialogueGUISystem`.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing entities and their components.
     * @param {Phaser.Scene} scene - The current scene in the game where the GUI elements will be displayed.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Initializes the GUI elements required for the dialogue system.
     *
     * This method sets up the player entity, the text display entity,
     * and the background image entity. It also subscribes to relevant
     * events to manage GUI interactions during the dialogue sequences.
     */
    public create(): void {
        this.initializePlayerEntity();
        this.initializeTextEntity();
        this.initializeBackgroundImage();
        this.initializeCrystalEntity();
        this.initializeEventSubscriptions();
        this.initializeCrystalEvents();
    }

    /**
     * Initializes the player entity by fetching it from the entity manager.
     *
     * The player entity is expected to have the `INPUT`, `INVENTORY`, `VELOCITY`, and `SPRITE` components.
     *
     * @throws {Error} If the player entity cannot be found.
     */
    private initializePlayerEntity(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.INVENTORY,
            ComponentID.VELOCITY,
            ComponentID.SPRITE
        ])[0];

        if(!this.playerEntity) { throw new Error("PlayerEntity cannot be found."); }
    }

    /**
     * Initializes the text entity, including its text component, position, visibility, and background image.
     */
    private initializeTextEntity(): void {
        const textEntityID = this.entityManager.addEntity();

        const text = this.makeText();
        const guiTextComponent = new GUITextComponent(text);

        const positionComponent = new PositionComponent(text.x, text.y);

        const bgImageComponent = new BgImageComponent("dialogue_background_light");

        const visibilityComponent = new VisibilityComponent(false);
        text.visible = visibilityComponent.isVisible;

        this.entityManager.addComponent(textEntityID, ComponentID.GUI_TEXT, guiTextComponent);
        this.entityManager.addComponent(textEntityID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(textEntityID, ComponentID.VISIBILITY, visibilityComponent);
        this.entityManager.addComponent(textEntityID, ComponentID.BGIMAGE, bgImageComponent);

        const tempEntity = this.entityManager.getEntity(textEntityID);
        if(!tempEntity) { throw new Error("Error when creating GUITextEntity."); }

        this.textEntity = tempEntity;
    }

    /**
     * Initializes the background image for the dialogue GUI.
     *
     * Sets the background image position based on the position of the text entity.
     * Also ensures the background image is visible according to the visibility component.
     */
    private initializeBackgroundImage(): void {
        // const positionComponent = this.getPositionComponentFromTextEntity();

        const bgImageComponent = this.textEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent | undefined;
        if(!bgImageComponent) { throw new Error("BgImageComponent not found"); }

        const visibilityComponent = this.getVisibilityComponentFromTextEntity();

/*         const x = positionComponent.x;
        const y = positionComponent.y; */
        const x = 960;
        const y = 540;
        const key = bgImageComponent.imageKey;

        this.backgroundImage = this.scene.add.image(x, y, key);
        this.backgroundImage.setVisible(visibilityComponent.isVisible);
        this.backgroundImage.setDepth(GUIConstants.GUI_DEPTH - 4);

        this.backgroundImage.setScrollFactor(0);
    }

    /**
    * Initializes the crystal entity, including its instruction content and GUIImage component.
    * The text for the crystal's instructions, which are displayed as a dialogue, is loaded from a JSON file.
    *
    * @throws {Error} If the crystal entity cannot be created.
    */
    private initializeCrystalEntity(): void {
        const crystalID = this.entityManager.addEntity();
    
        const crystalCloseUp = this.makeCloseUpImageCrystal();
        const image = new GUIImageComponent(crystalCloseUp);

        const { movement, interact, collect, inventory, transition, firstBattle } = crystalInstructions.instructions;
        const instructions = new InstructionContentComponent(movement, interact, collect, inventory, transition, firstBattle);
    
        this.entityManager.addComponent(crystalID, ComponentID.INSTRUCTION_CONTENT, instructions);
        this.entityManager.addComponent(crystalID, ComponentID.GUI_IMAGE, image);
    
        const tempEntity = this.entityManager.getEntity(crystalID);
        if(!tempEntity) { throw new Error("Error when creating GUITextEntity."); }
    
        this.crystalEntity = tempEntity;
    }

    /**
    * Creates and returns the close-up image of the crystal shown in the dialogue window.
    *
    * The close-up image is initially invisible and positioned at the player's spawn coordinates.
    *
    * @returns {Phaser.GameObjects.Image} The close-up image of the crystal.
    */
    private makeCloseUpImageCrystal(): Image {
        const image = this.scene.add.image(
            Constants.SPAWN_COORDINATES.X,
            Constants.SPAWN_COORDINATES.Y,
            "crystal_closeup"
        );

        image.setVisible(false);
        image.setOrigin(0.5, 0.5);

        return image;
    }

    /**
     * Initializes event subscriptions for various GUI events.
     *
     * Listens for the following GUIEvents:
     * - `SHOW_TEXT`: Sets the text visibility to true.
     * - `UPDATE_CLOSEUP`: Updates the close-up image.
     * - `DISPLAY_TEXT`: Updates the displayed text content.
     * - `HIDE_TEXT`: Hides the text and resets the close-up image.
     */
    private initializeEventSubscriptions(): void {
        this.scene.events.on(GUIEvents.SHOW_TEXT, () => {
            this.setTextVisibility(true);
        });

        this.scene.events.on(GUIEvents.UPDATE_CLOSEUP, (image: Image) => {
            this.updateCloseUpImage(image);
        });

        this.scene.events.on(GUIEvents.DISPLAY_TEXT, (content: string) => {
            this.updateTextContent(content);
        });

        this.scene.events.on(GUIEvents.HIDE_TEXT, () => {
            this.setTextVisibility(false);
            this.closeUpImage = undefined;
        });
    }

    private initializeCrystalEvents(): void {
        this.scene.events.on(GUIEvents.SHOW_INITIAL_INSTRUCTION, () => {
            const instructions = this.getInstructionContentComponentFromCrystalEntity();
            const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
            this.updateTextContent(instructions.movement);
            this.updateCloseUpImage(closeUpImage.image);
            this.setTextVisibility(true);
        });

        this.scene.events.on(GUIEvents.HIDE_INITIAL_INSTRUCTION, () => {
            this.setTextVisibility(false);
            this.closeUpImage = undefined;
        });

        this.scene.events.once(GUIEvents.SHOW_COLLECT_INSTRUCTION, () => {
            const instructions = this.getInstructionContentComponentFromCrystalEntity();
            const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
            this.updateTextContent(instructions.collect);
            this.updateCloseUpImage(closeUpImage.image);
            this.setTextVisibility(true);
        });

        this.scene.events.once(GUIEvents.SHOW_INTERACTION_INSTRUCTION, () => {
            const instructions = this.getInstructionContentComponentFromCrystalEntity();
            const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
            this.updateTextContent(instructions.interaction);
            this.updateCloseUpImage(closeUpImage.image);
            this.setTextVisibility(true);
        });

        this.scene.events.once(GUIEvents.HIDE_INTERACTION_INSTRUCTION, () => {
            this.setTextVisibility(false);
            this.closeUpImage = undefined;
        });

        this.scene.events.once(GUIEvents.SHOW_INVENTORY_INSTRUCTION, () => {
            const instructions = this.getInstructionContentComponentFromCrystalEntity();
            const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
            this.updateTextContent(instructions.inventory);
            this.updateCloseUpImage(closeUpImage.image);
            this.setTextVisibility(true);
        });

        this.scene.events.once(GUIEvents.HIDE_INVENTORY_INSTRUCTION, () => {
            this.setTextVisibility(false);
            this.closeUpImage = undefined;
        });

        this.scene.events.once(GUIEvents.SHOW_FIRSTBATTLE_INSTRUCTION, () => {
            const instructions = this.getInstructionContentComponentFromCrystalEntity();
            const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
            this.updateTextContent(instructions.firstBattle);
            this.updateCloseUpImage(closeUpImage.image);
            this.setTextVisibility(true);
        });

        // TODO: Event for instructions before transitioning to dark world and imforming mila about missing parents
    }

    /**
     * Synchronizes the GUI position to ensure proper positioning.
     */
    public update(): void {
        this.updateTextPosition();

        const sceneKey = this.scene.scene.key;
        if(sceneKey === "LightWorldScene") {
            this.changeBackgroundImageForWorld("dialogue_background_light");
        } else {
            this.changeBackgroundImageForWorld("dialogue_background_dark");
        }
    }

    /**
     * Updates the position of the text and background elements based on the player's position.
     * Also updates the position of the close-up image, if it exists.
     */
    private updateTextPosition(): void {
        const playerPositionComponent = this.playerEntity.components.get(
            ComponentID.POSITION
        ) as PositionComponent | undefined;

        if(!playerPositionComponent) { throw new Error("PositionComponent cannot be found."); }

        const textPositionComponent = this.getPositionComponentFromTextEntity();
        const guiTextComponent = this.getGUITextComponentFromTextEntity();

/*         textPositionComponent.x = playerPositionComponent.x;
        textPositionComponent.y = playerPositionComponent.y + GUIConstants.DIALOGUE_GUI_OFFSET_Y; */

        textPositionComponent.x = 960;
        textPositionComponent.y = 540;

        guiTextComponent.text.x = textPositionComponent.x + GUIConstants.DIALOGUE_INTERNAL_TEXT_OFFSET_X;
        guiTextComponent.text.y = textPositionComponent.y + GUIConstants.DIALOGUE_INTERNAL_TEXT_OFFSET_Y;

        this.updateBackgroundPosition();

        if(this.closeUpImage) {
            this.updateCloseUpPosition();
        }
    }

    /**
     * Updates the position of the background image.
     *
     * The background image is positioned based on the text entity's position,
     * with an additional offset for the background.
     */
    private updateBackgroundPosition(): void {
        const textPositionComponent = this.getPositionComponentFromTextEntity();

        this.backgroundImage.x = textPositionComponent.x;
        this.backgroundImage.y = textPositionComponent.y;

        this.updateBackgroundSize();
    }

    /**
     * Adjusts the scale of the background image.
     */
    private updateBackgroundSize(): void {
        this.backgroundImage.setScale(0.72);
    }

    /**
     * Updates the content of the displayed text.
     *
     * @param {string} content - The new content to display in the text element.
     */
    private updateTextContent(content: string): void {
        const guiTextComponent = this.getGUITextComponentFromTextEntity();

        guiTextComponent.text.text = content;
    }

    /**
     * Sets the visibility of the text and associated GUI elements.
     *
     * @param {boolean} visible - Whether to make the text and associated elements visible or not.
     */
    private setTextVisibility(visible: boolean): void {
        const visibilityComponent = this.getVisibilityComponentFromTextEntity();
        const guiTextComponent = this.getGUITextComponentFromTextEntity();

        visibilityComponent.isVisible = visible;
        guiTextComponent.text.visible = visibilityComponent.isVisible;

        this.setBackgroundVisibility();
        this.setCloseUpVisibility();
    }

    /**
     * Synchronizes the visibility of the background image to the visibility of the text entity.
     */
    private setBackgroundVisibility(): void {
        const visibilityComponent = this.getVisibilityComponentFromTextEntity();
        this.backgroundImage.visible = visibilityComponent.isVisible;
    }

    /**
     * Synchronizes the visibility of the close-up image to the visibility of the text entity.
     */
    private setCloseUpVisibility(): void {
        const visibilityComponent = this.getVisibilityComponentFromTextEntity();
        if(this.closeUpImage) {
            this.closeUpImage.visible = visibilityComponent.isVisible;
        }
    }

    /**
     * Updates the close-up image displayed in the dialogue.
     *
     * @param {Phaser.GameObjects.Image} image - The new close-up image to display.
     */
    private updateCloseUpImage(image: Phaser.GameObjects.Image): void {
        const visibilityComponent = this.getVisibilityComponentFromTextEntity();
        this.closeUpImage = image;
        this.closeUpImage.setScale(0.08);
        this.closeUpImage.setDepth(GUIConstants.GUI_DEPTH);

        this.closeUpImage.visible = visibilityComponent.isVisible;
    }

    /**
     * Updates the position of the close-up image, ensuring it is positioned relative to the text entity.
     */
    private updateCloseUpPosition(): void {
        const textPositionComponent = this.getPositionComponentFromTextEntity();

        if(this.closeUpImage) {
            this.closeUpImage.x = textPositionComponent.x + GUIConstants.CLOSEUP_IMAGE_OFFSET_X;
            this.closeUpImage.y = textPositionComponent.y + GUIConstants.CLOSEUP_IMAGE_OFFSET_Y;
        }
    }

    private changeBackgroundImageForWorld(imageKey: string): void {
        const bgImageComponent = this.getBgImageComponentFromTextEntity();

        bgImageComponent.imageKey = imageKey;
        this.backgroundImage.setTexture(imageKey);
    }

    /**
     * Creates a Phaser text object with a default message and style.
     *
     * @returns {Phaser.GameObjects.Text} The Phaser text object created with default content and style.
     */
    private makeText(): Text {
        const content = "Empty Starter Text";
/*         const x = Constants.SPAWN_COORDINATES.X;
        const y = Constants.SPAWN_COORDINATES.Y; */
        const x = 960;
        const y = 540;
        const style: TextStyle = {
            color: "#000000",
            wordWrap: {
                width: 1100,
                useAdvancedWrap: true
            },
            fontFamily: "Gurmukhi",
            fontSize: "16px"
        };
        const text = this.scene.add.text(x, y, content, style);
        text.setDepth(GUIConstants.GUI_DEPTH -3);
        text.setScrollFactor(0);

        return text;
    }

    /**
     * Retrieves the `GUITextComponent` from the text entity.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the text entity.
     * @throws {Error} If the `GUITextComponent` cannot be found.
     */
    private getGUITextComponentFromTextEntity(): GUITextComponent {
        const component = this.textEntity.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!component) { throw new Error("GUITextComponent cannot be found."); }
        return component;
    }

    /**
     * Retrieves the `VisibilityComponent` from the text entity.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the text entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
    private getVisibilityComponentFromTextEntity(): VisibilityComponent {
        const component = this.textEntity.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!component) { throw new Error("VisibilityComponent cannot be found."); }
        return component;
    }
    /**
     * Retrieves the `PositionComponent` from the text entity.
     *
     * @returns {PositionComponent} The `PositionComponent` associated with the text entity.
     * @throws {Error} If the `PositionComponent` cannot be found.
     */
    private getPositionComponentFromTextEntity(): PositionComponent {
        const component = this.textEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!component) { throw new Error("PositionComponent cannot be found."); }
        return component;
    }

    private getBgImageComponentFromTextEntity(): BgImageComponent {
        const component = this.textEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent | undefined;
        if(!component) { throw new Error("BgImageComponent cannot be found."); };
        return component;
    }

    /**
     * Retrieves the `InstructionContentComponent` from the crystal entity.
     *
     * @returns {InstructionContentComponent} The `InstructionContentComponent` associated with the crystal entity.
     * @throws {Error} If the `InstructionContentComponent` cannot be found.
     */
    private getInstructionContentComponentFromCrystalEntity(): InstructionContentComponent {
        const component = this.crystalEntity.components.get(
            ComponentID.INSTRUCTION_CONTENT) as InstructionContentComponent | undefined;
        if(!component) { throw new Error("InstructionContentComponent from crystal entity cannot be found."); }
        return component;
    }

     /**
     * Retrieves the `GUIImageComponent` from the crystal entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the crystal entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getGUIImageComponentFromCrystalEntity(): GUIImageComponent {
        const component = this.crystalEntity.components.get(
            ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!component) { throw new Error("GUIImageComponent from crystal entity cannot be found."); }
        return component;
    }
}