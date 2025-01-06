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
import { NPCFactory } from "../Factories/NPCFactory.ts";
import { DialogueInteractionSystem } from "../Systems/DialogueInteractionSystem.ts";
import { CollectibleFactory } from "../Factories/CollectibleFactory.ts";
import { CollectibleSystem } from "../Systems/CollectibleSystem.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundManager } from "../Manager/FxSoundManager.ts";
import { EventComponent } from "../Components/EventComponent.ts";
import { DialogueGUISystem } from "../Systems/DialogueGUISystem.ts";

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private tilemapRenderSystem: TilemapRenderSystem;
    private tilemapCollisionSystem: TilemapCollisionSystem;

    private playerMovementSystem: PlayerMovementSystem;
    private playerAnimationSystem: PlayerAnimationSystem;
    private cameraSystem: CameraSystem;

    private dialogueInteractionSystem: DialogueInteractionSystem;

    private playerFactory: PlayerFactory;
    private npcFactory: NPCFactory;
    private collectibleFactory: CollectibleFactory;

    private collectibleSystem: CollectibleSystem;

    private mapEntity: string;

    private bgSoundEntity: string;
    private bgSoundSystem: BgSoundSystem;

    private eventEntity: string;
    private eventComponent: EventComponent;

    private dialogueGUISystem: DialogueGUISystem;

    constructor() {
        super({ key: "LightWorldScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();
        this.initializeFactories();
        this.initializeSystems();

        this.mapEntity = this.entityManager.addEntity();

        const tilemap = this.make.tilemap({ key: "map" });
        const tileset = tilemap.addTilesetImage("tiles", "tiles");

        this.entityManager.addComponent(this.mapEntity, ComponentID.TILEMAP, new TilemapComponent(tilemap));

        if(tileset) {
            this.entityManager.addComponent(this.mapEntity, ComponentID.TILESET, new TilesetComponent(tileset));
        }

        this.tilemapRenderSystem.create();
        this.tilemapCollisionSystem.create();

        this.playerFactory.createPlayer(Constants.SPAWN_COORDINATES.X, Constants.SPAWN_COORDINATES.Y);
        this.cameraSystem.create();
        this.npcFactory.create();

        this.dialogueInteractionSystem.create();

        this.bgSoundEntity = this.entityManager.addEntity();
        this.entityManager.addComponent(this.bgSoundEntity, ComponentID.BGSOUND, new BgSoundComponent("snd_LightWorld"));

        this.collectibleFactory.makeCollectibles();

        this.bgSoundEntity = this.entityManager.addEntity();
        this.entityManager.addComponent(this.bgSoundEntity, ComponentID.BGSOUND, new BgSoundComponent("snd_LightWorld"));

        this.bgSoundSystem.create();

        this.eventEntity = this.entityManager.addEntity();
        this.entityManager.addComponent(this.eventEntity, ComponentID.EVENT, new EventComponent());
        const eventEntity = this.entityManager.getEntitiesWithComponents([ComponentID.EVENT])[0];
        this.eventComponent = eventEntity.components.get(ComponentID.EVENT) as EventComponent;

        new FxSoundManager(this, this.eventComponent);
        this.dialogueGUISystem.create();
    }

    public update(): void {
        this.playerMovementSystem.update();
        this.playerAnimationSystem.update();

        if(this.dialogueInteractionSystem.npcNearby()) {
            this.dialogueInteractionSystem.update();
        }

        this.collectibleSystem.update();
        this.dialogueGUISystem.update();
    }

    private initializeFactories(): void {
        this.playerFactory = new PlayerFactory(this.entityManager, this);
        this.npcFactory = new NPCFactory(this.entityManager, this);
        this.collectibleFactory = new CollectibleFactory(this.entityManager, this);
    }

    private initializeSystems(): void {
        this.tilemapRenderSystem = new TilemapRenderSystem(this.entityManager);
        this.tilemapCollisionSystem = new TilemapCollisionSystem(this.entityManager);

        this.playerMovementSystem = new PlayerMovementSystem(this.entityManager);
        this.playerAnimationSystem = new PlayerAnimationSystem(this.entityManager);
        this.cameraSystem = new CameraSystem(this.entityManager, this.cameras.main);

        this.dialogueInteractionSystem = new DialogueInteractionSystem(this.entityManager, this);

        this.collectibleSystem = new CollectibleSystem(this.entityManager, this);

        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);

        this.dialogueGUISystem = new DialogueGUISystem(this.entityManager, this);
    }
}