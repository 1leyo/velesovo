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
import { PlayerState } from "../StateStorage/PlayerState.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { PlayerStateRestoreHelper } from "../StateStorage/StateRestoreHelper/PlayerStateRestoreHelper.ts";
import { SceneState } from "../StateStorage/SceneState.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;
    private state: SceneState | undefined;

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
        this.loadStateIfAvailable();

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off(GUIEvents.SHOW_PICKUPMESSAGE);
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

        if(this.state) {
            this.restoreFromSceneState(this.state);
        }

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

    public saveState(): void {
        const sceneState = this.getState();
        localStorage.setItem("State_LightWorldScene", sceneState.toJSONString());
    }

    private getState(): SceneState {
        const playerState = this.getPlayerState();

        return new SceneState(playerState);
    }

    private getPlayerState(): PlayerState {
        const entities = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.VELOCITY
        ]);

        if(entities.length !== 1) { throw new Error("Player not initialized or too many."); }

        const player = entities[0];

        const positionComponent = player.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent is not defined."); }

        const spriteComponent = player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("SpriteComponent is not defined."); }

        const key = spriteComponent.spriteKey;
        const position = {
            x: positionComponent.x,
            y: positionComponent.y
        };

        return new PlayerState(position, key);
    }

    private loadStateIfAvailable(): void {
        const jsonString = localStorage.getItem("State_LightWorldScene");

        if(jsonString) {
            this.state = SceneState.fromJSONString(jsonString);
        } else {
            this.state = undefined;
        }
    }

    private restoreFromPlayerState(playerState: PlayerState): void {
        const helper = new PlayerStateRestoreHelper(this.entityManager);
        helper.restore(playerState);
    }

    private restoreFromSceneState(state: SceneState): void {
        this.restoreFromPlayerState(state.playerState);
    }
}