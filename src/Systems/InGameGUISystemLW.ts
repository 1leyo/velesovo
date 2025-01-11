import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { GUIShapeComponent } from "../Components/GUIShapeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { QuestHelper } from "../Helper/QuestHelper.ts";
import { CollectibleData } from "../Data/CollectibleData.ts";
import Image = Phaser.GameObjects.Image;
import Container = Phaser.GameObjects.Container;
import Text = Phaser.GameObjects.Text;
import Graphics = Phaser.GameObjects.Graphics;

/**
 * Manages the graphical user interface (GUI) elements in the in-game graphical user interface (GUI).
 *
 * The `InGameGUISystemLW` handles visual components such as buttons, messages, and the quest display.
 * It provides the player with all the necessary information during the game and listens for events,
 * which are induced by him to dynamically update the GUI.
 */
export class InGameGUISystemLW {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private pauseButton: Entity;
    private inventoryButton: Entity;
    private infoText: Entity;
    private questDisplay: Entity;
    private pickupMessage: Entity;
    private questHelper: QuestHelper;
    private currentQuest: CollectibleData[];
    private currentCollectibleKey: string;
    private amountOfCollectibleTypesInQuest = 0;
    private currentCollectibleType = 0;
    private amountCollected = 0;
    private amountNeeded = 0;

    /**
     * Creates a new instance of the `DialogueGUISystem`.
     *
     * @param {EntityManager} entityManager - Manages all entities and their components in the ECS pattern.
     * @param {Phaser.Scene} scene - The current scene in which the GUI is rendered.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Initializes GUI elements like buttons, quest displays, and messages. Sets up required entities.
     */
    public create(): void {
        this.initializeButtons();
        this.initializeQuestDisplay();
        this.initializePickupMessage();
        this.initializeQuestHelper();
        this.initializeInfoText();
        this.registerEvents();
    }

    /**
     * Registers events which update the in game GUI by listening to various GUI events.
     *
     * Listens for the following GUIEvents:
     * - `SHOW_PICKUPMESSAGE`: To inform the player which collectible he has collected.
     * - `SET_QUESTDISPLAY`: To inform the player about his new task and show him which and how many collectibles
     *    he has to collect.
     * - `UPDATE_QUESTDISPLAY`: Updates the progress text of the quest display after collecting a collectible so that 
     *    the player knows how many are left to collect (e.g. 0/5 -> 1/5).
     * - `RESET_QUESTDISPLAY`: Resets the quest display to the initial state (empty) to inform the player
     *    that no quest is currently open. This event is used if the npc only requires one type
     *    of collectible in his quest.
     * -  `RESET_QUESTDISPLAY_2`: Resets the quest display to the initial state (empty) to inform the player
     *    that no quest is currently open. This event is used if the npc only requires multiple types 
     *    of collectibles in his quest.
     * - `SHOW_INFOTEXT_PAUSE`: To inform the player which key to press to pause the game.
     * - `HIDE_INFOTEXT_PAUSE`: To hide the info which key to press when he no longer needs the information.
     * - `PRESSED_PAUSE`: To open the pause menu and pause the game.
     * - `SHOW_INFOTEXT_INVENTORY`: To inform the player which key to press to open the inventory.
     * - `HIDE_INFOTEXT_INVENTORY`: To hide the info which key to press when he no longer needs the information.
     */
    private registerEvents(): void {
        this.scene.events.on(GUIEvents.SHOW_PICKUPMESSAGE, (collectibleName: string, imageKey: string) => {
            this.updateMessagePosition();
            this.updateMessageContent(collectibleName);
            this.updateMessageCollectibleImage(imageKey);
            this.setMessageVisibility(true);
            this.animateMessage();
        });

        this.scene.events.on(GUIEvents.SET_QUESTDISPLAY, (npcKey: string) => {
            this.currentQuest = this.getCurrentQuest(npcKey);
            this.currentCollectibleKey = this.currentQuest[this.currentCollectibleType].itemKey;
            this.setQuestImage(this.currentQuest);
            this.setQuestAmount(this.currentQuest);
        });

        this.scene.events.on(GUIEvents.UPDATE_QUESTDISPLAY_PROGRESS, (collectibleKey: string) => {
            if(this.currentCollectibleKey == collectibleKey) {
                this.updateQuestProgress();
            }
        });

        this.scene.events.on(GUIEvents.RESET_QUESTDISPLAY, () => {
            if(!(this.amountOfCollectibleTypesInQuest > 1)) {
                this.resetQuestDisplay();
            }
        });

        this.scene.events.on(GUIEvents.RESET_QUESTDISPLAY_2, () => {
            if(this.currentCollectibleType + 1 == this.amountOfCollectibleTypesInQuest) {
                this.resetQuestDisplay();
            }
        });

        this.scene.events.on(GUIEvents.SHOW_INFOTEXT_PAUSE, () => {
            this.updateInfoText("Drücke ESC für Pause", true, GUIConstants.INFOTEXT_PAUSE_POSITION.X, GUIConstants.INFOTEXT_PAUSE_POSITION.Y);
        });

        this.scene.events.on(GUIEvents.HIDE_INFOTEXT_PAUSE, () => {
            this.hideInfoText(false);
        });

        this.scene.events.on(GUIEvents.PRESSED_PAUSE, () => {
            this.scene.scene.pause();
            this.scene.scene.launch("PauseMenuLW");
        });

        this.scene.events.on(GUIEvents.SHOW_INFOTEXT_INVENTORY, () => {
            this.updateInfoText("Drücke I für Inventar", true, GUIConstants.INFOTEXT_INVENTORY_POSITION.X, GUIConstants.INFOTEXT_INVENTORY_POSITION.Y);
        });

        this.scene.events.on(GUIEvents.HIDE_INFOTEXT_INVENTORY, () => {
            this.hideInfoText(false);
        });
    }

