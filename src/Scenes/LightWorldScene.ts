import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapRenderSystem } from "../Systems/TilemapRenderSystem.ts";
import { TilemapCollisionSystem } from "../Systems/TilemapCollisionSystem.ts";
import { PlayerMovementSystem } from "../Systems/PlayerMovementSystem.ts";
import { PlayerAnimationSystem } from "../Systems/PlayerAnimationSystem.ts";
import { CameraSystem } from "../Systems/CameraSystem.ts";
import { PlayerFactory } from "../Factories/PlayerFactory.ts";
import { NPCFactory } from "../Factories/NPCFactory.ts";
import { DialogueInteractionSystem } from "../Systems/DialogueInteractionSystem.ts";
import { CollectibleFactory } from "../Factories/CollectibleFactory.ts";
import { CollectibleSystem } from "../Systems/CollectibleSystem.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundSystem } from "../Systems/FxSoundSystem.ts";
import { DialogueGUISystem } from "../Systems/DialogueGUISystem.ts";
import { IsometricMapFactory } from "../Factories/IsometricMapFactory.ts";
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { InGameGUISystemLW } from "../Systems/InGameGUISystemLW.ts";
import { TriggerzoneFactory } from "../Factories/TriggerzoneFactory.ts";
import { TriggerzoneSystem } from "../Systems/TriggerzoneSystem.ts";
import { SceneSwitchSystem } from "../Systems/SceneSwitchSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { StateManager } from "../StateStorage/StateManager.ts";

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private collectibleFactory: CollectibleFactory;
    private playerFactory: PlayerFactory;
    private npcFactory: NPCFactory;
    private mapFactory: IsometricMapFactory;
    private bgSoundFactory: BgSoundFactory;
    private triggerZoneFactory: TriggerzoneFactory;

    private tilemapRenderSystem: TilemapRenderSystem;
    private tilemapCollisionSystem: TilemapCollisionSystem;
    private playerMovementSystem: PlayerMovementSystem;
    private playerAnimationSystem: PlayerAnimationSystem;
    private cameraSystem: CameraSystem;
    private dialogueInteractionSystem: DialogueInteractionSystem;
    private collectibleSystem: CollectibleSystem;
    private bgSoundSystem: BgSoundSystem;
    private dialogueGUISystem: DialogueGUISystem;
    private fxSoundManager: FxSoundSystem;
    private inGameGUISystemLW: InGameGUISystemLW;
    private triggerzoneSystem: TriggerzoneSystem;
    private sceneSwitchSystem: SceneSwitchSystem;

    constructor() { super({ key: "LightWorldScene" }); }

    public init(): void {
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.deactivateEvents();

            const playerPosition = this.getPlayerPosition();
            StateManager.savePlayerPosition(playerPosition.x, playerPosition.y);
        });
    }

    public deactivateEvents(): void {
        Object.values(GUIEvents).forEach((eventName) => {
            this.events.off(eventName);
        });
    }

    public create(): void {
        this.entityManager = new EntityManager();
        this.initializeFactories();

        this.playerFactory.create();
        this.mapFactory.create();
        this.npcFactory.create();
        this.collectibleFactory.create();
        this.bgSoundFactory.create();
        this.triggerZoneFactory.create();

        this.initializeSystems();

        this.dialogueInteractionSystem.create();
        this.tilemapRenderSystem.create();
        this.tilemapCollisionSystem.create();
        this.cameraSystem.create();
        this.bgSoundSystem.create();
        this.fxSoundManager.create();
        this.dialogueGUISystem.create();
        this.inGameGUISystemLW.create();
        this.triggerzoneSystem.create();
        this.sceneSwitchSystem.create();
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
        this.triggerZoneFactory = new TriggerzoneFactory(this.entityManager, this);
    }

    private initializeSystems(): void {
        this.tilemapRenderSystem = new TilemapRenderSystem(this.entityManager);
        this.tilemapCollisionSystem = new TilemapCollisionSystem(this.entityManager);
        this.playerMovementSystem = new PlayerMovementSystem(this.entityManager, this);
        this.playerAnimationSystem = new PlayerAnimationSystem(this.entityManager);
        this.cameraSystem = new CameraSystem(this.entityManager, this.cameras.main);
        this.dialogueInteractionSystem = new DialogueInteractionSystem(this.entityManager, this);
        this.collectibleSystem = new CollectibleSystem(this.entityManager, this);
        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);

        this.fxSoundManager = new FxSoundSystem(this);

        this.fxSoundManager = new FxSoundSystem(this);
        this.dialogueGUISystem = new DialogueGUISystem(this.entityManager, this);
        this.inGameGUISystemLW = new InGameGUISystemLW(this.entityManager, this);
        this.triggerzoneSystem = new TriggerzoneSystem(this.entityManager, this);
        this.sceneSwitchSystem = new SceneSwitchSystem(this);
    }

    private getPlayerPosition(): { x: number; y: number } {
        const entities = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.VELOCITY
        ]);

        const player = entities[0];

        const positionComponent = player.getComponent<PositionComponent>(ComponentID.POSITION);
        const posX = positionComponent.x;
        const posY = positionComponent.y;

        return { x: posX, y: posY };
    }
}