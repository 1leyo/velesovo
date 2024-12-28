import { EntityManager } from "../Entity/EntityManager.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Camera = Phaser.Cameras.Scene2D.Camera;

/**
 * A system that manages the camera behavior in the game.
 * The camera follows the player and adjusts its zoom level.
 */
export class CameraSystem {
    private entityManager: EntityManager;
    private camera: Camera;

    /**
     * Creates an instance of the `CameraSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Camera} camera - The camera that follows the player and adjusts its zoom.
     */
    constructor(entityManager: EntityManager, camera: Camera) {
        this.entityManager = entityManager;
        this.camera = camera;
    }

    /**
     * Initializes the camera system by making the camera follow the player
     * and setting the zoom level to 1.5.
     */
    public create(): void {
        this.followPlayer();
        this.camera.setZoom(Constants.CAMERA_ZOOM);
    }

    /**
     * Makes the camera follow the player entity.
     * The player is determined by the first entity with 'Sprite' and 'Input' components.
     *
     * @throws {Error} If the 'Sprite' component is not found for the player entity.
     */
    private followPlayer(): void {
        const playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.INPUT
        ])[0];

        const spriteComponent = playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

        if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

        this.camera.startFollow(spriteComponent.sprite, true);
    }
}