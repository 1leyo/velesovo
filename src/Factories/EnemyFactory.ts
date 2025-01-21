import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { DarkWorldScene } from "../Scenes/DarkWorldScene.ts";
import combatLevels from "../JSON/combat_levels.json";
import enemyData from "../JSON/enemies.json";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { AttackDamageComponent } from "../Components/AttackDamageComponent.ts";
import {NameComponent} from "../Components/NameComponent.ts";
import {MagicComponent} from "../Components/MagicComponent.ts";
import {EnemyTypeComponent} from "../Components/EnemyTypeComponent.ts";

export class EnemyFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private readonly levelID: string;

    constructor(entityManager: EntityManager, scene: DarkWorldScene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.levelID = scene.getLevelID();
    }

    /**
     * Creates enemy entities for the current level.
     * Retrieves enemy types for the level and generates their corresponding entities.
     */
    public create(): void {
        const enemyTypes = this.getEnemyTypes();

        enemyTypes.forEach((enemyType: string) => {
            this.makeEnemyEntity(enemyType);
        });
    }

    /**
     * Retrieves the enemy types associated with the current level.
     *
     * @returns {string[]} An array of enemy type identifiers for the level.
     */
    private getEnemyTypes(): string[] {
        let result: string[] = [];

        combatLevels.levels.forEach((combatLevel) => {
            if(combatLevel.id === this.levelID) {
                result = combatLevel.enemies;
            }
        });

        return result;
    }

    /**
     * Creates an enemy entity of the specified type and adds it to the entity manager.
     *
     * @param {string} enemyType2 - The type identifier for the enemy to be created.
     */
    private makeEnemyEntity(enemyType2: string): void {
        enemyData.enemies.forEach((enemy) => {
            if(enemy.key === enemyType2) {
                const entityID = this.entityManager.addEntity();

                const sprite = this.scene.add.sprite(
                    enemy.x,
                    enemy.y,
                    enemyType2
                );

                if(sprite.x !== enemy.x || sprite.y !== enemy.y) {
                    console.warn(`Sprite coordinates (${sprite.x}, ${sprite.y}) do not match JSON data (${enemy.x}, ${enemy.y})`);
                }

                if(enemy.enemyType === "boss") {
                    sprite.setDepth(5);
                } else if(enemy.enemyType === "minion") {
                    const minionDepth = this.entityManager
                        .getEntitiesWithComponents([ComponentID.ENEMY_TYPE]).length + 2;
                    sprite.setDepth(minionDepth);
                }

                const spriteComponent = new SpriteComponent(sprite);
                const idComponent = new IDComponent(entityID);
                const positionComponent = new PositionComponent(sprite.x, sprite.y);
                const attackDamageComponent = new AttackDamageComponent(enemy.attackDamage);

                this.entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
                this.entityManager.addComponent(entityID, ComponentID.HEALTH, new HealthComponent(enemy.maxHealth));
                this.entityManager.addComponent(entityID, ComponentID.ID, idComponent);
                this.entityManager.addComponent(entityID, ComponentID.POSITION, positionComponent);
                this.entityManager.addComponent(entityID, ComponentID.ATTACK_DAMAGE, attackDamageComponent);
                this.entityManager.addComponent(entityID, ComponentID.TYPE, "enemy");
                this.entityManager.addComponent(entityID, ComponentID.NAME,
                    new NameComponent(enemy.name));
                this.entityManager.addComponent(entityID, ComponentID.MAGIC,
                    new MagicComponent(enemy.hasMagic, enemy.maxMagic || 0));
                this.entityManager.addComponent(entityID, ComponentID.ENEMY_TYPE,
                    new EnemyTypeComponent(enemy.enemyType as "minion" | "boss"));
            }
        });
    }
}