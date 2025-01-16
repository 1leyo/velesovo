import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActionKeyComponent } from "../Components/ActionKeyComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";

/**
 * A system that creates a button with its functionality.
 * Used for InGameGUISystemLW, BattleScene and LevelMenuScene.
 */
export class ButtonSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private isInventoryOpen: boolean;

    /**
     * Creates an instance of the `ButtonSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The scene where the button is displayed.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        const buttonEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.ID,
            ComponentID.GUI_IMAGE,
            ComponentID.POSITION,
            ComponentID.ACTION_KEY,
            ComponentID.GUI_TEXT,
            ComponentID.VISIBILITY
        ]);

        this.registerEvents(); // Bug Fix: register Events außerhalb von for schleife
        for(const entity of buttonEntities) {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent;
            const guiImageComponent = entity.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent;
            const actionKeyComponent = entity.components.get(ComponentID.ACTION_KEY) as ActionKeyComponent;
            const guiTextComponent = entity.components.get(ComponentID.GUI_TEXT) as GUITextComponent;
            const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent;

            this.emitEvents(idComponent, guiImageComponent, guiTextComponent, actionKeyComponent, visibilityComponent);

            this.registerEvents();
        }
    }

    /**
     * Emits events when pressed an input key or hovered over a button.
     * Send also information to either identify the button by its name of show the right info text
     *
     * @param {IDComponent} idComponent - The id name of the buttonEntity.
     * @param {GUIImageComponent} guiImageComponent - The image over which the user hovers for info text.
     * @param {GUITextComponent} guiTextComponent - The info text for the buttonEntity.
     * @param {ActionKeyComponent} actionKeyComponent - The input key to emit the event for this button.
     * @param {VisibilityComponent} visibilityComponent - If the button is visible or not.
     */
    private emitEvents(
        idComponent: IDComponent,
        guiImageComponent: GUIImageComponent,
        guiTextComponent: GUITextComponent,
        actionKeyComponent: ActionKeyComponent,
        visibilityComponent: VisibilityComponent
    ): void {

        this.scene.input.keyboard.on(`keydown-${actionKeyComponent.key}`, () => {
            let id;
            //if (inventory.isVisible) {id = "button_back"} else {id = idComponent.id}

            if(this.isInventoryOpen) {id = "button_back";} else {id = idComponent.id;}

            id = idComponent.id;

            this.scene.events.emit( GUIEvents.PRESSED, id, visibilityComponent);
        });

        guiImageComponent.image.on("pointerover", () => {
            this.scene.events.emit(GUIEvents.SHOW_INFOTEXT, guiTextComponent.text);
        });

        guiImageComponent.image.on("pointerout", () => {
            this.scene.events.emit(GUIEvents.HIDE_INFOTEXT, guiTextComponent.text);
        });
    }

    /**
     * Registers events which update the in game GUI or switch to another scene by listening to various GUI events.
     */
    private registerEvents(): void {
        this.scene.events.on(GUIEvents.SHOW_INFOTEXT, (text: Phaser.GameObjects.Text) => {
            text.setAlpha(1);
        });

        this.scene.events.on(GUIEvents.HIDE_INFOTEXT, (text: Phaser.GameObjects.Text) => {
            text.setAlpha(0);
        });

        this.scene.events.on(GUIEvents.PRESSED, (name: string) => {
            switch (name) {
                case "button_home":
                    this.scene.scene.start("MainMenuScene");
                    break;
                case "button_pause":
                    this.scene.scene.pause();
                    this.scene.scene.launch("PauseMenuLW");
                    break;
                case "button_inventory":
                    this.isInventoryOpen = true;
                    this.setVisibilityBackButton(true);
                    this.scene.events.emit(GUIEvents.OPEN_INVENTORY);
                    break;
                case "button_back":
                    this.isInventoryOpen = false;
                    this.setVisibilityBackButton(false);
                    this.scene.events.emit(GUIEvents.CLOSE_INVENTORY);
                    this.scene.scene.pause();
                    //Inventory visibility auf true setzen
                    this.setVisibilityBackButton(true);
                    break;
                case "button_back":
                    this.setVisibilityBackButton(false);
                    this.scene.scene.resume("LightWorldScene");
                    this.scene.scene.stop();
                    break;
            }
        });
    }

    private setVisibilityBackButton(isVisible: boolean): void {
        const buttonEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.ID,
            ComponentID.GUI_IMAGE,
            ComponentID.VISIBILITY
        ]);

        for(const entity of buttonEntities) {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent;
            const guiImageComponent = entity.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent;
            const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent;

            if(idComponent.id === "button_back") {
                visibilityComponent.isVisible = isVisible;
                guiImageComponent.image.setVisible(isVisible);
            }
        }
    }
}