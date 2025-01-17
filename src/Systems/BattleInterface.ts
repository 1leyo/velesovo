import {TopInterface} from "./BattleInterface/TopInterface.ts";
import {ActionIcons} from "./BattleInterface/ActionIcons.ts";
import {EntityManager} from "../Entity/EntityManager.ts";
import {NameComponent} from "../Components/NameComponent.ts";
import {ComponentID} from "../Constants/ComponentID.ts";
import {HealthComponent} from "../Components/HealthComponent.ts";
import {MagicComponent} from "../Components/MagicComponent.ts";
import {InventoryComponent} from "../Components/InventoryComponent.ts";
import {EnemyTypeComponent} from "../Components/EnemyTypeComponent.ts";

export class BattleInterface {
    private topInterface: TopInterface;
    private actionIcons: ActionIcons;
    private entityManager: EntityManager;
    private inventoryComponent: InventoryComponent | undefined;

    constructor(scene: Phaser.Scene, entityManager: EntityManager) {
        this.topInterface = new TopInterface(scene);
        this.entityManager = entityManager;
        const playerEntityID = this.getPlayerEntity();
        const inventoryComponent = this.entityManager
            .getComponent<InventoryComponent>(playerEntityID, ComponentID.INVENTORY);
        this.inventoryComponent = this.entityManager
            .getComponent<InventoryComponent>(playerEntityID, ComponentID.INVENTORY);

        if (!playerEntityID) {
            console.error("Player entity not found.");
            throw new Error("Player entity is undefined.");
        }

        if (!inventoryComponent) {
            console.error(`InventoryComponent not found for player with ID: ${playerEntityID}`);
            throw new Error("InventoryComponent is undefined.");
        }

        this.inventoryComponent = inventoryComponent;
        this.actionIcons = new ActionIcons(scene, this.inventoryComponent, this.entityManager);
    }

    /**
     * Initializes the participants of the battle.
     * Sets up the player and enemy interfaces, including action icons for interaction.
     *
     * @param enemyIDs - A single enemy ID or an array of enemy IDs to initialize in the battle.
     */
    public initializeBattleParticipants(enemyIDs: string | string[]): void {
        const enemies = Array.isArray(enemyIDs) ? enemyIDs : [enemyIDs]; // Преобразуем одиночный ID в массив
        const playerEntityID = this.getPlayerEntity();

        // Инициализация игрока
        this.initialize(playerEntityID, 50, 50, "milaAvatar", "player");

        // Проверка типа врагов
        const bossID = enemies.find(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "boss";
        });

        const minionIDs = enemies.filter(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "minion";
        });

        if (bossID) {
            this.initialize(bossID, 1680, 50, "leshyAvatar", "boss");
            this.initializeActionIcons("boss", [bossID]);
        }

        if (minionIDs.length > 0) {
            this.initialize(null, 1680, 50, "umrunAvatar", "minion", minionIDs);
            this.initializeActionIcons("minion", minionIDs);
        }
    }

    /**
     * Initializes the interface for a specific participant in the battle.
     * Configures the UI based on the type (player, boss, or minion) and available components.
     *
     * @param entityID - The ID of the entity being initialized, or null for minions.
     * @param x - The x-coordinate for the UI position.
     * @param y - The y-coordinate for the UI position.
     * @param avatarKey - The key for the avatar texture.
     * @param type - The type of the participant ("player", "boss", or "minion").
     * @param entityIDs - Optional array of entity IDs for minions.
     */
    public initialize(
        entityID: string | null,
        x: number,
        y: number,
        avatarKey: string,
        type: "player" | "boss" | "minion",
        entityIDs?: string[]
    ): void {
        if (type === "player") {
            const nameComponent = this.entityManager.getComponent<NameComponent>(entityID!, ComponentID.NAME);
            const healthComponent = this.entityManager.getComponent<HealthComponent>(entityID!, ComponentID.HEALTH);
            const magicComponent = this.entityManager.getComponent<MagicComponent>(entityID!, ComponentID.MAGIC);

            if (!nameComponent || !healthComponent || !magicComponent) {
                throw new Error(`Could not find the necessary components for player with ID: ${entityID}`);
            }

            this.topInterface.renderPlayerInterface(
                x,
                y,
                nameComponent.name,
                avatarKey,
                healthComponent.currentHealth,
                healthComponent.maxHealth,
                magicComponent.hasMagic,
                magicComponent.currentMagic || 0,
                magicComponent.maxMagic || 0
            );
        } else if (type === "boss") {
            const nameComponent = this.entityManager.getComponent<NameComponent>(entityID!, ComponentID.NAME);
            const healthComponent = this.entityManager.getComponent<HealthComponent>(entityID!, ComponentID.HEALTH);
            const magicComponent = this.entityManager.getComponent<MagicComponent>(entityID!, ComponentID.MAGIC);

            if (!nameComponent || !healthComponent || !magicComponent) {
                throw new Error(`Could not find the necessary components for boss with ID: ${entityID}`);
            }

            this.topInterface.renderBossInterface(
                x,
                y,
                nameComponent.name,
                avatarKey,
                healthComponent.currentHealth,
                healthComponent.maxHealth,
                magicComponent.hasMagic,
                magicComponent.currentMagic || 0,
                magicComponent.maxMagic || 0
            );
        } else if (type === "minion" && entityIDs) {
            const minions = entityIDs.map(id => {
                const nameComponent = this.entityManager.getComponent<NameComponent>(id, ComponentID.NAME);
                const healthComponent = this.entityManager.getComponent<HealthComponent>(id, ComponentID.HEALTH);

                if (!nameComponent || !healthComponent) {
                    throw new Error(`Could not find the necessary components for player with ID: ${entityID}`);
                }
                return {
                    name: nameComponent.name,
                    currentHealth: healthComponent.currentHealth,
                    maxHealth: healthComponent.maxHealth
                };
            });
            this.topInterface.renderMinionInterface(minions, x, y, avatarKey);
        }
    }


    /**
     * Initializes the action icons for a given enemy type and IDs.
     * Configures the inventory and enables icon switching during the battle.
     *
     * @param enemyType - The type of enemy ("boss" or "minion").
     * @param enemyIDs - Array of enemy IDs associated with the icons.
     */
    public initializeActionIcons(enemyType: "boss" | "minion", enemyIDs: string[]): void {
        const playerEntityID = this.getPlayerEntity();
        const magicComponent = this.entityManager.getComponent<MagicComponent>(playerEntityID, ComponentID.MAGIC);

        if (!magicComponent) {
            throw new Error(`Could not find the necessary components to create a character interface with ID: ${playerEntityID}`);
        }
        const hasMagic = magicComponent.hasMagic;
        this.actionIcons.renderActionIcons(hasMagic);
        this.actionIcons.setBattleParams(enemyType, enemyIDs);
        this.actionIcons.enableIconSwitching();
    }

    private getPlayerEntity(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE]) // Получаем все сущности с компонентом TYPE
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player"); // Проверяем тип сущности

        if (!playerEntity) {
            throw new Error("Player entity not found.");
        }

        return playerEntity.id;
    }
}