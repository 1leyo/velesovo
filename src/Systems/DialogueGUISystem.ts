import { EntityManager } from "../Entity/EntityManager.ts";
import { Constants } from "../Constants/Constants.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { GUITextComponent } from "../Components/GUITextComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import Text = Phaser.GameObjects.Text;
import TextStyle = Phaser.Types.GameObjects.Text.TextStyle;
import Image = Phaser.GameObjects.Image;

export class DialogueGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;
    private textEntity: Entity;
    private backgroundImage: Image

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.initializePlayerEntity();
        this.initializeTextEntity();
        this.initializeBackgroundImage();
    }

    public update(): void {
        this.updateTextPosition();

        this.scene.events.on(GUIEvents.SHOW_TEXT, () => {
            this.setTextVisibility(true);
        });

        this.scene.events.on(GUIEvents.DISPLAY_TEXT, (content: string) => {
            this.updateTextContent(content);
        });

        this.scene.events.on(GUIEvents.HIDE_TEXT, () => {
            this.setTextVisibility(false);
        });
    }

    private initializeTextEntity(): void {
        const textEntityID = this.entityManager.addEntity();

        const text = this.makeText();
        const guiTextComponent = new GUITextComponent(text);

        const positionComponent = new PositionComponent(text.x, text.y);

        const bgImageComponent = new BgImageComponent("dialogue_background_light");

        //TODO: GGF mit FALSE starten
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

    private makeText(): Text {
        const content = "Empty Starter Text";
        const x = Constants.SPAWN_COORDINATES.X;
        const y = Constants.SPAWN_COORDINATES.Y;
        const style: TextStyle = {
            color: "#409023"
        }

        return this.scene.add.text(x, y, content, style);
    }

    private initializeBackgroundImage(): void {
        const positionComponent = this.textEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent not found"); }

        const bgImageComponent = this.textEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent | undefined;
        if(!bgImageComponent) { throw new Error("BgImageComponent not found"); }

        const visibilityComponent = this.getVisibilityComponentFromTextEntity();

        const x = positionComponent.x;
        const y = positionComponent.y;
        const key = bgImageComponent.imageKey;

        this.backgroundImage = this.scene.add.image(x, y, key);
        this.backgroundImage.setVisible(visibilityComponent.isVisible);
    }

    private initializePlayerEntity(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.INVENTORY,
            ComponentID.VELOCITY,
            ComponentID.SPRITE
        ])[0];

        if(!this.playerEntity) { throw new Error("PlayerEntity cannot be found."); }
    }

    private updateTextPosition(): void {
        const playerPositionComponent = this.playerEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!playerPositionComponent) { throw new Error("PositionComponent cannot be found."); }

        const textPositionComponent = this.textEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!textPositionComponent) { throw new Error("TextPositionComponent cannot be found."); }

        const guiTextComponent = this.getGUITextComponentFromTextEntity();

        guiTextComponent.text.x = playerPositionComponent.x;
        guiTextComponent.text.y = playerPositionComponent.y;
        textPositionComponent.x = guiTextComponent.text.x;
        textPositionComponent.y = guiTextComponent.text.y;
    }

    private updateTextContent(content: string): void {
        const guiTextComponent = this.getGUITextComponentFromTextEntity();

        guiTextComponent.text.text = content;
    }

    private setTextVisibility(visible: boolean): void {
        const visibilityComponent = this.getVisibilityComponentFromTextEntity();
        const guiTextComponent = this.getGUITextComponentFromTextEntity();

        visibilityComponent.isVisible = visible;
        guiTextComponent.text.visible = visibilityComponent.isVisible;
    }

    private getGUITextComponentFromTextEntity(): GUITextComponent {
        const component = this.textEntity.components.get(ComponentID.GUI_TEXT) as GUITextComponent | undefined;
        if(!component) { throw new Error("GUITextComponent cannot be found."); }
        return component;
    }

    private getVisibilityComponentFromTextEntity(): VisibilityComponent {
        const component = this.textEntity.components.get(ComponentID.VISIBILITY) as VisibilityComponent | undefined;
        if(!component) { throw new Error("VisibilityComponent cannot be found."); }
        return component;
    }
}