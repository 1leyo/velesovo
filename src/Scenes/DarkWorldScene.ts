import { CombatStartEventData } from "../Data/CombatStartEventData.ts";
import { Entity } from "../Entity/Entity.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { EnemyFactory } from "../Factories/EnemyFactory.ts";
import { PlayerRenderSystem } from "../Systems/DarkWorld/PlayerRenderSystem.ts";
import { EnemyInformationRenderSystem } from "../Systems/DarkWorld/EnemyInformationRenderSystem.ts";
import { CombatSystem } from "../Systems/DarkWorld/CombatSystem.ts";
import { ActiveComponent } from "../Components/ActiveComponent.ts";
import { TestInventoryHelper } from "../Systems/BattleInterface/TestInventoryHelper.ts";
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundSystem } from "../Systems/FxSoundSystem.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";

export class DarkWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;
    private triggerZoneEntity: Entity;
    private levelID: string;
    private TestInventoryHelper: TestInventoryHelper;

    private combatSystem: CombatSystem;

    private bgSoundFactory: BgSoundFactory;
    private bgSoundSystem: BgSoundSystem;
    private fxSoundManager: FxSoundSystem;

    constructor() { super({ key: "DarkWorldScene" }); }

    public init(data: CombatStartEventData): void {
        this.entityManager = data.entityManager;
        this.triggerZoneEntity = data.triggerEntity;
        this.levelID = this.initLevelID();

        this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
            const activeComponent = this.triggerZoneEntity.getComponent<ActiveComponent>(ComponentID.ACTIVE);
            activeComponent.active = false;
        });
    }

    public create(): void {

        if(this.input.mouse) {
            this.input.mouse.enabled = false;
        }

        this.add.image(960, 540, "InterfaceBattle").setOrigin(0.5, 0.5).setDisplaySize(1920, 1080);
        const player = this.initializePlayerEntity();


        const enemyFactory = new EnemyFactory(this.entityManager, this);
        enemyFactory.create();

        const enemies = this.initializeEnemyEntities(); // или используем EnemyFactory
        console.log(enemies);
        const enemyIDs = this.getEnemyIDs();
        console.log(enemyIDs);

        const playerRenderSystem = new PlayerRenderSystem(this.entityManager, this);
        playerRenderSystem.create();

        const enemyInformationRenderSystem = new EnemyInformationRenderSystem(this.entityManager, this);
        enemyInformationRenderSystem.create();

        this.TestInventoryHelper = new TestInventoryHelper(this, this.entityManager);
        this.TestInventoryHelper.addTestPotionsToInventory();

        this.combatSystem = new CombatSystem(this.entityManager, this, player, enemies, enemyIDs);
        this.combatSystem.create();

        //TODO: CHANGE THIS
        if(this.input.keyboard) {
            this.input.keyboard.on("keydown-X", () => {
                this.combatSystem.sendPlayerToLightWorld();
            });
        } else {
            console.warn("No keyboard found");
        }

        this.makeSound();
        this.events.emit(SoundEvents.BG_PLAY);
    }

    public update(): void {
        this.combatSystem.update();
    }

    private initLevelID(): string {
        const idComponent = this.triggerZoneEntity.components.get(ComponentID.ID) as IDComponent | undefined;
        if(!idComponent) { throw new Error("IDComponent not found!"); }

        return idComponent.id;
    }

    public getLevelID(): string {
        return this.levelID;
    }

    private initializePlayerEntity(): Entity {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.VELOCITY,
            ComponentID.HEALTH
        ]);

        if(validEntities.length != 1) { throw new Error("There might be no player or more than one."); }

        const player = validEntities[0];

        return player;
    }

    private initializeEnemyEntities(): Entity[] {
        const enemies = this.entityManager.getEntitiesWithComponents([
            ComponentID.ENEMY_TYPE, // Чтобы точно получить только врагов
            ComponentID.ID, // Для наличия ID
            ComponentID.SPRITE,
            ComponentID.HEALTH,
            ComponentID.POSITION
        ]);
        return enemies;
    }

    private getEnemyIDs(): string[] {
        const enemies = this.entityManager.getEntitiesWithComponents([
            ComponentID.ENEMY_TYPE, // Чтобы точно получить только врагов
            ComponentID.ID, // Для наличия ID
        ]);

        return enemies.map(enemy => {
            const idComponent = enemy.components.get(ComponentID.ID) as IDComponent | undefined;
            if(!idComponent) {
                throw new Error(`No IDComponent found for enemy entity: ${enemy}`);
            }
            return idComponent.id;
        });
    }

    private makeSound(): void {
        this.cleanUpOldBgSoundEntities();

        this.bgSoundFactory = new BgSoundFactory(this.entityManager, "snd_DarkWorld");
        this.bgSoundFactory.create();

        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);
        this.bgSoundSystem.create();

        this.fxSoundManager = new FxSoundSystem(this);
        this.fxSoundManager.create();
    }

    private cleanUpOldBgSoundEntities(): void {
        const bgSoundEntities = this.entityManager.getEntitiesWithComponents([ComponentID.BG_SOUND]);
        bgSoundEntities.forEach((entity) => {
            this.entityManager.removeEntityByID(entity.id);
        });
    }
}