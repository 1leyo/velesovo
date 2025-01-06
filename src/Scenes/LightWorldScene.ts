import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapRenderSystem } from "../Systems/TilemapRenderSystem.ts";
import { TilemapCollisionSystem } from "../Systems/TilemapCollisionSystem.ts";
import { PlayerMovementSystem } from "../Systems/PlayerMovementSystem.ts";
import { PlayerAnimationSystem } from "../Systems/PlayerAnimationSystem.ts";
import { CameraSystem } from "../Systems/CameraSystem.ts";
import { PlayerFactory } from "../Factories/PlayerFactory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { NPCFactory } from "../Factories/NPCFactory.ts";
import { DialogueInteractionSystem } from "../Systems/DialogueInteractionSystem.ts";
import { CollectibleFactory } from "../Factories/CollectibleFactory.ts";
import { CollectibleSystem } from "../Systems/CollectibleSystem.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundManager } from "../Manager/FxSoundManager.ts";
import { EventComponent } from "../Components/EventComponent.ts";
import { DialogueGUISystem } from "../Systems/DialogueGUISystem.ts";
import { IsometricMapFactory } from "../Factories/IsometricMapFactory.ts";
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { SoundEventFactory } from "../Factories/SoundEventFactory.ts";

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

    private bgSoundSystem: BgSoundSystem;

    private dialogueGUISystem: DialogueGUISystem;

    private mapFactory: IsometricMapFactory;
    private bgSoundFactory: BgSoundFactory;
    private soundEventFactory: SoundEventFactory;

    constructor() {
        super({ key: "LightWorldScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();
        this.initializeFactories();
        this.initializeSystems();

        this.mapFactory.create();
        this.tilemapRenderSystem.create();
        this.tilemapCollisionSystem.create();

        this.playerFactory.create();

        this.cameraSystem.create();

        this.npcFactory.create();

        this.dialogueInteractionSystem.create();

        this.collectibleFactory.create();

        this.bgSoundFactory.create();

        this.bgSoundSystem.create();

        this.soundEventFactory.create();

        this.initializeFxSoundManager();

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
        this.mapFactory = new IsometricMapFactory(this.entityManager, this);
        this.bgSoundFactory = new BgSoundFactory(this.entityManager);
        this.soundEventFactory = new SoundEventFactory(this.entityManager);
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

    private initializeFxSoundManager(): void {
        const eventEntity = this.entityManager.getEntitiesWithComponent(ComponentID.EVENT)[0];
        const eventComponent = eventEntity.components.get(ComponentID.EVENT) as EventComponent | undefined;

        if(!eventComponent) { throw new Error("No event component found!"); }

        new FxSoundManager(this, eventComponent);
    }
}