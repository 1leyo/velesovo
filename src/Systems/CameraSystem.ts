import { EntityManager } from "../Entity/EntityManager.ts";
import Camera = Phaser.Cameras.Scene2D.Camera;
import { SpriteComponent } from "../Components/SpriteComponent.ts";

export class CameraSystem {
    private entityManager: EntityManager;
    private camera: Camera;

    constructor(entityManager: EntityManager, camera: Camera) {
        this.entityManager = entityManager;
        this.camera = camera;
    }

    public create(): void {
        this.followPlayer();
        this.camera.setZoom(1.5);
    }

    private followPlayer(): void {
        const playerEntity = this.entityManager.getEntitiesWithComponents(["Sprite", "Input"])[0];
        const spriteComponent = playerEntity.components.get("Sprite") as SpriteComponent | undefined;

        if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

        this.camera.startFollow(spriteComponent.sprite, true, 0.1, 0.1);
    }
}