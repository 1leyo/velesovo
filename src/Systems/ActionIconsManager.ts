import { ActionIcons } from "./BattleInterface/ActionIcons.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { MagicComponent } from "../Components/MagicComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { EnemyTypeComponent } from "../Components/EnemyTypeComponent.ts";
import { CombatSystem } from "./DarkWorld/CombatSystem.ts";

export class ActionIconsManager {
    private readonly actionIcons: ActionIcons;
    private readonly entityManager: EntityManager;
    private readonly inventoryComponent: InventoryComponent | undefined;

    constructor(scene: Phaser.Scene, entityManager: EntityManager, combatSystem: CombatSystem) {
        this.entityManager = entityManager;
        const playerEntityID = this.getPlayerEntity();
        const inventoryComponent = this.entityManager
            .getComponent<InventoryComponent>(playerEntityID, ComponentID.INVENTORY);
        if(!playerEntityID) { throw new Error("Player entity is undefined."); }
        if(!inventoryComponent) { throw new Error("InventoryComponent is undefined."); }
        this.inventoryComponent = inventoryComponent;
        this.actionIcons = new ActionIcons(scene, this.inventoryComponent, this.entityManager, combatSystem);
    }

    /**
     * Configures action icons based on the battle participants (bosses and/or minions).
     * The method identifies enemy types and initializes corresponding icons for the combat interface.
     *
     * @param {string | string[]} enemyIDs - A single enemy ID or an array of enemy IDs representing
     * the battle participants.
     */
    public initializeParticipantsIcons(enemyIDs: string | string[]): void {
        const enemies = Array.isArray(enemyIDs) ? enemyIDs : [enemyIDs];
        const bossID = enemies.find(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "boss";
        });

        const minionIDs = enemies.filter(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "minion";
        });

        if(bossID) { this.initializeActionIcons("boss", [bossID]); }
        if(minionIDs.length > 0) { this.initializeActionIcons("minion", minionIDs); }
    }

    /**
     * Initializes the action icons by setting up enemy details for the battle.
     * The `enemyType` and `enemyIDs` are passed to the `ActionIcons` instance
     * to configure the attack interface used in `AttackManager`.
     *
     * @param {"boss" | "minion"} enemyType - Specifies whether the enemies are bosses or minions.
     * This is used later in the `AttackManager` to determine how attack icons are displayed.
     * @param {string[]} enemyIDs - Array of IDs representing the enemies involved in the battle.
     * These IDs are used to link icons to specific enemies during combat.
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
     * Retrieves the player entity's ID from the entity manager.
     *
     * @returns {string} The ID of the player entity.
     */
    private getPlayerEntity(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");

        if(!playerEntity) { throw new Error("Player entity not found."); }
        return playerEntity.id;
    }

    /**
     * Activates the action icons interface, making it visible and enabling interaction.
     */
    public activateIcons(): void {
        if(!this.actionIcons) {
            console.error("ActionIcons is not initialized.");
            return;
        }
        this.actionIcons.activateIcons();
    }

    /**
     * Returns the `ActionIcons` instance for external access or testing.
     *
     * @returns {ActionIcons} The `ActionIcons` instance.
     */
    public getActionIcons(): ActionIcons {
        return this.actionIcons;
    }

}