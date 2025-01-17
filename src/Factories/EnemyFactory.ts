import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { DarkWorldScene } from "../Scenes/DarkWorldScene.ts";
import combatLevels from "../JSON/combat_levels.json";
import enemyData from "../JSON/enemies.json";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Constants } from "../Constants/Constants.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { AttackDamageComponent } from "../Components/AttackDamageComponent.ts";

export class EnemyFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private readonly levelID: string;

    constructor(entityManager: EntityManager, scene: DarkWorldScene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.levelID = scene.getLevelID();
    }

    public create(): void {
        const enemyTypes = this.getEnemyTypes();

        enemyTypes.forEach((enemyType: string, index: number) => {
            this.makeEnemyEntity(enemyType, index);
        });
    }

    private getEnemyTypes(): string[] {
        let result: string[] = [];

        combatLevels.levels.forEach((combatLevel) => {
            if(combatLevel.id === this.levelID) {
                result = combatLevel.enemies;
            }
        });

        return result;
    }

    private makeEnemyEntity(enemyType: string, index: number): void {
        enemyData.enemies.forEach((enemy) => {
            if(enemy.key === enemyType) {
                const entityID = this.entityManager.addEntity();

                const healthComponent = new HealthComponent(enemy.maxHealth);

                const horizontalOffset = 200 * index;

                const sprite = this.scene.matter.add.sprite(
                    Constants.DARK_WORLD_ENEMY_COORDINATES.X + horizontalOffset,
                    Constants.DARK_WORLD_ENEMY_COORDINATES.Y,
                    enemyType
                );

                const spriteComponent = new SpriteComponent(sprite);

                const idComponent = new IDComponent(`${index + 1}`);

                const positionComponent = new PositionComponent(sprite.x, sprite.y);

                const attackDamageComponent = new AttackDamageComponent(enemy.attackDamage);

                this.entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
                this.entityManager.addComponent(entityID, ComponentID.HEALTH, healthComponent);
                this.entityManager.addComponent(entityID, ComponentID.ID, idComponent);
                this.entityManager.addComponent(entityID, ComponentID.POSITION, positionComponent);
                this.entityManager.addComponent(entityID, ComponentID.ATTACK_DAMAGE, attackDamageComponent);
                this.entityManager.addComponent(entityID, ComponentID.TYPE, "enemy");
            }
        });
    }
}