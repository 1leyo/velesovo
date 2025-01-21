import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { GUIShapeComponent } from "../Components/GUIShapeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { QuestHelper } from "../Helper/QuestHelper.ts";
import { CollectibleData } from "../Data/CollectibleData.ts";
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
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

    private playerEntity: Entity;
    private inventoryHelper: InventoryHelper;

    private questDisplay: Entity;
    private pickupMessage: Entity;
    private keysInfo: Entity;
    private questHelper: QuestHelper;
    private currentQuest: CollectibleData[];
    private npcDeliveredCollectibles: string[] = [];
    private currentCollectibleKey: string;
    private amountOfCollectibleTypesInQuest = 0;
    private currentCollectibleType = 0;

    /**
     * Creates a new instance of the `InGameGUISystem`.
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
        this.initializeQuestDisplay();
        this.initializePickupMessage();
        this.initializeKeysInfo();
        this.initializeQuestHelper();
        this.initializePlayerEntityReference();
        this.initializeInventoryHelper();
        this.registerEvents();
    }

    /**
     * Registers events which update the in game GUI by listening to various GUI events.
     *
     * Listens for the following GUIEvents:
     * - `HIDE_KEYS_INFO`: To hide the initially shown instruction of the keys.
     * - `SHOW_PICKUPMESSAGE`: To inform the player which collectible he has collected.
     * - `SET_QUESTDISPLAY`: To inform the player about his new task and show him which and how many collectibles
     *    he has to collect.
     * - `UPDATE_QUESTDISPLAY`: Updates the progress text of the quest display after collecting a collectible so that 
     *    the player knows how many are left to collect (e.g. 0/5 -> 1/5).
     * - `RESET_QUESTDISPLAY`: Resets the quest display to the initial state (empty) to inform the player
     *    that no quest is currently open.
     */
    private registerEvents(): void {
        this.scene.events.once(GUIEvents.HIDE_KEYS_INFO, () => {
            this.setKeysInfoInvisible(false);
        });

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
            // Bug: QuestAmount und Image wird wieder auf 0 oder anderes Collectible zurückgesetzt, wenn man alles 
            // bei NPC abgibt. Keine Lösung gefunden, das zu beheben, trotz eingebauter Bedingung
            if(this.isQuestCompleted()) {
                return;
            } else {
                this.setQuestImage(this.currentQuest);
                this.setQuestAmount(this.currentQuest);
            }
        });

        this.scene.events.on(GUIEvents.UPDATE_QUESTDISPLAY, (collectibleKey: string) => {
            const partOfQuest = this.isCollectiblePartOfQuest(collectibleKey);
            if(partOfQuest) {
                if(this.currentCollectibleKey == collectibleKey) {
                    this.updateQuestProgress(collectibleKey);
                } else {
                    if(this.isQuestCompleted()) {
                        return;
                    } else {
                        this.changeTypeInQuest(collectibleKey);
                        this.setQuestImage(this.currentQuest);
                        this.updateQuestProgress(collectibleKey);
                    }
                }
            }
        });

        this.scene.events.on(GUIEvents.RESET_QUESTDISPLAY, () => {
            if(this.isQuestCompleted()) {
                this.resetQuestDisplay();
            }
        });

        this.scene.events.on(GUIEvents.UPDATE_STATE_OF_QUESTS, (collectibleKey: string) => {
            this.npcDeliveredCollectibles.push(collectibleKey);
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
     * Creates and initializes the keysInfo entity which consists of a GUIImage, Position and Visibility component.
     * 
     * @throws {Error} If the keysInfo entity could not be created.
     */
    private initializeKeysInfo(): void {
        const buttonInfoID = this.entityManager.addEntity();

        const descriptionImage = this.makeKeysInfo();

        const imageComponent = new GUIImageComponent(descriptionImage);
        const positionComponent = new PositionComponent(descriptionImage.x, descriptionImage.y);
        const visibilityComponent = new VisibilityComponent(true);

        this.entityManager.addComponent(buttonInfoID, ComponentID.GUI_IMAGE, imageComponent);
        this.entityManager.addComponent(buttonInfoID, ComponentID.POSITION, positionComponent);
        this.entityManager.addComponent(buttonInfoID, ComponentID.VISIBILITY, visibilityComponent);

        const tempEntity = this.entityManager.getEntity(buttonInfoID);
        if(!tempEntity) { throw new Error("Error when creating keysInfo Entity."); }

        descriptionImage.setVisible(visibilityComponent.isVisible);
        this.keysInfo = tempEntity;
    }

    private initializeQuestHelper(): void {
        this.questHelper = new QuestHelper(this.entityManager);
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

        const rectWidth = 745;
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

        const pickedUpItem = this.scene.add.image(0, -60, "collectible_wool");
        pickedUpItem.setOrigin(0.5, 1);
        pickedUpItem.setScale(0.32);
        pickedUpItem.setName("pickedUpItem");

        container.add([messageBackground, messageContent, pickedUpItem]);
        container.setDepth(GUIConstants.GUI_DEPTH);
        container.setScrollFactor(0);

        return container;
    }

    /**
     * Creates a phaser image object that visually represents the description of the keys.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser image object created.
     */
    private makeKeysInfo(): Image {
        const descriptionImage = this.scene.add.image(450, 786, "keys_info");
        descriptionImage.setScrollFactor(0);
        descriptionImage.setDepth(GUIConstants.GUI_DEPTH - 5);
        descriptionImage.setScale(0.5);

        return descriptionImage;
    }

    /**
     * Makes the description of the keys invisible as soon as the first collectible has been
     * collected and thus the description is no longer needed.
     * @param {boolean} visibility - The new visible state of the image.
     */
    private setKeysInfoInvisible(visibility: boolean): void {
        const imageComponent = this.getImageComponentFromKeysInfoEntity();
        const visibilityComponent = this.getVisibilityComponentFromKeysInfoEntity();
        imageComponent.image.setAlpha(0);
        visibilityComponent.isVisible = visibility;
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
        const amountNeeded = currentQuest[this.currentCollectibleType].amount;
        const amountCollected = this.inventoryHelper.getCollectibleCountByKey(this.currentCollectibleKey);

        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        progressText.setText(`${amountCollected}/${amountNeeded}`);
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
    private updateQuestProgress(collectibleKey: string): void {
        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        const amountCollected = this.inventoryHelper.getCollectibleCountByKey(collectibleKey);
        const amountNeeded = this.currentQuest[this.currentCollectibleType].amount;
        progressText.setText(`${amountCollected}/${amountNeeded}`);

        if(amountCollected >= amountNeeded) {
            if(!this.isQuestCompleted()) {
                this.currentCollectibleType = this.findNextOpenCollectibleTypeInQuest();
                this.currentCollectibleKey = this.currentQuest[this.currentCollectibleType].itemKey;
                const newAmountCollected = this.inventoryHelper.getCollectibleCountByKey(this.currentCollectibleKey);
                const newAmountNeeded = this.currentQuest[this.currentCollectibleType].amount;
                progressText.setText(`${newAmountCollected}/${newAmountNeeded}`);
                this.setQuestImage(this.currentQuest);
            }
            else {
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
                this.scene.time.delayedCall(1400, () => {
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
    * Checks if the given collectible is part of the current quest.
    *
    * @param {string} collectibleKey - The key of the collectible to check.
    * @returns {boolean} - Returns `true` if the collectible is part of the quest, 
    * otherwise `false` (e.g. if no quest is open).
    */
    private isCollectiblePartOfQuest(collectibleKey: string): boolean {
        if(!this.currentQuest) {
            return false;
        }
        return this.currentQuest.some(questItem => questItem.itemKey === collectibleKey);
    }


    /**
    * Updates the current collectible type and key in the quest based on the given collectible key.
    *
    * @param {string} collectibleKey - The key of the collectible used to change the quest type.
    */
    private changeTypeInQuest(collectibleKey: string): void {
        const index = this.currentQuest.findIndex(questItem => questItem.itemKey === collectibleKey);
    
        if(index !== -1) {
            this.currentCollectibleType = index;
        }
        this.currentCollectibleKey = this.currentQuest[this.currentCollectibleType].itemKey;
    }

    /**
    * Checks if the current quest is completed by verifying that all required collectibles
    * have either been collected or already taken by the npc.
    *
    * @returns {boolean} - Returns `true` if the quest is completed, otherwise `false`.
    */
    private isQuestCompleted(): boolean {
        if(!this.currentQuest) {
            return false;
        }

        const allItemsCollected = this.currentQuest.every(questItem => 
            this.inventoryHelper.getCollectibleCountByKey(questItem.itemKey) >= questItem.amount
        );
    
        const allItemsDelivered = this.currentQuest.every(questItem => 
            this.npcDeliveredCollectibles.includes(questItem.itemKey)
        );
    
        return allItemsCollected || allItemsDelivered;
    }

    /**
    * Finds the next collectible type in the current quest that still requires items to be collected.
    *
    * @throws {Error} - Throws an error if no open collectible type is found in the current quest.
    * @returns {number} - The index of the next open collectible type in the quest.
    */
    private findNextOpenCollectibleTypeInQuest(): number {
        for(let i = 0; i < this.currentQuest.length; i++) {
            const collectedAmount = this.inventoryHelper.getCollectibleCountByKey(this.currentQuest[i].itemKey);
    
            if(collectedAmount < this.currentQuest[i].amount) {
                return i;
            }
        }
        throw new Error("No open collectible type found in the current quest.");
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
        if(!imageComponent) { throw new Error("ImageComponent from pickupMessage not found.");}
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
     * Retrieves the `GUIImageComponent` from the keys info entity.
     *
     * @returns {GUIImageComponent} The `GUIImageComponent` associated with the keys info entity.
     * @throws {Error} If the `GUIImageComponent` cannot be found.
     */
    private getImageComponentFromKeysInfoEntity(): GUIImageComponent {
        const imageComponent = this.keysInfo.components.get(
            ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if(!imageComponent) { throw new Error("ImageComponent from keysInfo not found.");}
        return imageComponent;
    }

    /**
     * Retrieves the `VisibilityComponent` from the keys info entity.
     *
     * @returns {VisibilityComponent} The `VisibilityComponent` associated with the keys info entity.
     * @throws {Error} If the `VisibilityComponent` cannot be found.
     */
        private getVisibilityComponentFromKeysInfoEntity(): VisibilityComponent {
            const visibilityComponent = this.keysInfo.components.get(
                ComponentID.VISIBILITY
            ) as VisibilityComponent | undefined;
            if(!visibilityComponent) { throw new Error("VisibilityComponent from keysInfo cannot be found."); }
            return visibilityComponent;
        }
}