    /**
     * Initializes button GUI entities, including the pause and inventory buttons.
     * Those are always visible to the player. 
     */
    private initializeButtons(): void {
        this.initializePauseButton();
        this.initializeInventoryButton();
    }

    /**
     * Creates and initializes the pauseButton entity which consists of a GUIImage and position component.
     * 
     * @throws {Error} If the pause button could not be created.
     */
    private initializePauseButton(): void {
        const pauseButtonID = this.entityManager.addEntity();

        const button = this.makeButton(GUIConstants.PAUSE_BUTTON_ORIGIN.X, GUIConstants.PAUSE_BUTTON_ORIGIN.Y, "pause_icon");
        button.setScale(0.30);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);

        this.entityManager.addComponent(pauseButtonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(pauseButtonID, ComponentID.POSITION, positionComponent);

        const tempEntity = this.entityManager.getEntity(pauseButtonID);
        if(!tempEntity) { throw new Error("Error when creating pauseButton Entity."); }

        this.pauseButton = tempEntity;

        if(!this.scene.input.keyboard) { throw new Error("Keyboard input not found or not properly initialized."); }
        this.scene.input.keyboard.on("keydown-ESC", () => {
            this.scene.events.emit(GUIEvents.PRESSED_PAUSE);
        });

        guiImageComponent.image.on("pointerover", () => {
            this.scene.events.emit(GUIEvents.SHOW_INFOTEXT_PAUSE);
        });

        guiImageComponent.image.on("pointerout", () => {
            this.scene.events.emit(GUIEvents.HIDE_INFOTEXT_PAUSE);
        });
    }

    /**
     * Creates and initializes the inventoryButton entity which consists of a GUIImage and position component.
     * 
     * @throws {Error} If the inventory button could not be created.
     */
    private initializeInventoryButton(): void {
        const pauseButtonID = this.entityManager.addEntity();

        const button = this.makeButton(GUIConstants.INVENTORY_BUTTON_ORIGIN.X, GUIConstants.INVENTORY_BUTTON_ORIGIN.Y, "inventory_icon");
        button.setScale(0.28);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);

