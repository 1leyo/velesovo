import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { DarkWorldScene } from "../Scenes/DarkWorldScene.ts";
import combatLevels from "../JSON/combat_levels.json";
import enemyData from "../JSON/enemies.json";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Constants } from "../Constants/Constants.ts";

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

        enemyTypes.forEach((enemyType: string) => {
            this.makeEnemyEntity(enemyType);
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

    private makeEnemyEntity(enemyType: string): void {
        enemyData.enemies.forEach((enemy) => {
            if(enemy.key === enemyType) {
                const entityID = this.entityManager.addEntity();

                const healthComponent = new HealthComponent(enemy.maxHealth);

                const sprite = this.scene.matter.add.sprite(
                    Constants.DARK_WORLD_ENEMY_COORDINATES.X,
                    Constants.DARK_WORLD_ENEMY_COORDINATES.Y,
                    enemyType
                );
                const spriteComponent = new SpriteComponent(sprite);

                this.entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
                this.entityManager.addComponent(entityID, ComponentID.HEALTH, healthComponent);
            }
        });
    }
}