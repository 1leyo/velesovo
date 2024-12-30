import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { TilemapRenderSystem } from "../Systems/TilemapRenderSystem.ts";
import { TilemapCollisionSystem } from "../Systems/TilemapCollisionSystem.ts";
import { PlayerMovementSystem } from "../Systems/PlayerMovementSystem.ts";
import { PlayerAnimationSystem } from "../Systems/PlayerAnimationSystem.ts";
import { CameraSystem } from "../Systems/CameraSystem.ts";
import { PlayerFactory } from "../Factories/PlayerFactory.ts";
import { Constants } from "../Constants/Constants.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { CollectibleFactory } from "../Factories/CollectibleFactory.ts";
import { CollectibleSystem } from "../Systems/CollectibleSystem.ts";

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private tilemapRenderSystem: TilemapRenderSystem;
    private tilemapCollisionSystem: TilemapCollisionSystem;

    private playerMovementSystem: PlayerMovementSystem;
    private playerAnimationSystem: PlayerAnimationSystem;
    private cameraSystem: CameraSystem;

    private playerFactory: PlayerFactory;
    private collectibleFactory: CollectibleFactory;

    private collectibleSystem: CollectibleSystem;

    private mapEntity: string;

    constructor() {
        super({ key: "LightWorldScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.mapEntity = this.entityManager.addEntity();

        const tilemap = this.make.tilemap({ key: "map" });
        const tileset = tilemap.addTilesetImage("tiles", "tiles");

        this.entityManager.addComponent(this.mapEntity, ComponentID.TILEMAP, new TilemapComponent(tilemap));

        if(tileset) {
            this.entityManager.addComponent(this.mapEntity, ComponentID.TILESET, new TilesetComponent(tileset));
        }

        this.tilemapRenderSystem = new TilemapRenderSystem(this.entityManager);
        this.tilemapRenderSystem.create();

        this.tilemapCollisionSystem = new TilemapCollisionSystem(this.entityManager);
        this.tilemapCollisionSystem.create();

        this.playerFactory = new PlayerFactory(this.entityManager, this);
        this.playerFactory.createPlayer(Constants.SPAWN_COORDINATES.X, Constants.SPAWN_COORDINATES.Y);

        this.playerMovementSystem = new PlayerMovementSystem(this.entityManager);

        this.playerAnimationSystem = new PlayerAnimationSystem(this.entityManager);

        this.cameraSystem = new CameraSystem(this.entityManager, this.cameras.main);
        this.cameraSystem.create();

        this.collectibleSystem = new CollectibleSystem(this.entityManager, this);

        this.collectibleFactory = new CollectibleFactory(this.entityManager, this);
        this.collectibleFactory.makeCollectibles();
    }

    public update(): void {
        this.playerMovementSystem.update();
        this.playerAnimationSystem.update();
        this.collectibleSystem.update();
    }
}