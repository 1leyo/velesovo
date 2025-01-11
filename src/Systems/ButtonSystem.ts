import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActionKeyComponent } from "../Components/ActionKeyComponent.ts";
import {PositionComponent} from "../Components/PositionComponent.ts";

/**
 * A system that creates a button with its functionality.
 * Used for InGameGUISystemLW, BattleScene and LevelMenuScene.
 */
export class ButtonSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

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
            ComponentID.GUI_TEXT
        ]);

        for(const entity of buttonEntities) {
            const idComponent = entity.components.get(ComponentID.ID) as IDComponent;
            const guiImageComponent = entity.components.get(ComponentID.GUI_IMAGE) as GUIImageComponent;
            const actionKeyComponent = entity.components.get(ComponentID.ACTION_KEY) as ActionKeyComponent;
            const guiTextComponent = entity.components.get(ComponentID.GUI_TEXT) as GUITextComponent;

            this.emitEvents(idComponent, guiImageComponent, guiTextComponent, actionKeyComponent);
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
     */
    private emitEvents(
        idComponent: IDComponent,
        guiImageComponent: GUIImageComponent,
        guiTextComponent: GUITextComponent,
        actionKeyComponent: ActionKeyComponent
    ): void {

        this.scene.input.keyboard.on(`keydown-${actionKeyComponent.key}`, () => {
                this.scene.events.emit(GUIEvents.PRESSED, idComponent.id);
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
                    this.scene.scene.pause();
                    this.scene.scene.launch("...");
                    break;
                case "button_back":
                    this.scene.scene.resume("LightWorldScene");
                    this.scene.scene.stop();
                    break;
            }
        });
    }
}