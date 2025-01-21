import { BattleAnimationManager } from "./BattleInterface/BattleAnimationManager.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { AnimationFrames } from "../Constants/AnimationFrames.ts";
import {EnemyTypeComponent} from "../Components/EnemyTypeComponent.ts";


export class BattleAnimationSystem {
    private battleAnimationManager: BattleAnimationManager;
    private entityManager: EntityManager;
    private originalDepths: Map<string, number> = new Map();


    /**
     * Инициализация системы битвы.
     * @param {EntityManager} entityManager - Менеджер сущностей.
     */
    constructor(entityManager: EntityManager) {
        this.battleAnimationManager = new BattleAnimationManager();
        this.entityManager = entityManager;
    }

    /**
     * Retrieves the sprite for a given entity ID.
     */
    private getSprite(entityID: string): Phaser.GameObjects.Sprite {
        const spriteComponent = this.entityManager.getComponent<SpriteComponent>(entityID, ComponentID.SPRITE);
        if(!spriteComponent) {
            throw new Error(`SpriteComponent not found for entity ID: ${entityID}`);
        }
        return spriteComponent.sprite;  // <-- теперь тут будет ТЁМНЫЙ спрайт
    }

    /**
     * Retrieves animation data for a character and action type.
     */
    private getAnimationData(characterKey: string, actionType: string): { key: string; start: number; end: number } {
        const animationData = AnimationFrames[characterKey]?.[actionType];
        if(!animationData) {
            throw new Error(`Animation data not found for character "${characterKey}" and action "${actionType}".`);
        }
        return animationData;
    }

