import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { VideoComponent } from "../Components/VideoComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import storyItems from "../JSON/storyItems.json";

/**
 * Factory class for creating story item entities in the game.
 * This class is responsible for creating all story items defined in the JSON configuration file
 * and adding the appropriate components to each story item.
 */
export class StoryItemFactory implements Factory {
    /**
     * The entity manager responsible for managing game entities and components.
     * @type {EntityManager}
     */
    private entityManager: EntityManager;

    /**
     * The Phaser scene where story item entities will be created.
     * @type {Phaser.Scene}
     */
    private scene: Phaser.Scene;

    /**
     * Creates an instance of the StoryItemFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where button entities will be created.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Creates all button entities defined in the JSON configuration file.
     * This method iterates over the predefined button attributes and initializes.
     */
    public create(): void {
        storyItems.storyItems.forEach(item => {
            this.makeStoryItem(
                item.id,
                item.spriteKey,
                item.videoKey,
                item.position[0].x, item.position[0].y,
                item.scale,
                item.isVisible);
        });
    }

    /**
     * Creates a single button entity with image, position, input and text components.
     *
     * @param {string} id - The name of the story item.
     * @param {string} spriteKey - The name of the sprite that should be used.
     * @param {string} videoKey - The name of the video that should be played.
     * @param {number} positionX - The horizontal position of the item sprite.
     * @param {number} positionY - The vertical position of the item sprite.
     * @param {number} scale - How big the sprite should be displayed.
     * @param {boolean} isVisible - If the button is visible or not.
     *
     * @returns {string} - The unique ID of the created button entity.
     */
    private makeStoryItem(
        id: string,
        spriteKey: string,
        videoKey: string,
        positionX: number, positionY: number,
        scale: number,
        isVisible: boolean
    ): void {

        const entityID = this.entityManager.addEntity();

        const sprite = this.scene.matter.add.sprite(positionX, positionY, spriteKey);
        sprite.setScale(0.05, 0.05);
        sprite.setFixedRotation();
        sprite.setStatic(true);
        sprite.setVisible(isVisible);
        sprite.setScale(scale);

        this.entityManager.addComponent(entityID, ComponentID.ID, new IDComponent(id));
        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.VIDEO, new VideoComponent(videoKey));
        this.entityManager.addComponent(entityID, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(entityID, ComponentID.VISIBILITY, new VisibilityComponent(isVisible));
        this.entityManager.addComponent(entityID, ComponentID.ACTION_PROMPT, new ActionPromptComponent("actionPrompt", sprite.x, sprite.y, 60));
    }
}