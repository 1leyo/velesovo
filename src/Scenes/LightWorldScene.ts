import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { TilemapRenderSystem } from "../Systems/TilemapRenderSystem.ts";
import { TilemapCollisionSystem } from "../Systems/TilemapCollisionSystem.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { PlayerMovementSystem } from "../Systems/PlayerMovementSystem.ts";
import { PlayerAnimationSystem } from "../Systems/PlayerAnimationSystem.ts";
import { CameraSystem } from "../Systems/CameraSystem.ts";
import Key = Phaser.Input.Keyboard.Key;

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private tilemapRenderSystem: TilemapRenderSystem;
    private tilemapCollisionSystem: TilemapCollisionSystem;

    private playerMovementSystem: PlayerMovementSystem;
    private playerAnimationSystem: PlayerAnimationSystem;
    private cameraSystem: CameraSystem;

    private mapEntity: string;

    constructor() {
        super({ key: "LightWorldScene" });
    }

    create(): void {
        this.entityManager = new EntityManager();

        this.mapEntity = this.entityManager.addEntity();

        const tilemap = this.make.tilemap({ key: "map" });
        const tileset = tilemap.addTilesetImage("tiles", "tiles");

        this.entityManager.addComponent(this.mapEntity, "Tilemap", new TilemapComponent(tilemap));

        if(tileset) {
            this.entityManager.addComponent(this.mapEntity, "Tileset", new TilesetComponent(tileset));
        }

        this.tilemapRenderSystem = new TilemapRenderSystem(this.entityManager);
        this.tilemapRenderSystem.create();

        this.tilemapCollisionSystem = new TilemapCollisionSystem(this.entityManager);
        this.tilemapCollisionSystem.create();

        this.makePlayerEntity();

        this.playerMovementSystem = new PlayerMovementSystem(this.entityManager);

        this.playerAnimationSystem = new PlayerAnimationSystem(this.entityManager);

        this.cameraSystem = new CameraSystem(this.entityManager, this.cameras.main);
        this.cameraSystem.create();
    }

    update(): void {
        this.playerMovementSystem.update();
        this.playerAnimationSystem.update();
    }

    private makePlayerEntity(): string {
        const playerEntity = this.entityManager.addEntity();

        const sprite = this.matter.add.sprite(-2300, 4444, "mila_back");

        sprite.setBody({
            type: "fromVerts",
            verts: this.getPathString()
        });
        sprite.setScale(0.08, 0.08);
        sprite.setFixedRotation();

        this.matter.world.add(sprite);

        this.entityManager.addComponent(playerEntity, "Position", new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(playerEntity, "Velocity", new VelocityComponent(0, 0));
        this.entityManager.addComponent(playerEntity, "Sprite", new SpriteComponent(sprite));

        const keys = this.input.keyboard?.addKeys("W,A,S,D,E") as { [key: string]: Key };
        this.entityManager.addComponent(playerEntity, "Input", new InputComponent(keys));

        return playerEntity;
    }

    private getPathString(): string {
        const centerX = 0;
        const centerY = 0;
        const radiusX = 250;
        const radiusY = 500;

        let pathString = "M " + centerX + " " + (centerY - radiusY);
        for (let angle = 0; angle <= 360; angle += 10) {
            const rad = Phaser.Math.DegToRad(angle);
            const x = centerX + radiusX * Math.cos(rad);
            const y = centerY + radiusY * Math.sin(rad);
            pathString += ` L ${x} ${y}`;
        }
        pathString += " Z";

        return pathString;
    }
}