    private getPlayerEntityID(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE]) // Получаем все сущности с компонентом TYPE
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player"); // Проверяем тип сущности

        if(!playerEntity) {
            throw new Error("Player entity not found.");
        }

        return playerEntity.id; // Возвращаем строковый ID
    }


    public milaMoveToAttack(enemyID: string): void {
        const milaEntityID = this.getPlayerEntityID();
        const characterKey = "Mila";
        const duration = 1500;
        const idleKey = "mila_startPosition";

        const sprite = this.getSprite(milaEntityID);
        const positionComponent = this.entityManager.getComponent<PositionComponent>(milaEntityID, ComponentID.POSITION);
        const attackPoint = this.calculateAttackPoint(milaEntityID, enemyID);

        if(!positionComponent) {
            throw new Error("Required components for attack animation were not found.");
        }

        this.moveTargetToLowerLayer(milaEntityID, enemyID);

        //console.log("Mila Entity ID:", milaEntityID);
        //console.log("Enemy Entity ID:", enemyID);
       // console.log("Sprite:", sprite);
        //console.log("PositionComponent:", positionComponent);

        this.battleAnimationManager.moveToAttackPoint(
            sprite,
            { x: attackPoint.x, y: attackPoint.y },
            { x: positionComponent.x, y: positionComponent.y },
            this.getAnimationData(characterKey, "walk"),
            duration,
            idleKey
        );

        // TODO: Implement key press functionality here in the future

        sprite.scene.time.delayedCall(2000, () => {

            // Анимация атаки
            this.battleAnimationManager.playStaticAnimation(
                sprite,
                this.getAnimationData(characterKey, "attack")
            );

            sprite.scene.time.delayedCall(2000, () => {
                this.battleAnimationManager.returnToStartPoint(
                    sprite,
                    { x: positionComponent.x, y: positionComponent.y },
                    { x: sprite.x, y: sprite.y },
                    this.getAnimationData(characterKey, "walk"),
                    1500,
                    idleKey
                );
            });

            sprite.scene.time.delayedCall(4000, () => {
                this.resetTargetAndAttackerLayers(milaEntityID, enemyID);
            });
        });


    }

    public enemyMoveToAttack(enemyID: string): void {
        const milaEntityID = this.getPlayerEntityID();
        const enemyTypeComponent = this.entityManager.getComponent<EnemyTypeComponent>(enemyID, ComponentID.ENEMY_TYPE);

        if(!enemyTypeComponent) {
            throw new Error("EnemyTypeComponent not found for entity ID: ${enemyID}");
        }

        const enemyType = enemyTypeComponent.enemyType;

        let characterKey: string;
        let idleKey: string;

        switch (enemyType) {
            case "boss":
                characterKey = "Leshy";
                idleKey = "leshy_startPosition";
                break;

            case "minion":{
                characterKey = "Umrun";
                const spriteComponent = this.entityManager.getComponent<SpriteComponent>(enemyID, ComponentID.SPRITE);
                if(!spriteComponent) {
                    throw new Error(`SpriteComponent not found for minion ID: ${enemyID}`);
                }
                idleKey = spriteComponent.sprite.texture.key; // Используем уникальный ключ текстуры
                break;
            }


            default:
                throw new Error("Unknown enemy type: ${enemyType}");
        }

        const duration = 1500;
        const sprite = this.getSprite(enemyID);
        const milaPositionComponent = this.entityManager
            .getComponent<PositionComponent>(milaEntityID, ComponentID.POSITION);
        const enemyPositionComponent = this.entityManager
            .getComponent<PositionComponent>(enemyID, ComponentID.POSITION);

        if(!milaPositionComponent || !enemyPositionComponent) {
            throw new Error("Required components for attack animation were not found.");
        }

        this.moveTargetToLowerLayer(enemyID, milaEntityID);

        const attackPoint = this.calculateAttackPoint(enemyID, milaEntityID);

        this.battleAnimationManager.moveToAttackPoint(
            sprite,
            { x: attackPoint.x, y: attackPoint.y },
            { x: enemyPositionComponent.x, y: enemyPositionComponent.y },
            this.getAnimationData(characterKey, "walk"),
            duration,
            idleKey
        );

        // TODO: Implement key press functionality here in the future (if required)

        sprite.scene.time.delayedCall(2000, () => {

           // console.log("Mila pre-defense");
            // Анимация защиты для Милы
            sprite.scene.time.delayedCall(200, () => {
                //console.log("Mila defense");
                this.milaProtection();
            });


            // Анимация атаки врага
            this.battleAnimationManager.playStaticAnimation(
                sprite,
                this.getAnimationData(characterKey, "attack"),
                20
            );
            //console.log("atack");

            sprite.scene.time.delayedCall(2000, () => {
                //console.log("go back");
                // Возвращение врага на исходную позицию
                this.battleAnimationManager.returnToStartPoint(
                    sprite,
                    { x: enemyPositionComponent.x, y: enemyPositionComponent.y },
                    { x: sprite.x, y: sprite.y },
                    this.getAnimationData(characterKey, "walk"),
                    1500,
                    idleKey
                );
            });
            sprite.scene.time.delayedCall(4000, () => {
                //console.log("i sleep");
                this.resetTargetAndAttackerLayers(enemyID, milaEntityID);
            });
        });
    }

    public milaCastRoots(): void {
        const milaEntityID = this.getPlayerEntityID();
        const sprite = this.getSprite(milaEntityID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Mila", "root")
        );
    }

    public milaProtection(): void {
        const milaEntityID = this.getPlayerEntityID();
        const sprite = this.getSprite(milaEntityID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Mila", "protection"),
            15
        );
    }

    public leshyCastMagic(enemyID: string): void {
        const sprite = this.getSprite(enemyID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Leshy", "magic")

        );

        const rootDuration = 1000;
        sprite.scene.time.delayedCall(rootDuration, () => this.milaCastRoots());
    }

    public calculateAttackPoint(
        attackerID: string,
        targetID: string
    ): { x: number; y: number } {
        const position = this.entityManager.getComponent<PositionComponent>(targetID, ComponentID.POSITION);
        if(!position) {
            throw new Error(`PositionComponent not found for enemy ID: ${targetID}`);
        }

        const offsetX = this.getOffsetByEntityType(attackerID, targetID).x;

        return {
            x: position.x + offsetX,
            y: position.y,
        };
    }


    private getOffsetByEntityType(attackerID: string, targetID: string): { x: number; y: number } {
        const typeComponent = this.entityManager.getComponent<string>(attackerID, ComponentID.TYPE);
        if(!typeComponent) {
            throw new Error(`TypeComponent not found for entity ID: ${attackerID}`);
        }

        if(typeComponent === "player") {
            const enemyTypeComponent = this.entityManager.getComponent<EnemyTypeComponent>(targetID, ComponentID.ENEMY_TYPE);

            if(!enemyTypeComponent) {
                throw new Error(`EnemyTypeComponent not found for entity ID: ${targetID}`);
            }
            const enemyType = enemyTypeComponent.enemyType;

            switch (enemyType) {
                case "boss":
                    return { x: -350, y: 0 };
                case "minion":
                    return { x: -250, y: 0 };
                default:
                    throw new Error(`Unknown enemy type: ${enemyType}`);
            }
        }

        if(typeComponent === "enemy") {
            const enemyTypeComponent = this.entityManager.getComponent<EnemyTypeComponent>(attackerID, ComponentID.ENEMY_TYPE);
            if(!enemyTypeComponent) {
                throw new Error(`EnemyTypeComponent not found for entity ID: ${attackerID}`);
            }
            const enemyType = enemyTypeComponent.enemyType;

            switch (enemyType) {
                case "boss":
                    return { x: 430, y: 0 };
                case "minion":
                    return { x: 300, y: 0 };
                default:
                    throw new Error(`Unknown enemy type: ${enemyType}`);
            }
        }

        throw new Error(`Unsupported entity type: ${typeComponent}`);
    }

    public moveTargetToLowerLayer(attackerID: string, targetID: string): void {
        const targetSprite = this.entityManager.getComponent<SpriteComponent>(targetID, ComponentID.SPRITE)?.sprite;
        const attackerSprite = this.entityManager.getComponent<SpriteComponent>(attackerID, ComponentID.SPRITE)?.sprite;

        if(!targetSprite || !attackerSprite) {
            console.error(`Sprite not found for target ID: ${targetID} or attacker ID: ${attackerID}`);
            return;
        }

        // Сохраняем начальные слои, если их ещё нет в originalDepths
        if(!this.originalDepths.has(targetID)) {
            this.originalDepths.set(targetID, targetSprite.depth ?? 0);
        }
        if(!this.originalDepths.has(attackerID)) {
            this.originalDepths.set(attackerID, attackerSprite.depth ?? 0);
        }

        const attackerDepth = attackerSprite.depth ?? 0;

        // Устанавливаем цель на слой ниже атакующего
        const newTargetDepth = Math.max(attackerDepth - 1, 0);
        targetSprite.setDepth(newTargetDepth);

        //console.log(`Target ${targetID} moved to depth: ${newTargetDepth}`);
        //console.log(`Attacker ${attackerID} remains at depth: ${attackerDepth}`);
    }

    public resetTargetAndAttackerLayers(attackerID: string, targetID: string): void {
        const targetSprite = this.entityManager.getComponent<SpriteComponent>(targetID, ComponentID.SPRITE)?.sprite;
        const attackerSprite = this.entityManager.getComponent<SpriteComponent>(attackerID, ComponentID.SPRITE)?.sprite;

        if(!targetSprite || !attackerSprite) {
            //console.error(`Sprite not found for target ID: ${targetID} or attacker ID: ${attackerID}`);
            return;
        }

        const initialTargetDepth = this.originalDepths.get(targetID);
        const initialAttackerDepth = this.originalDepths.get(attackerID);

        if(initialTargetDepth !== undefined) {
            targetSprite.setDepth(initialTargetDepth);
            //console.log(`Target ${targetID} restored to initial depth: ${initialTargetDepth}`);
        } else {
            //console.warn(`No initial depth found for target ID: ${targetID}`);
        }

        if(initialAttackerDepth !== undefined) {
            attackerSprite.setDepth(initialAttackerDepth);
            //console.log(`Attacker ${attackerID} restored to initial depth: ${initialAttackerDepth}`);
        } else {
            //console.warn(`No initial depth found for attacker ID: ${attackerID}`);
        }
    }
}