        this.entityManager.addComponent(pauseButtonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(pauseButtonID, ComponentID.POSITION, positionComponent);

        const tempEntity = this.entityManager.getEntity(pauseButtonID);
        if(!tempEntity) { throw new Error("Error when creating inventoryButton Entity."); }

        this.inventoryButton = tempEntity;

        guiImageComponent.image.on("pointerover", () => {
            this.scene.events.emit(GUIEvents.SHOW_INFOTEXT_INVENTORY);
        });

        guiImageComponent.image.on("pointerout", () => {
            this.scene.events.emit(GUIEvents.HIDE_INFOTEXT_INVENTORY);
        });
    }

    /**
     * Creates and initializes the questDisplay entity which consists of a GUIContainer, position, GUIImage and
     * GUIText component.
     * 
     * @throws {Error} If the quest display could not be created.
     */
    private initializeQuestDisplay(): void {
        const questDisplayID = this.entityManager.addEntity();

        const display = this.makeQuestDisplay();

        const positionComponent = new PositionComponent(display.x, display.y);
        const backgroundImageComponent = new GUIImageComponent(display.getByName("questBackground") as Image);
        const collectibleIconComponent = new GUIImageComponent(display.getByName("collectibleIcon") as Image);
        const textComponent = new GUITextComponent(display.getByName("progressText") as Text);

        this.entityManager.addComponent(questDisplayID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(questDisplayID, ComponentID.GUI_IMAGE, backgroundImageComponent);
        this.entityManager.addComponent(questDisplayID, ComponentID.GUI_IMAGE, collectibleIconComponent);
        this.entityManager.addComponent(questDisplayID, ComponentID.GUI_TEXT, textComponent);

        const tempEntity = this.entityManager.getEntity(questDisplayID);
        if(!tempEntity) { throw new Error("Error when creating questDisplay Entity."); }

        this.questDisplay = tempEntity;
    }

    /**
     * Creates and initializes the pickupMessage entity which consists of a GUIContainer, position, GUIShape, GUIImage,
     * GUIText and visibility component.
     * 
     * @throws {Error} If the quest pickup message could not be created.
     */
    private initializePickupMessage(): void {
        const pickupMessageID = this.entityManager.addEntity();

        const message = this.makePickupMessage();

        const containerComponent = new GUIContainerComponent(message);
        const positionComponent = new PositionComponent(message.x, message.y);
        const backgroundWindowComponent = new GUIShapeComponent(message.getByName("messageBackground") as Graphics);
        const collectibleIconComponent = new GUIImageComponent(message.getByName("pickedUpItem") as Image);
        const textComponent = new GUITextComponent(message.getByName("messageContent") as Text);
        const visibilityComponent = new VisibilityComponent(false);

        this.entityManager.addComponent(pickupMessageID, ComponentID.GUI_CONTAINER, containerComponent);
        this.entityManager.addComponent(pickupMessageID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(pickupMessageID, ComponentID.GUI_SHAPE, backgroundWindowComponent);
        this.entityManager.addComponent(pickupMessageID, ComponentID.GUI_IMAGE, collectibleIconComponent);
        this.entityManager.addComponent(pickupMessageID, ComponentID.GUI_TEXT, textComponent);
        this.entityManager.addComponent(pickupMessageID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(pickupMessageID);
        if(!tempEntity) { throw new Error("Error when creating pickupMessage Entity."); }

        message.setVisible(visibilityComponent.isVisible);
        this.pickupMessage = tempEntity;
    }

    /**
     * Creates and initializes the infoText entity which consists of a GUIText, position and visibility component.
     * 
     * @throws {Error} If the quest info text could not be created.
     */
    private initializeInfoText(): void {
        const hoverTextID = this.entityManager.addEntity();

        const hoverText = this.makeInfoText();

        const textComponent = new GUITextComponent(hoverText);
        const positionComponent = new PositionComponent(hoverText.x, hoverText.y);
        const visibilityComponent = new VisibilityComponent(false);

        this.entityManager.addComponent(hoverTextID, ComponentID.GUI_TEXT, textComponent);
        this.entityManager.addComponent(hoverTextID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(hoverTextID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(hoverTextID);
        if(!tempEntity) { throw new Error("Error when creating infoText Entity."); }

        this.infoText = tempEntity;
    }

    private initializeQuestHelper(): void {
        this.questHelper = new QuestHelper(this.entityManager);
    }

    /**
     * Creates a Phaser image object which acts as a button by setting it interactive.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser image object created.
     */
    private makeButton(originX: number, originY: number, imageKey: string): Image {
        const button = this.scene.add.image(originX, originY, imageKey);
        button.setScrollFactor(0);
        button.setDepth(GUIConstants.GUI_DEPTH);
        button.setInteractive();
        return button;
    }

    /**
     * Creates a phaser container object to group several phaser objects that visually represent the quest display.
     * Represents the state of the quest display at the start of the game.
     * It informs the player that no quest is currently open as it is empty.
     * The phaser objects in the container are positioned relatively to the positon of the container object. 
     * The inserted collectible icon serves as a placeholder and is updated as soon as a collectible is collected.
     *
     * @returns {Phaser.GameObjects.Container} The Phaser container object created.
     */
    private makeQuestDisplay(): Container {
        const container = this.scene.add.container(
            GUIConstants.QUEST_DISPLAY_POSITION.X,
            GUIConstants.QUEST_DISPLAY_POSITION.Y
        );

        const questBackground = this.scene.add.image(0, 0, "quest_background");
        questBackground.setName("questBackground");
        questBackground.setOrigin(0.5);
        questBackground.setScale(0.12);

        const collectibleIcon = this.scene.add.image(-25, 0, "collectible_wool");
        collectibleIcon.setName("collectibleIcon");
        collectibleIcon.setOrigin(0.5);
        collectibleIcon.setScale(0.06);
        collectibleIcon.setAlpha(0);

        const progressText = this.scene.add.text(20, 0, " ", {
            fontFamily: "Gurmukhi",
            fontSize: "25px",
            color: "#ffffff",
        });
        progressText.setName("progressText");
        progressText.setOrigin(0.5);

        container.add([questBackground, collectibleIcon, progressText]);
        container.setScrollFactor(0);
        container.setDepth(GUIConstants.GUI_DEPTH);

        return container;
    }

    /**
     * Creates a phaser container object to group several phaser objects that visually represent the pickup message.
     * The phaser objects in the container are positioned relatively to the positon of the container object.   
     * The inserted collectible icon and message serves as a placeholder and is updated
     * as soon as a collectible is collected.
     *
     * @returns {Phaser.GameObjects.Container} The Phaser container object created.
     */
    private makePickupMessage(): Container {
        const container = this.scene.add.container(Constants.SPAWN_COORDINATES.X, Constants.SPAWN_COORDINATES.Y);

        const messageBackground = this.scene.add.graphics();

        const rectWidth = 500;
        const rectHeight = 80;
        const originX = -rectWidth / 2;
        const originY = -rectHeight / 2;

        messageBackground.fillStyle(0xF5F7D3, 0.8);
        messageBackground.lineStyle(5, 0xF5F7D3, 1);
        messageBackground.strokeRoundedRect(originX, originY, rectWidth, rectHeight, 15);
        messageBackground.fillRoundedRect(originX, originY, rectWidth, rectHeight, 15);

        const messageContent = this.scene.add.text(0, 0, "... eingesammelt", {
            fontFamily: "Gurmukhi",
            fontSize: "35px",
            color: "#0000000",
        });
        messageContent.setOrigin(0.5);
        messageContent.setName("messageContent");

        const pickedUpItem = this.scene.add.image(0, -138, "collectible_wool"); // Achtung: das Offset von -138px kann nicht für alle Collectibles verwendet werden, bei manchen ragt das Collectible-Icon sonst in den Text hinein
        pickedUpItem.setOrigin(0.5);
        pickedUpItem.setScale(0.32);
        pickedUpItem.setName("pickedUpItem");

        container.add([messageBackground, messageContent, pickedUpItem]);
        container.setDepth(GUIConstants.GUI_DEPTH);
        container.setScrollFactor(0);

        return container;
    }

    /**
     * Creates a Phaser text object.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser text object created.
     */
    private makeInfoText(): Text {
        const text = this.scene.add.text(
            Constants.SPAWN_COORDINATES.X,
            Constants.SPAWN_COORDINATES.Y,
            " ", {
                fontFamily: "Gurmukhi",
                fontSize: "20px",
                color: "#ffffff",
            });
        text.setAlpha(0);
        text.setDepth(GUIConstants.GUI_DEPTH);
        text.setScrollFactor(0);
        return text;
    }
    
    /**
     * Updates the text content, position and visibility of the info text as soon as the player hovers 
     * over the pause button or inventory button.
     * Moves its position from the original initialization position (spawn point outside the game view)
     * to the middle of the screen and makes it fully visible.
     */
    private updateInfoText(content: string, visible: boolean, positionX: number, positionY: number): void {
        const infoTextComponent = this.getTextComponentFromInfoTextEntity();

        infoTextComponent.text.setText(`${content}`);

        const infoTextVisibilityComponent = this.getVisibilityComponentFromInfoTextEntity();

        infoTextVisibilityComponent.isVisible = visible;
        infoTextComponent.text.setVisible(visible);
        infoTextComponent.text.setAlpha(1);

        const infoTextPositionComponent = this.getPositionComponentFromInfoTextEntity();

        infoTextPositionComponent.x = positionX;
        infoTextPositionComponent.y = positionY;
        infoTextComponent.text.setPosition(positionX, positionY);
    }

    /**
     * Makes the info text fully invisible as soon as the player no longer hovers over the pause button
     * or inventory button.
     */
    private hideInfoText(visible: boolean): void {
        const infoTextComponent = this.getTextComponentFromInfoTextEntity();
        const infoTextVisibilityComponent = this.getVisibilityComponentFromInfoTextEntity();

        infoTextVisibilityComponent.isVisible = visible;
        infoTextComponent.text.setVisible(visible);
        infoTextComponent.text.setAlpha(0);
    }

    /**
     * Updates the position of the pickup message as soon as a collectible has been collected by the player.
     * Moves its position from the original initialization position (spawn point outside the game view)
     * to the middle of the screen.
     */
    private updateMessagePosition(): void {
        const messagePosition = this.getPositionComponentFromPickupMessageEntity();
        messagePosition.x = GUIConstants.PICKUPMESSAGE_POSITION.X;
        messagePosition.y = GUIConstants.PICKUPMESSAGE_POSITION.Y;

        const containerComponent = this.getContainerComponentFromPickupMessageEntity();
        containerComponent.container.setPosition(messagePosition.x, messagePosition.y);
    }

    /**
     * Updates the content of the pickup message according to the collectible which has been collected by the player.
     */
    private updateMessageContent(collectibleName: string): void {
        const textComponent = this.getTextComponentFromPickupMessageEntity();
        textComponent.text.setText(`${collectibleName} eingesammelt`);
    }

    /**
     * Updates the image of the collectible in the pickup message according to the collectible
     * which has been collected by the player.
     */
    private updateMessageCollectibleImage(collectibleImageKey: string): void {
        const imageComponent = this.getImageComponentFromPickupMessageEntity();

        const collectibleIcon = imageComponent.image;
        collectibleIcon.setTexture(`${collectibleImageKey}`);
        // hier evtl. Skalierungen noch anpassen (über .setScale(xxx)),
        // da manche Collectibles zu groß sind und dann in den Text hinein ragen
    }

    /**
     * Displays the pickup message after the whole content has been updated correctly.
     */
    private setMessageVisibility(visible: boolean): void {
        const visibilityComponent = this.getVisibilityComponentFromPickupMessageEntity();
        const containerComponent = this.getContainerComponentFromPickupMessageEntity();

        visibilityComponent.isVisible = visible;
        containerComponent.container.setVisible(visible);
    }

    /**
     * Sets the required amount of collectibles in the quest display as progress text
     * after the first interaction with an NPC.
     */
    private setQuestAmount(currentQuest: CollectibleData[]): void {
        if(!(this.amountOfCollectibleTypesInQuest === currentQuest.length)) {
            this.amountOfCollectibleTypesInQuest = currentQuest.length;
        }
        this.amountNeeded = currentQuest[this.currentCollectibleType].amount;

        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        progressText.setText(`0/${this.amountNeeded}`);
        progressText.setAlpha(1);
    }

    /**
     * Replaces the invisible placeholder image with the visible image of the currently required collectible of the
     * current quest after the first interaction with an NPC.
     */
    private setQuestImage(currentQuest: CollectibleData[]): void {
        const collectibleIconComponent = this.getImageComponentFromQuestDisplayEntity();

        const collectibleIcon = collectibleIconComponent.image;
        const collectibleImageKey = currentQuest[this.currentCollectibleType].itemKey;
        collectibleIcon.setTexture(`${collectibleImageKey}`);
        collectibleIcon.setAlpha(1);
    }

    /**
     * Updates the number of collected collectibles in the progress text of the quest display
     * after collecting a collectible.
     */
    private updateQuestProgress(): void {
        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        this.amountCollected++;
        progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);

        if(this.amountCollected >= this.amountNeeded) {
            if(this.currentCollectibleType + 1 < this.amountOfCollectibleTypesInQuest) {
                this.currentCollectibleType++;
                this.amountNeeded = this.currentQuest[this.currentCollectibleType].amount;
                this.currentCollectibleKey = this.currentQuest[this.currentCollectibleType].itemKey;
                this.amountCollected = 0;
            } else {
                return;
            }
        }
    }

    /**
     * Resets the state of the quest display to an empty one after the player has returned to the npc
     * after collecting the required amount of collectibles in the current quest.
    */
    private resetQuestDisplay(): void {
        const progressText = this.getTextComponentFromQuestDisplayEntity();
        progressText.text.setAlpha(0);
        this.amountNeeded = 0;
        this.amountCollected = 0;
        this.amountOfCollectibleTypesInQuest = 0;
        this.currentCollectibleType = 0;

        const collectibleIcon = this.getImageComponentFromQuestDisplayEntity();
        collectibleIcon.image.setAlpha(0);
    }

    /**
     * Makes the pickup message visible and animates its opacity.
     * Creates a fade-in and fade-out animation for the pickup message.
     * Once the fade-in is complete, the message remains visible for 2 seconds,
     * after which it fades out and is hidden again.
    */
    private animateMessage(): void {
        const containerComponent = this.getContainerComponentFromPickupMessageEntity();
        const container = containerComponent.container;

        container.setAlpha(0);

        this.scene.tweens.add({
            targets: container,
            alpha: 1,
            duration: 500,
            ease: "Power1",
            onComplete: () => {
                this.scene.time.delayedCall(2000, () => {
                    this.scene.tweens.add({
                        targets: container,
                        alpha: 0,
                        duration: 500,
                        ease: "Power1",
                        onComplete: () => {
                            this.setMessageVisibility(false);
                        }
                    });
                });
            }
        });
    }

    /**
     * Retrieves the NPC's current quest (incl. the collection item and the amount in question) using the quest helper.
     * The quest helper can retrieve the data by using the NPC's key of the current interaction when issuing the event.
     *
     * @returns {CollectibleData[]} The quest data associated with the npc.
     * @throws {Error} If no quest data can be found for the npc.
     */
    private getCurrentQuest(npcKey: string): CollectibleData[] {
        const quest = this.questHelper.getQuestData(npcKey);
        if(!quest) {
            throw new Error(`No quest data found for NPC with key: ${npcKey}`);
        }
        return quest.collectiblesRequired;
    }

    /**
     * Retrieves the `GUIImageComponent` from the quest display entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the quest display entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getImageComponentFromQuestDisplayEntity(): GUIImageComponent {
        const imageComponent = this.questDisplay.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!imageComponent) {
            throw new Error("ImageComponent from questDisplay cannot be found.");
        }
        return imageComponent;
    }

    /**
     * Retrieves the `GUITextComponent` from the quest display entity.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the quest display entity.
     * @throws {Error} If the `GUITextComponent` cannot be found.
     */
    private getTextComponentFromQuestDisplayEntity(): GUITextComponent {
        const textComponent = this.questDisplay.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!textComponent) { throw new Error("GUIContainerComponent from questDisplay cannot be found."); }
        return textComponent;
    }

    /**
     * Retrieves the `VisibilityComponent` from the pickup message entity.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the pickup message entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
    private getVisibilityComponentFromPickupMessageEntity(): VisibilityComponent {
        const visibilityComponent = this.pickupMessage.components.get(
            ComponentID.VISIBILITY
        ) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("VisibilityComponent from pickupMessage cannot be found."); }
        return visibilityComponent;
    }

    /**
     * Retrieves the `PositionComponent` from the pickup message entity.
     *
     * @returns {PositionComponent} The `PositionComponent` associated with the pickup message entity.
     * @throws {Error} If the `PositionComponent` cannot be found.
     */
    private getPositionComponentFromPickupMessageEntity(): PositionComponent {
        const positionComponent = this.pickupMessage.components.get(
            ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent from pickupMessage cannot be found."); }
        return positionComponent;
    }

    /**
     * Retrieves the `GUITextComponent` from the pickup message entity.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the pickup message entity.
     * @throws {Error} If the `GUITextComponent` cannot be found.
     */
    private getTextComponentFromPickupMessageEntity(): GUITextComponent {
        const textComponent = this.pickupMessage.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!textComponent) { throw new Error("TextComponent from PickupMessage not found."); }
        return textComponent;
    }

    /**
     * Retrieves the `GUIImageComponent` from the pickup message entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the pickup message entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getImageComponentFromPickupMessageEntity(): GUIImageComponent {
        const imageComponent = this.pickupMessage.components.get(
            ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!imageComponent) { throw new Error("ImageComponent from PickupMessage not found.");}
        return imageComponent;
    }

    /**
     * Retrieves the `GUIContainerComponent` from the pickup message entity.
     *
     * @returns {GUIContainerComponent} The `GUIContainerComponent` associated with the pickup message entity.
     * @throws {Error} If the `GUIContainerComponent` cannot be found.
     */
    private getContainerComponentFromPickupMessageEntity(): GUIContainerComponent {
        const containerComponent = this.pickupMessage.components.get(
            ComponentID.GUI_CONTAINER
        ) as GUIContainerComponent | undefined;
        if(!containerComponent) { throw new Error("GUIContainerComponent from pickupMessage cannot be found."); }
        return containerComponent;
    }

    /**
     * Retrieves the `GUITextComponent` from the info text entity.
     *
     * @returns {GUITextComponent} The `GUITextComponent` associated with the info text entity.
     * @throws {Error} If the `GUITextComponent` cannot be found.
     */
    private getTextComponentFromInfoTextEntity(): GUITextComponent {
        const textComponent = this.infoText.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!textComponent) { throw new Error("TextComponent from infoText cannot be found."); }
        return textComponent;
    }

    /**
     * Retrieves the `VisibilityComponent` from the info text entity.
     *
     * @returns {VisibilityComponent} The `GUITextComponent` associated with the info text entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
    private getVisibilityComponentFromInfoTextEntity(): VisibilityComponent {
        const visibilityComponent = this.infoText.components.get(
            ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!visibilityComponent) { throw new Error("VisibilityComponent from infoText cannot be found"); }
        return visibilityComponent;
    }

    /**
     * Retrieves the `PositionComponent` from the info text entity.
     *
     * @returns {PositionComponent} The `PositionComponent` associated with the info text entity.
     * @throws {Error} If the `PositionComponent` cannot be found.
     */
    private getPositionComponentFromInfoTextEntity(): PositionComponent {
        const positionComponent = this.infoText.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent from infoText cannot be found"); }
        return positionComponent;
    }
}
