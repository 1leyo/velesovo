import {ActionIcons} from "./BattleInterface/ActionIcons.ts";
import {EntityManager} from "../Entity/EntityManager.ts";
import {MagicComponent} from "../Components/MagicComponent.ts";
import {ComponentID} from "../Constants/ComponentID.ts";
import {InventoryComponent} from "../Components/InventoryComponent.ts";
import {EnemyTypeComponent} from "../Components/EnemyTypeComponent.ts";
import {CombatSystem} from "./DarkWorld/CombatSystem.ts";

export class ActionIconsManager {
    private actionIcons: ActionIcons;
    private entityManager: EntityManager;
    private inventoryComponent: InventoryComponent | undefined;


    constructor(scene: Phaser.Scene, entityManager: EntityManager, combatSystem: CombatSystem) {
        this.entityManager = entityManager;
        const playerEntityID = this.getPlayerEntity();
        const inventoryComponent = this.entityManager
            .getComponent<InventoryComponent>(playerEntityID, ComponentID.INVENTORY);


        if(!playerEntityID) {
            console.error("Player entity not found.");
            throw new Error("Player entity is undefined.");
        }

        if(!inventoryComponent) {
            console.error(`InventoryComponent not found for player with ID: ${playerEntityID}`);
            throw new Error("InventoryComponent is undefined.");
        }

        this.inventoryComponent = inventoryComponent;
        this.actionIcons = new ActionIcons(scene, this.inventoryComponent, this.entityManager, combatSystem);
    }


    /**
     * Returns the ActionIcons instance.
     *
     * @returns {ActionIcons} The ActionIcons instance.
     */
    public getActionIcons(): ActionIcons {
        return this.actionIcons;
    }


    public initializeParticipantsIcons(enemyIDs: string | string[]): void {
        const enemies = Array.isArray(enemyIDs) ? enemyIDs : [enemyIDs]; // Преобразуем одиночный ID в массив

        // Проверка типа врагов
        const bossID = enemies.find(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "boss";
        });

        const minionIDs = enemies.filter(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "minion";
        });

        if(bossID) {
            this.initializeActionIcons("boss", [bossID]);
        }

        if(minionIDs.length > 0) {
            this.initializeActionIcons("minion", minionIDs);
        }
    }


    /**
     * Инициализирует Action Icons для игрока и врагов.
     *
     * @param enemyType - Тип врага ("boss" или "minion").
     * @param enemyIDs - Массив ID врагов, связанных с иконками.
     */
    private initializeActionIcons(enemyType: "boss" | "minion", enemyIDs: string[]): void {
        const playerEntityID = this.getPlayerEntity();
        const magicComponent = this.entityManager.getComponent<MagicComponent>(playerEntityID, ComponentID.MAGIC);

        if(!magicComponent) {
            throw new Error(`Could not find the necessary components to create a character interface with ID: ${playerEntityID}`);
        }

        const hasMagic = magicComponent.hasMagic;
        this.actionIcons.renderActionIcons(hasMagic);
        this.actionIcons.setBattleParams(enemyType, enemyIDs);
        this.actionIcons.enableIconSwitching();
    }

    /**
     * Получает ID игрока из сущностей.
     */
    private getPlayerEntity(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");

        if(!playerEntity) {
            throw new Error("Player entity not found.");
        }

        return playerEntity.id;
    }

    public activateIcons(): void {
        if(!this.actionIcons) {
            console.error("ActionIcons is not initialized.");
            return;
        }
        this.actionIcons.activateIcons();
    }

    public areIconsInitialized(): boolean {
        return this.actionIcons !== undefined;
    }
}