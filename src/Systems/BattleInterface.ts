import { TopInterface } from "./BattleInterface/TopInterface.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { NameComponent } from "../Components/NameComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { MagicComponent } from "../Components/MagicComponent.ts";
import { EnemyTypeComponent } from "../Components/EnemyTypeComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { IDComponent } from "../Components/IDComponent.ts";

export class BattleInterface {
    private topInterface: TopInterface;
    private entityManager: EntityManager;

    constructor(scene: Phaser.Scene, entityManager: EntityManager) {
        this.topInterface = new TopInterface(scene);
        this.entityManager = entityManager;
    }

    /**
     * Initializes the participants of the battle interface.
     * Configures the player and enemy interfaces, including health, magic bars, and avatars.
     *
     * @param enemyIDs - A single enemy ID or an array of enemy IDs to initialize in the battle.
     */
    public initializeParticipantsInterface(enemyIDs: string | string[]): void {
        const enemies = Array.isArray(enemyIDs) ? enemyIDs : [enemyIDs];
        const playerEntityID = this.getPlayerEntity();

        this.initialize(playerEntityID, 50, 50, "milaAvatar", "player");

        const bossID = enemies.find(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "boss";
        });

        const minionIDs = enemies.filter(id => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "minion";
        });

        if(bossID) { this.initialize(bossID, 1680, 50, "leshyAvatar", "boss"); }
        if(minionIDs.length > 0) { this.initialize(null, 1680, 50, "umrunAvatar", "minion", minionIDs); }
    }

    /**
     * Initializes the interface for a specific participant in the battle.
     * Configures the UI based on the participant's type (player, boss, or minion)
     * and the associated components for health, magic, and name.
     *
     * @param entityID - The ID of the entity being initialized, or null for minions.
     * @param x - The x-coordinate for the UI position.
     * @param y - The y-coordinate for the UI position.
     * @param avatarKey - The key for the avatar texture.
     * @param type - The type of the participant ("player", "boss", or "minion").
     * @param entityIDs - Optional array of entity IDs for minions.
     */
    private initialize(
        entityID: string | null,
        x: number,
        y: number,
        avatarKey: string,
        type: "player" | "boss" | "minion",
        entityIDs?: string[]
    ): void {
        if(type === "player") {
            const nameComponent = this.entityManager.getComponent<NameComponent>(entityID!, ComponentID.NAME);
            const healthComponent = this.entityManager.getComponent<HealthComponent>(entityID!, ComponentID.HEALTH);
            const magicComponent = this.entityManager.getComponent<MagicComponent>(entityID!, ComponentID.MAGIC);

            if(!nameComponent || !healthComponent || !magicComponent) {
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
        } else if(type === "boss") {
            const nameComponent = this.entityManager.getComponent<NameComponent>(entityID!, ComponentID.NAME);
            const healthComponent = this.entityManager.getComponent<HealthComponent>(entityID!, ComponentID.HEALTH);
            const magicComponent = this.entityManager.getComponent<MagicComponent>(entityID!, ComponentID.MAGIC);

            if(!nameComponent || !healthComponent || !magicComponent) {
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
        } else if(type === "minion" && entityIDs) {
            const minions = entityIDs.map(id => {
                const nameComponent = this.entityManager.getComponent<NameComponent>(id, ComponentID.NAME);
                const healthComponent = this.entityManager.getComponent<HealthComponent>(id, ComponentID.HEALTH);

                if(!nameComponent || !healthComponent) {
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
     * Retrieves the player entity's ID.
     *
     * @returns The ID of the player entity.
     * @throws An error if the player entity cannot be found.
     */
    private getPlayerEntity(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");
        if(!playerEntity) { throw new Error("Player entity not found."); }

        return playerEntity.id;
    }

    /**
     * Disposes of all battle interface elements, removing them from the screen.
     */
    public dispose(): void {
        this.topInterface.clear();
    }

    /**
     * Updates the battle interface by disposing of the current one
     * and reinitializing it with the provided player and enemy entities.
     *
     * @param player - The player entity for reinitialization.
     * @param enemies - The enemy entities for reinitialization.
     */
    public update(player: Entity, enemies: Entity[]): void {
        this.dispose();
        this.initialize(player.id, 50, 50, "milaAvatar", "player");

        const boss = enemies.find(enemy => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(enemy.id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "boss";
        });

        const minions = enemies.filter(enemy => {
            const typeComponent = this.entityManager.getComponent<EnemyTypeComponent>(enemy.id, ComponentID.ENEMY_TYPE);
            return typeComponent?.enemyType === "minion";
        });

        if(boss) { this.initialize(this.getEntitiesID(boss), 1680, 50, "leshyAvatar", "boss"); }

        if(minions.length > 0) {
            const minionsIDs: string[] = [];
            this.populateMinionsIDs(minions, minionsIDs);
            this.initialize(null, 1680, 50, "umrunAvatar", "minion", minionsIDs);
        }
    }


    /**
     * Retrieves the ID of a specific entity.
     *
     * @param entity - The entity whose ID is to be retrieved.
     * @returns The ID of the specified entity.
     * @throws An error if the entity lacks an `IDComponent`.
     */
    private getEntitiesID(entity: Entity): string {
        const idComponent = entity.components.get(ComponentID.ID) as IDComponent | undefined;
        if(!idComponent) { throw new Error("No IDComponent found."); }

        return idComponent.id;
    }

    /**
     * Populates an array of minion IDs by extracting the IDs from the provided minion entities.
     *
     * @param minions - The array of minion entities to process.
     * @param minionsIDs - The array to store the extracted minion IDs.
     */
    private populateMinionsIDs(minions: Entity[], minionsIDs: string[]): void {
        minions.forEach((minion: Entity) => {
            try {
                const id: string = this.getEntitiesID(minion);
                minionsIDs.push(id);
            } catch(error) {
                if(error instanceof Error) {
                    console.error(`Error extracting ID for a minion: ${error.message}`);
                } else {
                    console.error("Unknown error occurred while extracting ID for a minion.");
                }
            }
        });
    }
}