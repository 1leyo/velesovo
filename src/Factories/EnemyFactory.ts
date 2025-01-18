import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { DarkWorldScene } from "../Scenes/DarkWorldScene.ts";
import combatLevels from "../JSON/combat_levels.json";
import enemyData from "../JSON/enemies.json";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
//import { Constants } from "../Constants/Constants.ts";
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

    private makeEnemyEntity(enemyType2: string): void {
        enemyData.enemies.forEach((enemy) => {
            if(enemy.key === enemyType2) {
                const entityID = this.entityManager.addEntity();

                const sprite = this.scene.add.sprite(
                    enemy.x, // Координата X из JSON
                    enemy.y, // Координата Y из JSON
                    enemyType2
                );

                // Убедитесь, что координаты корректны
                if (sprite.x !== enemy.x || sprite.y !== enemy.y) {
                    console.warn(`Sprite coordinates (${sprite.x}, ${sprite.y}) do not match JSON data (${enemy.x}, ${enemy.y})`);
                }

                // Устанавливаем глубину
                if(enemy.enemyType === "boss") {
                    sprite.setDepth(5); // Босс на слое выше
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

                //console.log(`PositionComponent initialized with: (${positionComponent.x}, ${positionComponent.y})`);
                //console.log(`Sprite created at: (${sprite.x}, ${sprite.y})`);


            }
        });
    }
}