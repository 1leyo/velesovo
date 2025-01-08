import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIContainerComponent } from "../Components/GUIContainerComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { GUIShapeComponent } from "../Components/GUIShapeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts"
import { Constants } from "../Constants/Constants.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { QuestHelper } from "../Helper/QuestHelper.ts";
import { CollectibleData } from "../Data/CollectibleData.ts";
import Image = Phaser.GameObjects.Image;
import Container = Phaser.GameObjects.Container;
import Text = Phaser.GameObjects.Text;
import Graphics = Phaser.GameObjects.Graphics;

export class InGameGUISystemLW {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;
    private pauseButton: Entity;
    private inventoryButton: Entity;
    private questDisplay: Entity;
    private pickupMessage: Entity;
    private questHelper: QuestHelper;
    private currentQuest: CollectibleData[];
    private amountOfCollectibleTypesInQuest = 0;
    private currentCollectibleType = 0;
    private amountCollected = 0;
    private amountNeeded = 0;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.initializeButtons();
        this.initializeQuestDisplay();
        this.initializePickupMessage();
        this.initializeQuestHelper();
        this.registerEvents();
    }

    private registerEvents(): void {
        this.scene.events.on(GUIEvents.SHOW_PICKUPMESSAGE, (collectibleName: string, imageKey: string) => {
            this.updateMessagePosition();
            this.updateMessageContent(collectibleName);
            this.updateMessageCollectibleImage(imageKey);
            this.setMessageVisibility(true);
            this.animateMessage();
        });

        this.scene.events.on(GUIEvents.SET_QUESTDISPLAY, (npcKey: string) => {
            this.currentQuest = this.getCurrentQuest(npcKey); // das passt
            this.setQuestImage(this.currentQuest);
            this.setQuestAmount(this.currentQuest); // das passt
        });

        this.scene.events.on(GUIEvents.UPDATE_QUESTDISPLAY_PROGRESS, () => {
            // this.updateQuestProgress();
            this.updateQuestProgress2();
        });

        // neu:
        this.scene.events.on(GUIEvents.RESET_QUESTDISPLAY, () => {
            if (this.amountOfCollectibleTypesInQuest > 1) {
                this.getNextQuestOfNPC(this.currentQuest);
                if (this.currentCollectibleType+1 == this.amountOfCollectibleTypesInQuest) {
                    this.resetQuestDisplay();
                }
            }
            else {
                this.resetQuestDisplay();
            }
        });
    }

    private initializeButtons(): void {
        this.initializePauseButton();
        this.initializeInventoryButton();
    }

    private initializePauseButton(): void {
        const pauseButtonID = this.entityManager.addEntity();

        const button = this.makeButton(GUIConstants.PAUSE_BUTTON_ORIGIN.X, GUIConstants.PAUSE_BUTTON_ORIGIN.Y, "pause_icon");
        button.setScale(0.30);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);

        this.entityManager.addComponent(pauseButtonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(pauseButtonID, ComponentID.POSITION, positionComponent);

        const tempEntity = this.entityManager.getEntity(pauseButtonID);
        if (!tempEntity) { throw new Error("Error when creating PauseButtonEntity."); }

        this.pauseButton = tempEntity;

        button.on("pointerdown", () => {
            this.scene.events.emit(GUIEvents.PRESSED_PAUSE);
        });
    }

    private initializeInventoryButton(): void {
        const pauseButtonID = this.entityManager.addEntity();

        const button = this.makeButton(GUIConstants.INVENTORY_BUTTON_ORIGIN.X, GUIConstants.INVENTORY_BUTTON_ORIGIN.Y, "inventory_icon");
        button.setScale(0.28);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);

        this.entityManager.addComponent(pauseButtonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(pauseButtonID, ComponentID.POSITION, positionComponent);

        const tempEntity = this.entityManager.getEntity(pauseButtonID);
        if (!tempEntity) { throw new Error("Error when creating PauseButtonEntity."); }

        this.inventoryButton = tempEntity;
    }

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
        if (!tempEntity) {
            throw new Error("Error when creating QuestDisplayEntity.");
        }

        this.questDisplay = tempEntity;
    }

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
        if (!tempEntity) {
            throw new Error("Error when creating pickupMessageEntity.");
        }

        message.setVisible(visibilityComponent.isVisible);
        this.pickupMessage = tempEntity;
    }

    private initializeQuestHelper(): void {
        this.questHelper = new QuestHelper(this.entityManager);
    }

    private makeButton(originX: number, originY: number, imageKey: string): Image {
        const button = this.scene.add.image(originX, originY, imageKey);
        button.setScrollFactor(0);
        button.setDepth(GUIConstants.GUI_DEPTH);
        button.setInteractive();
        // button.set.Scale in die einzelnen initialize-Methoden der Buttons ausgelagert, da beide unterschiedlich skaliert werden (bei gleichem scale-Factor ist Inventar-Button größer als Pause-Button)
        return button;
    }

    private makeQuestDisplay(): Container {
        const container = this.scene.add.container(GUIConstants.QUEST_DISPLAY_POSITION.X, GUIConstants.QUEST_DISPLAY_POSITION.Y);

        const questBackground = this.scene.add.image(0, 0, "quest_background")
        questBackground.setName("questBackground");
        questBackground.setOrigin(0.5);
        questBackground.setScale(0.12);

        const collectibleIcon = this.scene.add.image(-25, 0, "collectible_wool");
        collectibleIcon.setName("collectibleIcon");
        collectibleIcon.setOrigin(0.5);
        collectibleIcon.setScale(0.06);
        collectibleIcon.setAlpha(0); // wird in updateQuestImage dann wieder auf 1 gesetzt (dient nur als Platzhalter, in dem das Bild des Collectibles später aktualisiert wird) - gibts ne schönere Variante?

        // leerer String, da zu Beginn eines Spiels noch keine Quest offen ist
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
            color: "#000000",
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

    private updateMessagePosition(): void {
        const messagePositionComponent = this.pickupMessage.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if (!messagePositionComponent) { throw new Error("TextPositionComponent cannot be found."); }

        messagePositionComponent.x = GUIConstants.PICKUPMESSAGE_POSITION.X;
        messagePositionComponent.y = GUIConstants.PICKUPMESSAGE_POSITION.Y;

        const containerComponent = this.getContainerComponentFromPickupMessageEntity();
        containerComponent.container.setPosition(messagePositionComponent.x, messagePositionComponent.y);
    }

    private updateMessageContent(collectibleName: string): void {
        const textComponent = this.pickupMessage.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if (!textComponent) {
            throw new Error("TextComponent for PickupMessage not found.");
        }

        textComponent.text.setText(`${collectibleName} eingesammelt`);
    }

    private updateMessageCollectibleImage(collectibleImageKey: string): void {
        const collectibleIconComponent = this.pickupMessage.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if (!collectibleIconComponent) {
            throw new Error("CollectibleIconComponent for PickupMessage not found.");
        }

        const collectibleIcon = collectibleIconComponent.image;
        collectibleIcon.setTexture(`${collectibleImageKey}`);
        // hier evtl. Skalierungen noch anpassen (über .setScale(xxx)), da manche Collectibles zu groß sind und dann in den Text hinein ragen
    }

    private setMessageVisibility(visible: boolean): void {
        const visibilityComponent = this.getVisibilityComponentFromPickupMessageEntity();
        const containerComponent = this.getContainerComponentFromPickupMessageEntity();

        visibilityComponent.isVisible = visible;
        containerComponent.container.setVisible(visible);
    }

    // die Methode funktioniert - passt
    private setQuestAmount(currentQuest: CollectibleData[]): void {
        if (!(this.amountOfCollectibleTypesInQuest === currentQuest.length)) {
            this.amountOfCollectibleTypesInQuest = currentQuest.length;
        }
        this.amountNeeded = currentQuest[this.currentCollectibleType].amount;

        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        progressText.setText(`0/${this.amountNeeded}`);
        progressText.setAlpha(1);
    }

    // neu: 
    private updateQuestProgress(): void {
        const newAmount = this.amountCollected + 1;
        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        if (newAmount > this.amountNeeded) {
            if (this.amountOfCollectibleTypesInQuest > this.currentCollectibleType + 1) {
                this.currentCollectibleType++;
                this.setQuestAmount(this.currentQuest); // Menge für den neuen Typ setzen - hat glaub ich funktioniert
            } else {
                // Falls keine weiteren Collectibles als Aufgabe vom NPC mehr übrig sind, Fortschritt beibehalten (sodass es tzd noch angezeigt wird)
                progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);
                return;
            }
        } else {
            this.amountCollected++;
        }
        progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);
    }

    // neu2:
    private updateQuestProgress2(): void {
        const newAmount = this.amountCollected + 1;
        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;

        if (newAmount > this.amountNeeded) {
            progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);
            return;
        } else if (this.amountOfCollectibleTypesInQuest > this.currentCollectibleType + 1) {
            this.currentCollectibleType++;
            this.amountNeeded = this.currentQuest[this.currentCollectibleType].amount; // neu
            return; // neu
        } else {
            this.amountCollected++;
        }
        progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);
    }

    private setQuestImage(currentQuest: CollectibleData[]): void {
        const collectibleIconComponent = this.getImageComponentFromQuestDisplayEntity();

        const collectibleIcon = collectibleIconComponent.image;
        const collectibleImageKey = currentQuest[this.currentCollectibleType].itemKey;
        collectibleIcon.setTexture(`${collectibleImageKey}`);
        collectibleIcon.setAlpha(1);
    }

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

    private getNextQuestOfNPC(currentQuest: CollectibleData[]): void {
        this.amountCollected = 0;
        this.amountNeeded = currentQuest[this.currentCollectibleType].amount;
        console.log(`${this.currentCollectibleType}`); // neu zum testen

        const textComponent = this.getTextComponentFromQuestDisplayEntity();
        const progressText = textComponent.text;
        progressText.setText(`${this.amountCollected}/${this.amountNeeded}`);

        this.setQuestImage(currentQuest);
    }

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

    private getImageComponentFromQuestDisplayEntity(): GUIImageComponent {
        const imageComponent = this.questDisplay.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent | undefined;
        if (!imageComponent) {
            throw new Error("ImageComponent cannot be found.");
        }
        return imageComponent;
    }

    private getVisibilityComponentFromPickupMessageEntity(): VisibilityComponent {
        const visibilityComponent = this.pickupMessage.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if (!visibilityComponent) { throw new Error("VisibilityComponent cannot be found."); }
        return visibilityComponent;
    }

    private getContainerComponentFromPickupMessageEntity(): GUIContainerComponent {
        const containerComponent = this.pickupMessage.components.get(ComponentID.GUI_CONTAINER) as GUIContainerComponent | undefined;
        if (!containerComponent) { throw new Error("GUIContainerComponent cannot be found."); }
        return containerComponent;
    }

    private getCurrentQuest(npcKey: string): CollectibleData[] {
        const quest = this.questHelper.getQuestData(npcKey);
        if (!quest) {
            throw new Error(`No quest data found for NPC with key: ${npcKey}`);
        }
        return quest.collectiblesRequired;
    }

    private getTextComponentFromQuestDisplayEntity(): GUITextComponent {
        const textComponent = this.questDisplay.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if (!textComponent) { throw new Error("GUIContainerComponent cannot be found."); }
        return textComponent;
    }
}
