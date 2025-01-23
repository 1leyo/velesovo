import { EntityManager } from "../Entity/EntityManager.ts";
import { Constants } from "../Constants/Constants.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { InstructionContentComponent } from "../Components/InstructionContentComponent.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import crystalInstructions from "../JSON/crystal_instructions.json";
import { DarkWorldScene } from "../Scenes/DarkWorldScene.ts";
import Text = Phaser.GameObjects.Text;
import TextStyle = Phaser.Types.GameObjects.Text.TextStyle;
import Image = Phaser.GameObjects.Image;
import Container = Phaser.GameObjects.Container;

/**
 * Handles the graphical user interface (GUI) for dialogue interactions in the game (e.g. npcs or crystal).
 *
 * The `DialogueGUISystem` manages the visual components related to dialogues,
 * such as displaying and positioning text, handling background images,
 * and managing close-up images during interactions with the player.
 */
export class DialogueGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private crystalEntity: Entity;

    private dialogueBox: Entity;
    private backgroundImage: Image;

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
     * This method sets up the crystal entity and dialogue box. It also subscribes
     * to relevant events to manage GUI interactions during the dialogue sequences.
     */
    public create(): void {
        this.initializeCrystalEntity();
        this.initializeDialogueBox();
        this.initializeEventSubscriptions();
        this.initializeCrystalEvents();

        if(this.scene.scene.key === "DarkWorldScene") {
            const currentScene = this.scene as DarkWorldScene;
            const levelID = currentScene.getLevelID();
            if(levelID === "npc_witch") {
                this.scene.events.emit(GUIEvents.SHOW_LESHY_INSTRUCTION);
                this.scene.time.delayedCall(20000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_LESHY_INSTRUCTION);
                });
            }
        }
    }

    /**
     * Creates and initializes the dialogue box entity which describes the currently hovered over inventory item.
     * It consists of a GUIContainer, Position, GUIShape, GUIText and Visibility component.
     *
     * @throws {Error} If the IDComponent of an item description could not be created.
     */
    private initializeDialogueBox(): void {
        const dialogueBoxID = this.entityManager.addEntity();

        const dialogueBox = this.makeDialogueBox();

        const containerComponent = new GUIContainerComponent(dialogueBox);
        const positionComponent = new PositionComponent(dialogueBox.x, dialogueBox.y);
        const dialogueBackground = dialogueBox.getByName("dialogueBackground") as Image;
        const bgImageComponent = new BgImageComponent(dialogueBackground.texture.key);
        const guiImageComponent2 = new GUIImageComponent(dialogueBox.getByName("closeUpImage") as Image);
        const textComponent = new GUITextComponent(dialogueBox.getByName("dialogueContent") as Text);
        const visibilityComponent = new VisibilityComponent(false);

        this.entityManager.addComponent(dialogueBoxID, ComponentID.GUI_CONTAINER, containerComponent);
        this.entityManager.addComponent(dialogueBoxID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(dialogueBoxID, ComponentID.BGIMAGE, bgImageComponent);
        this.entityManager.addComponent(dialogueBoxID, ComponentID.GUI_IMAGE, guiImageComponent2);
        this.entityManager.addComponent(dialogueBoxID, ComponentID.GUI_TEXT, textComponent);
        this.entityManager.addComponent(dialogueBoxID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(dialogueBoxID);
        if(!tempEntity) { throw new Error("Error when creating dialogueBox entity."); }

        dialogueBox.setVisible(visibilityComponent.isVisible);
        this.dialogueBox = tempEntity;
    }

    /**
     * Creates a phaser container object to group several phaser objects that visually represent the dialogue box.
     * Represents the state of the item description at the start of the game. It is updated corresponding to the
     * current interaction (e.g. starting conversation with an npc or automatically started dialogues with crystal).
     * The phaser objects in the container are positioned relatively to the position of the container object.
     *
     * @returns {Phaser.GameObjects.Container} The Phaser container object created.
     */
    private makeDialogueBox(): Container {
        const container = this.scene.add.container(960, 780);

        const dialogueBackground = this.scene.add.image(0, 0, "dialogue_background_light");
        dialogueBackground.setOrigin(0.5);
        dialogueBackground.setScale(0.72);
        dialogueBackground.setName("dialogueBackground");
        this.backgroundImage = dialogueBackground;

        const closeUpImage = this.scene.add.image(GUIConstants.CLOSEUP_IMAGE_OFFSET_X, GUIConstants.CLOSEUP_IMAGE_OFFSET_Y, "npc_milas_mother_closeup");
        closeUpImage.setOrigin(0.5);
        closeUpImage.setScale(0.08);
        closeUpImage.setName("closeUpImage");

        const content = "Empty starter text";
        const style: TextStyle = {
            color: "#000000",
            wordWrap: {
                width: 1100,
                useAdvancedWrap: true
            },
            fontFamily: "Gurmukhi",
            fontSize: "16px"
        };
        const dialogueContent = this.scene.add.text(
            GUIConstants.DIALOGUE_INTERNAL_TEXT_OFFSET_X, GUIConstants.DIALOGUE_INTERNAL_TEXT_OFFSET_Y, content, style);
        dialogueContent.setOrigin(0.5);
        dialogueContent.setName("dialogueContent");

        container.add([dialogueBackground, closeUpImage, dialogueContent]);
        container.setDepth(GUIConstants.GUI_DEPTH -3);;
        container.setScrollFactor(0);

        return container;
    }

    /**
    * Initializes the crystal entity, including its instruction content and GUIImage component.
    * The text for the crystal's instructions, which are displayed as a dialogue, is loaded from a JSON file.
    *
    * @throws {Error} If the crystal entity cannot be created.
    */
    private initializeCrystalEntity(): void {
        const crystalID = this.entityManager.addEntity();

        const image = new GUIImageComponent(this.makeCloseUpImageCrystal());
        const instructionsData = crystalInstructions.instructions;
        const instructions = new InstructionContentComponent(
            instructionsData.movement, instructionsData.interact, instructionsData.collect,
            instructionsData.inventory, instructionsData.transition, instructionsData.umrun,
            instructionsData.combatRound, instructionsData.potions, instructionsData.attack,
            instructionsData.delayedAttack, instructionsData.perfectAttack, instructionsData.block,
            instructionsData.delayedBlock, instructionsData.perfectBlock, instructionsData.leshy
        );
    
        this.entityManager.addComponent(crystalID, ComponentID.INSTRUCTION_CONTENT, instructions);
        this.entityManager.addComponent(crystalID, ComponentID.GUI_IMAGE, image);

        const tempEntity = this.entityManager.getEntity(crystalID);
        if(!tempEntity) { throw new Error("Error when creating crystal entity."); };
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
     * Initializes event subscriptions for various GUI events associated with npcs.
     *
     * Listens for the following GUIEvents:
     * - `SHOW_TEXT`: Sets the text visibility to true.
     * - `UPDATE_CLOSEUP`: Updates the close-up image.
     * - `DISPLAY_TEXT`: Updates the displayed text content.
     * - `HIDE_TEXT`: Hides the text and resets the close-up image.
     */
    private initializeEventSubscriptions(): void {
        this.scene.events.on(GUIEvents.SHOW_TEXT, () => {
            this.setDialogueVisibility(true);
        });

        this.scene.events.on(GUIEvents.UPDATE_CLOSEUP, (image: Image) => {
            this.updateCloseUpImage(image);
        });

        this.scene.events.on(GUIEvents.DISPLAY_TEXT, (content: string) => {
            this.updateTextContent(content);
        });

        this.scene.events.on(GUIEvents.HIDE_TEXT, () => {
            this.setDialogueVisibility(false);
        });
    }

    /**
     * Initializes event subscriptions for various GUI events associated with the crystal.
     */
    private initializeCrystalEvents(): void {
        const handleInstructionEvent = (
            instructionKey: keyof InstructionContentComponent,
            showEvent: string,
            hideEvent?: string
        ): void => {
            this.scene.events.once(showEvent, () => {
                const instructions = this.getInstructionContentComponentFromCrystalEntity();
                const closeUpImage = this.getGUIImageComponentFromCrystalEntity();
                this.updateTextContent(instructions[instructionKey]);
                this.updateCloseUpImage(closeUpImage.image);
                this.setDialogueVisibility(true);
                this.scene.events.off(showEvent);
            });

            if(hideEvent) {
                this.scene.events.once(hideEvent, () => {
                    this.setDialogueVisibility(false);
                    this.scene.events.off(hideEvent);
                });
            }
        };

        handleInstructionEvent("movement", GUIEvents.SHOW_INITIAL_INSTRUCTION, GUIEvents.HIDE_INITIAL_INSTRUCTION);
        handleInstructionEvent("collect", GUIEvents.SHOW_COLLECT_INSTRUCTION);
        handleInstructionEvent("interaction", GUIEvents.SHOW_INTERACTION_INSTRUCTION, GUIEvents.HIDE_INTERACTION_INSTRUCTION);
        handleInstructionEvent("inventory", GUIEvents.SHOW_INVENTORY_INSTRUCTION, GUIEvents.HIDE_INVENTORY_INSTRUCTION);
        handleInstructionEvent("umrun", GUIEvents.SHOW_UMRUN_INSTRUCTION, GUIEvents.HIDE_UMRUN_INSTRUCTION);
        handleInstructionEvent("combatRound", GUIEvents.SHOW_COMBATROUND_INSTRUCTION, GUIEvents.HIDE_COMBATROUND_INSTRUCTION);
        handleInstructionEvent("potions", GUIEvents.SHOW_POTIONS_INSTRUCTION, GUIEvents.HIDE_POTIONS_INSTRUCTION);
        handleInstructionEvent("attack", GUIEvents.SHOW_ATTACK_INSTRUCTION, GUIEvents.HIDE_ATTACK_INSTRUCTION);
        handleInstructionEvent("delayedAttack", GUIEvents.SHOW_DELAYEDATTACK_INSTRUCTION, GUIEvents.HIDE_DELAYEDATTACK_INSTRUCTION);
        handleInstructionEvent("perfectAttack", GUIEvents.SHOW_PERFECTATTACK_INSTRUCTION, GUIEvents.HIDE_PERFECTATTACK_INSTRUCTION);
        handleInstructionEvent("block", GUIEvents.SHOW_BLOCK_INSTRUCTION, GUIEvents.HIDE_BLOCK_INSTRUCTION);
        handleInstructionEvent("delayedBlock", GUIEvents.SHOW_DELAYEDBLOCK_INSTRUCTION, GUIEvents.HIDE_DELAYEDBLOCK_INSTRUCTION);
        handleInstructionEvent("perfectBlock", GUIEvents.SHOW_PERFECTBLOCK_INSTRUCTION, GUIEvents.HIDE_PERFECTBLOCK_INSTRUCTION);
        handleInstructionEvent("leshy", GUIEvents.SHOW_LESHY_INSTRUCTION, GUIEvents.HIDE_LESHY_INSTRUCTION);
    }

    /**
     * Synchronizes the GUI position to ensure proper positioning.
     */
    public update(): void {
        const sceneKey = this.scene.scene.key;
        if(sceneKey === "LightWorldScene") {
            this.changeBackgroundImageForWorld("dialogue_background_light");
            this.adjustDisplaySizeForWorld(1);
            this.changeTextColorForWorld("#000000");
            this.updateDialoguePosition(GUIConstants.DIALOGUE_POSITION_LW_X, GUIConstants.DIALOGUE_POSITION_LW_Y);
        } else {
            this.changeBackgroundImageForWorld("dialogue_background_dark");
            this.adjustDisplaySizeForWorld(1.45);
            this.changeTextColorForWorld("#FFFFFF");
            this.updateDialoguePosition(GUIConstants.DIALOGUE_POSITION_DW_X, GUIConstants.DIALOGUE_POSITION_DW_Y);
        }
    }

    // TODO: überarbeiten - evtl. anpassen für light world/dark world und in update methode reinpacken
    /**
     * Updates the position of the background image.
     *
     * The background image is positioned based on the text entity's position,
     * with an additional offset for the background.
     */
    private updateDialoguePosition(positionX: number, positionY: number): void {
        const positionComponent = this.getPositionComponentFromDialogueBoxEntity();
        const containerComponent = this.getContainerComponentFromDialogueBoxEntity();

        positionComponent.x = positionX;
        positionComponent.y = positionY;
        containerComponent.container.setPosition(positionX, positionY);
    }

    /**
     * Updates the content of the displayed text.
     *
     * @param {string} content - The new content to display in the text element.
     */
    private updateTextContent(content: string): void {
        const textComponent = this.getGUITextComponentFromDialogueBoxEntity();

        textComponent.text.text = content;
    }

    /**
     * Sets the visibility of the text and associated GUI elements.
     *
     * @param {boolean} visible - Whether to make the text and associated elements visible or not.
     */
    private setDialogueVisibility(visible: boolean): void {
        const visibilityComponent = this.getVisibilityComponentFromDialogueBoxEntity();
        const containerComponent = this.getContainerComponentFromDialogueBoxEntity();

        visibilityComponent.isVisible = visible;
        containerComponent.container.setVisible(visible);
    }

    /**
     * Updates the close-up image displayed in the dialogue.
     *
     * @param {Phaser.GameObjects.Image} image - The new close-up image to display.
     */
    private updateCloseUpImage(image: Phaser.GameObjects.Image): void {
        const imageComponent = this.getGUIImageComponentFromDialogueBoxEntity();
        imageComponent.image = image;

        const containerComponent = this.getContainerComponentFromDialogueBoxEntity();
        const container = containerComponent.container;

        const existingImage = container.getByName("closeUpImage") as Image;
        existingImage.setTexture(image.texture.key);
    }

    /**
     * Changes the background image of the dialogue box based on the current world.
     *
     * @param {string} imageKey - The key of the new background image to display.
     */
    private changeBackgroundImageForWorld(imageKey: string): void {
        const bgImageComponent = this.getBgImageComponentFromDialogueBoxEntity();
        bgImageComponent.imageKey = imageKey;
        this.backgroundImage.setTexture(imageKey);
    }

    /**
     * Adjusts the display size of the dialogue box for the current scene/world.
     *
     * Scales the container to a new size, as the light world scene uses a camera zoom
     * and other settings and is therefore rendered differently.
     *
     * @param {number} newScale - The new scale factor for the dialogue box.
     */
    private adjustDisplaySizeForWorld(newScale: number): void {
        const containerComponent = this.getContainerComponentFromDialogueBoxEntity();
        containerComponent.container.setScale(newScale);
    }

    /**
     * Updates the text color of the dialogue box for the current scene/world.
    *
     * This method is used to ensure the text color contrasts well with the background,
     * based on the world context (e.g., Light World or Dark World).
     *
     * @param {string} newColor - The new color to apply to the text, in hex format (e.g., "#FFFFFF").
     */
    private changeTextColorForWorld(newColor: string): void {
        const textComponent = this.getGUITextComponentFromDialogueBoxEntity();
        textComponent.text.setColor(newColor);
    }

    /**
     * Retrieves the `GUITextComponent` from the dialogue box entity.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the dialogue box entity.
     * @throws {Error} If the `GUITextComponent` cannot be found.
     */
    private getGUITextComponentFromDialogueBoxEntity(): GUITextComponent {
        const component = this.dialogueBox.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!component) { throw new Error("GUITextComponent cannot be found."); }
        return component;
    }

    /**
     * Retrieves the `VisibilityComponent` from the text entity.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the text entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
    private getVisibilityComponentFromDialogueBoxEntity(): VisibilityComponent {
        const component = this.dialogueBox.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!component) { throw new Error("VisibilityComponent cannot be found."); }
        return component;
    }

    private getBgImageComponentFromDialogueBoxEntity(): BgImageComponent {
        const component = this.dialogueBox.components.get(ComponentID.BGIMAGE) as BgImageComponent | undefined;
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

    /**
     * Retrieves the `PositionComponent` from the dialogue box entity.
     *
     * @returns {PositionComponent} The `PositionComponent` associated with the dialogue box entity.
     * @throws {Error} If the `PositionComponent` cannot be found.
     */
    private getPositionComponentFromDialogueBoxEntity(): PositionComponent {
        const component = this.dialogueBox.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!component) { throw new Error("PositionComponent from dialogue box entity cannot be found."); }
        return component;
    }

    /**
     * Retrieves the `GUIContainerComponent` from the dialogue box entity.
     *
     * @returns {GUIContainerComponent} The `GUIContainerComponent` associated with the dialogue box entity.
     * @throws {Error} If the `GUIContainerComponent` cannot be found.
     */
    private getContainerComponentFromDialogueBoxEntity(): GUIContainerComponent {
        const component = this.dialogueBox.components.get(
            ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
        if(!component) { throw new Error("GUIContainerComponent from dialogue box entity cannot be found."); }

        return component;
    }

    /**
     * Retrieves the `GUIImageComponent` from the dialogue box entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the dialogue box entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getGUIImageComponentFromDialogueBoxEntity(): GUIImageComponent {
        const component = this.dialogueBox.components.get(
            ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!component) { throw new Error("GUIImageComponent from dialogue box entity cannot be found."); }
        return component;
    }
}