import { Entity } from "../Entity/Entity.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { ActionPromptSystem } from "./ActionPromptSystem.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { VideoComponent } from "../Components/VideoComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

/**
 * A system that manages the action prompts played in the scene.
 */
export class StoryItemSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private playerEntity: Entity;
    private storyItemEntities: Entity[];
    private actionPromptSystem: ActionPromptSystem;

    /**
     * Creates an instance of the `ActionPromptSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The scene in which the action prompt gets displayed.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Initializes the StoryItemSystem by initializing needed references and the action prompt.
     */
    public create(): void {
        this.initializeEntityReferences();
        this.initializeActionPrompt();
    }

    public update(): void {
        const playerSpriteComponent = this.playerEntity.getComponent<SpriteComponent>(ComponentID.SPRITE);
        const playerInputComponent = this.playerEntity.getComponent<InputComponent>(ComponentID.INPUT);

        const eKey = playerInputComponent.keys["E"];
        if(!eKey) { throw new Error("Player input not properly initialized"); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        for(const entity of this.storyItemEntities) {
            const spriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);
            const visibilityComponent = entity.getComponent<VisibilityComponent>(ComponentID.VISIBILITY);
            const videoComponent = entity.getComponent<VideoComponent>(ComponentID.VIDEO);
            const idComponent = entity.getComponent<IDComponent>(ComponentID.ID);

            if(this.isClose(spriteComponent, playerSpriteComponent)) {
                //this.scene.scene.pause();
                this.scene.events.emit(SoundEvents.BG_STOP);

                if(!this.scene.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }
                this.scene.input.keyboard.on("keydown-ENTER", () => {
                    video.stop();
                    video.destroy();

                    this.restartScene(entity);
                });

                const video = this.scene.add.video(960, 540, videoComponent.videoKey);
                video.setDepth(100);
                video.setScale(0.68);
                video.setScrollFactor(0);
                //video.setOrigin(0);
                video.play(false);

                video.on("complete", () => {
                    video.stop();
                    video.destroy();

                    this.restartScene(entity);
                });
            }

            if(idComponent.id === "paperScroll") {
                visibilityComponent.isVisible = false;
                spriteComponent.sprite.setVisible(false);
            }
        }
    }

    /**
     * Checks if any storyItem is within interaction range of the player.
     *
     * @returns {boolean} - `true` if an story item is nearby, `false` otherwise.
     * @throws {Error} - If the player's sprite component or any story item's sprite component is not found.
     */
    public storyItemNearby(): boolean {
        const playerSpriteComponent = this.playerEntity.getComponent<SpriteComponent>(ComponentID.SPRITE);

        for(const entity of this.storyItemEntities) {
            const spriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);

            if(this.isClose(playerSpriteComponent, spriteComponent)) {
                this.scene.events.emit(GUIEvents.PROMPT_ON, (entity.id));
                return true;
            }
            this.scene.events.emit(GUIEvents.PROMPT_OFF, (entity.id));
        }
        return false;
    }

    /**
     * Initializes references to the player and story item entities required for emitting cut scenes.
     *
     * @throws {Error} - If the player entity does not exist or required components are missing.
     */
    private initializeEntityReferences(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.VELOCITY,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.INPUT
        ])[0];

        if(!this.playerEntity) { throw new Error("Player entity does not exist!"); }

        this.storyItemEntities = this.entityManager.getEntitiesWithComponent(ComponentID.VIDEO);
    }

    /**
     * Initializes the action prompt for the story item.
     *
     * @throws {Error} - If the action prompt component is not found.
     */
    private initializeActionPrompt(): void {
        const actionPromptEntities = this.entityManager.getEntitiesWithComponent(ComponentID.ACTION_PROMPT);

        actionPromptEntities.forEach((entity: Entity) => {
            const actionPromptComponent = entity.components.get(
                ComponentID.ACTION_PROMPT
            ) as ActionPromptComponent | undefined;
            if(!actionPromptComponent) { throw new Error("ActionPrompt component does not exist."); }
        });

        this.actionPromptSystem = new ActionPromptSystem(this.entityManager, this.scene);
        this.actionPromptSystem.create();
    }

    /**
     * Checks if two entities are within a certain distance, indicating that interaction is possible.
     *
     * @param {SpriteComponent} sprite1 - The first entity's sprite component.
     * @param {SpriteComponent} sprite2 - The second entity's sprite component.
     *
     * @returns {boolean} - `true` if the sprites are close enough to interact, `false` otherwise.
     */
    private isClose(sprite1: SpriteComponent, sprite2: SpriteComponent): boolean {
        const x1 = sprite1.sprite.x;
        const y1 = sprite1.sprite.y;
        const x2 = sprite2.sprite.x;
        const y2 = sprite2.sprite.y;
        const distance = Phaser.Math.Distance.Between(x1, y1, x2, y2);

        return distance < Constants.INTERACTION_DISTANCE;
    }

    /**
     * Deletes the action prompt from the story item and "restarts" the scene.
     *
     * @param {Entity} entity - The entity from which the action prompt button gets removed.
     */
    private restartScene(entity: Entity): void {
        this.scene.events.emit(GUIEvents.PROMPT_OFF, entity.id);
        this.scene.events.emit(GUIEvents.PROMPT_DELETE, entity.id);

        this.scene.scene.resume();
        this.scene.events.emit(SoundEvents.BG_PLAY);
    }
}