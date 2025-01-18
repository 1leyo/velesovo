import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
//import { IDComponent } from "../../Components/IDComponent.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";
import {NameComponent} from "../../Components/NameComponent.ts";
import {EnemyTypeComponent} from "../../Components/EnemyTypeComponent.ts";

export class EnemyInformationRenderSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private enemies: Entity[];

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.enemies = [];
    }

    public create(): void {
        this.initializeEnemyEntities();
        this.displayEnemyNumbers();
    }

    private initializeEnemyEntities(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.HEALTH,
            ComponentID.ID,
            ComponentID.POSITION
        ]);

        if(validEntities.length <= 0) { throw new Error("No enemy entities found."); }

        this.enemies = validEntities;
    }

    private displayEnemyNumbers(): void {
        this.enemies.forEach((enemy) => {
            this.displaySingleEnemyNumber(enemy);
        });
    }

    private displaySingleEnemyNumber(enemy: Entity): void {
        const nameComponent = enemy.components.get(ComponentID.NAME) as NameComponent | undefined;
        if (!nameComponent) {
            throw new Error("No NameComponent found.");
        }

        const positionComponent = enemy.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if (!positionComponent) {
            throw new Error("No PositionComponent found.");
        }

        const enemyTypeComponent = enemy.components.get(ComponentID.ENEMY_TYPE) as EnemyTypeComponent | undefined;
        if (!enemyTypeComponent) {
            throw new Error("No EnemyTypeComponent found.");
        }

        const enemyName = nameComponent.name; // Получаем имя врага
        const enemyType = enemyTypeComponent.enemyType; // Получаем тип врага
        const verticalOffset = enemyType === "boss" ? -400 : -70;

        this.scene.add.text(
            positionComponent.x,
            positionComponent.y + verticalOffset,
            enemyName,
            {
                font: "20px Deutsch", // Устанавливаем размер и шрифт
                color: "#ffffff", // Устанавливаем цвет текста
                //stroke: "#000000", // Устанавливаем цвет обводки
                //strokeThickness: 2, // Толщина обводки
                align: "center" // Выравнивание текста
            }
        ).setOrigin(0.5); // Центруем текст относительно координат
    }
}