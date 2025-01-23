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
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundSystem } from "../Systems/FxSoundSystem.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { DialogueGUISystem } from "../Systems/DialogueGUISystem.ts";

export class DarkWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;
    private triggerZoneEntity: Entity;
    private levelID: string;
    private combatSystem: CombatSystem;
    private dialogueGUISystem: DialogueGUISystem;

    private bgSoundFactory: BgSoundFactory;
    private bgSoundSystem: BgSoundSystem;
    private fxSoundManager: FxSoundSystem;

    constructor() { super({ key: "DarkWorldScene" }); }

    /**
     * Initializes the scene with data from a combat event trigger.
     * Sets up the entity manager, trigger zone entity, and level ID.
     *
     * @param {CombatStartEventData} data - The data used to initialize the scene.
     */
    public init(data: CombatStartEventData): void {
        this.entityManager = data.entityManager;
        this.triggerZoneEntity = data.triggerEntity;
        this.levelID = this.initLevelID();

        this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
            const activeComponent = this.triggerZoneEntity.getComponent<ActiveComponent>(ComponentID.ACTIVE);
            activeComponent.active = false;
        });
    }

    /**
     * Creates the scene's gameplay elements, including the player, enemies,
     * combat system, and UI elements.
     */
    public create(): void {
        if(this.input.mouse) { this.input.mouse.enabled = false; }

        this.add.image(960, 540, "InterfaceBattle").setOrigin(0.5, 0.5).setDisplaySize(1920, 1080);
        const player = this.initializePlayerEntity();
        const playerRenderSystem = new PlayerRenderSystem(this.entityManager, this);
        playerRenderSystem.create();

        const enemyFactory = new EnemyFactory(this.entityManager, this);
        enemyFactory.create();
        const enemies = this.initializeEnemyEntities();
        const enemyIDs = this.getEnemyIDs();

        const enemyInformationRenderSystem = new EnemyInformationRenderSystem(this.entityManager);
        enemyInformationRenderSystem.create();

        this.dialogueGUISystem = new DialogueGUISystem(this.entityManager, this);
        this.dialogueGUISystem.create();

        this.combatSystem = new CombatSystem(this.entityManager, this, player, enemies, enemyIDs, this);
        this.combatSystem.create();

        this.makeSound();
        this.events.emit(SoundEvents.BG_PLAY);
    }

    /**
     * Updates the combat system every frame to handle game logic.
     */
    public update(): void {
        this.combatSystem.update();
        this.dialogueGUISystem.update();
    }

    /**
     * Retrieves the level ID based on the trigger zone entity.
     *
     * @returns {string} The unique level ID.
     * @throws {Error} If the trigger zone entity lacks an ID component.
     */
    private initLevelID(): string {
        const idComponent = this.triggerZoneEntity.components.get(ComponentID.ID) as IDComponent | undefined;
        if(!idComponent) { throw new Error("IDComponent not found!"); }

        return idComponent.id;
    }

    /**
     * Returns the current level ID for external use.
     *
     * @returns {string} The level ID.
     */
    public getLevelID(): string {
        return this.levelID;
    }

    /**
     * Initializes the player entity by retrieving the single entity with required components.
     *
     * @returns {Entity} The player entity.
     * @throws {Error} If there are no valid player entities or more than one.
     */

    private initializePlayerEntity(): Entity {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.VELOCITY,
            ComponentID.HEALTH
        ]);

        if(validEntities.length != 1) { throw new Error("There might be no player or more than one."); }

        return validEntities[0];
    }

    /**
     * Retrieves all enemy entities with the required components for initialization.
     *
     * @returns {Entity[]} An array of enemy entities.
     */
    private initializeEnemyEntities(): Entity[] {
        return this.entityManager.getEntitiesWithComponents([
            ComponentID.ENEMY_TYPE,
            ComponentID.ID,
            ComponentID.SPRITE,
            ComponentID.HEALTH,
            ComponentID.POSITION
        ]);
    }

    /**
     * Retrieves the IDs of all enemy entities.
     *
     * @returns {string[]} An array of enemy IDs.
     * @throws {Error} If any enemy entity lacks an ID component.
     */
    private getEnemyIDs(): string[] {
        const enemies = this.entityManager.getEntitiesWithComponents([
            ComponentID.ENEMY_TYPE,
            ComponentID.ID,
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
        this.bgSoundFactory = new BgSoundFactory(this.entityManager, "snd_DarkWorld");
        this.bgSoundFactory.create();

        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);
        this.bgSoundSystem.create();

        this.fxSoundManager = new FxSoundSystem(this);
        this.fxSoundManager.create();
    }
}