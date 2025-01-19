import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActionKeyComponent } from "../Components/ActionKeyComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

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

        this.registerEvents();
        for(const entity of buttonEntities) {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent;
            const guiImageComponent = entity.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent;
            const actionKeyComponent = entity.components.get(ComponentID.ACTION_KEY) as ActionKeyComponent;
            const guiTextComponent = entity.components.get(ComponentID.GUI_TEXT) as GUITextComponent;
            const visibilityComponent = entity.components.get(ComponentID.VISIBILITY) as VisibilityComponent;

            if(!idComponent) { throw new Error("IDComponent not found."); }
            if(!guiImageComponent) { throw new Error("GUIImageComponent not found."); }
            if(!actionKeyComponent) { throw new Error("ActionKeyComponent not found."); }
            if(!guiTextComponent) { throw new Error("GUITextComponent not found."); }
            if(!visibilityComponent) { throw new Error("VisibilityComponent not found."); }

            this.emitEvents(idComponent, guiImageComponent, guiTextComponent, actionKeyComponent, visibilityComponent);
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

        if(!this.scene.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }

        this.scene.input.keyboard.on(`keydown-${actionKeyComponent.key}`, () => {
            let id;
            if(this.isInventoryOpen) {id = "button_back";}
            else if(idComponent.id !== "button_back") {id = idComponent.id;}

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

        this.scene.events.on(GUIEvents.PRESSED, (id: string) => {
            switch (id) {
                case "button_home":
                    this.scene.scene.start("MainMenuScene");
                    this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
                    this.scene.events.off(SoundEvents.CHANGE_SELECTION);
                    break;
                case "button_pause":
                    this.scene.scene.pause();
                    this.scene.scene.launch("PauseMenuLW");
                    this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
                    break;
                case "button_inventory":
                    this.isInventoryOpen = true;
                    this.setVisibilityBackButton(true);
                    this.scene.events.emit(GUIEvents.OPEN_INVENTORY);
                    this.scene.events.emit(GUIEvents.HIDE_INVENTORY_INSTRUCTION);
                    this.scene.events.emit(SoundEvents.INVENTORY);
                    break;
                case "button_back":
                    this.isInventoryOpen = false;
                    this.setVisibilityBackButton(false);
                    this.scene.events.emit(GUIEvents.CLOSE_INVENTORY);
                    this.scene.events.emit(SoundEvents.INVENTORY);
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