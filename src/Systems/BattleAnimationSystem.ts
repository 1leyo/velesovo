import { BattleAnimationManager } from "./BattleInterface/BattleAnimationManager.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { AnimationFrames } from "../Constants/AnimationFrames.ts";
import { EnemyTypeComponent } from "../Components/EnemyTypeComponent.ts";


export class BattleAnimationSystem {
    private battleAnimationManager: BattleAnimationManager;
    private entityManager: EntityManager;
    private originalDepths: Map<string, number> = new Map();

    constructor(entityManager: EntityManager) {
        this.battleAnimationManager = new BattleAnimationManager();
        this.entityManager = entityManager;
    }

    /**
     * Retrieves the sprite associated with the given entity ID.
     *
     * @param {string} entityID - The ID of the entity whose sprite is to be retrieved.
     * @returns {Phaser.GameObjects.Sprite} The sprite object of the entity.
     * @throws {Error} If the entity does not have a `SpriteComponent`.
     */
    private getSprite(entityID: string): Phaser.GameObjects.Sprite {
        const spriteComponent = this.entityManager.getComponent<SpriteComponent>(entityID, ComponentID.SPRITE);
        if(!spriteComponent) {
            throw new Error(`SpriteComponent not found for entity ID: ${entityID}`);
        }
        return spriteComponent.sprite;
    }

    /**
     * Retrieves animation data for the specified character and action type.
     *
     * @param {string} characterKey - The key representing the character (e.g., "Mila", "Leshy").
     * @param {string} actionType - The type of action (e.g., "walk", "attack", "magic").
     * @returns {{ key: string; start: number; end: number }} The animation data for the character and action.
     * @throws {Error} If no animation data is found for the character and action.
     */
    private getAnimationData(characterKey: string, actionType: string): { key: string; start: number; end: number } {
        const animationData = AnimationFrames[characterKey]?.[actionType];
        if(!animationData) {
            throw new Error(`Animation data not found for character "${characterKey}" and action "${actionType}".`);
        }
        return animationData;
    }

    /**
     * Retrieves the player entity ID.
     *
     * @returns {string} The ID of the player entity.
     * @throws {Error} If the player entity cannot be found.
     */
    private getPlayerEntityID(): string {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");
        if(!playerEntity) { throw new Error("Player entity not found."); }

        return playerEntity.id;
    }

    /**
     * Animates Mila moving to attack a specific enemy and returning to her position.
     * Mila moves to a calculated attack point based on the enemy's position and performs an attack animation.
     * After the attack, Mila returns to her starting position, and the sprite layers are reset.
     *
     * @param {string} enemyID - The ID of the enemy Mila attacks.
     */
    public milaMoveToAttack(enemyID: string): void {
        const milaEntityID = this.getPlayerEntityID();
        const characterKey = "Mila";
        const duration = 1500;
        const idleKey = "mila_startPosition";

        const sprite = this.getSprite(milaEntityID);
        const positionComponent = this.entityManager
            .getComponent<PositionComponent>(milaEntityID, ComponentID.POSITION);
        const attackPoint = this.calculateAttackPoint(milaEntityID, enemyID);

        if(!positionComponent) { throw new Error("Required components for attack animation were not found."); }
        this.moveTargetToLowerLayer(milaEntityID, enemyID);

        this.battleAnimationManager.moveToAttackPoint(
            sprite,
            { x: attackPoint.x, y: attackPoint.y },
            { x: positionComponent.x, y: positionComponent.y },
            this.getAnimationData(characterKey, "walk"),
            duration,
            idleKey
        );

        sprite.scene.time.delayedCall(2000, () => {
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

    /**
     * Animates an enemy moving to attack Mila and returning to its original position.
     * The enemy moves to a calculated attack point, which is determined based on Mila's current position.
     * During the attack sequence, Mila's defense animation is triggered, symbolizing her protection from the attack.
     * After the attack is completed, the enemy returns to its starting position.
     *
     * @param {string} enemyID - The ID of the enemy performing the attack.
     */
    public enemyMoveToAttack(enemyID: string): void {
        const milaEntityID = this.getPlayerEntityID();
        const { characterKey, idleKey } = this.getEnemyAnimationData(enemyID);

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

        sprite.scene.time.delayedCall(2000, () => {
            sprite.scene.time.delayedCall(200, () => { this.milaProtection(); });

            this.battleAnimationManager.playStaticAnimation(
                sprite,
                this.getAnimationData(characterKey, "attack"),
                20
            );

            sprite.scene.time.delayedCall(1500, () => {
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
                this.resetTargetAndAttackerLayers(enemyID, milaEntityID);
            });
        });
    }

    /**
     * Retrieves animation data specific to an enemy entity.
     *
     * @param {string} enemyID - The ID of the enemy entity.
     * @returns {{ characterKey: string; idleKey: string }} The animation and idle keys for the enemy.
     */
    private getEnemyAnimationData(enemyID: string): { characterKey: string; idleKey: string } {
        const enemyTypeComponent = this.entityManager.getComponent<EnemyTypeComponent>(enemyID, ComponentID.ENEMY_TYPE);
        if(!enemyTypeComponent) { throw new Error(`EnemyTypeComponent not found for entity ID: ${enemyID}`); }
        const enemyType = enemyTypeComponent.enemyType;

        switch (enemyType) {
            case "boss":
                return {
                    characterKey: "Leshy",
                    idleKey: "leshy_startPosition",
                };

            case "minion": {
                const spriteComponent = this.entityManager.getComponent<SpriteComponent>(enemyID, ComponentID.SPRITE);
                if(!spriteComponent) { throw new Error(`SpriteComponent not found for minion ID: ${enemyID}`); }
                return {
                    characterKey: "Umrun",
                    idleKey: spriteComponent.sprite.texture.key,
                };
            }

            default:
                throw new Error(`Unknown enemy type: ${enemyType}`);
        }
    }

    /**
     * Animates Mila casting her root ability.
     * Plays a static animation of Mila performing a special root action.
     */
    public milaCastRoots(): void {
        const milaEntityID = this.getPlayerEntityID();
        const sprite = this.getSprite(milaEntityID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Mila", "root")
        );
    }

    /**
     * Animates Mila's protection ability.
     * Plays a static animation symbolizing Mila's defensive maneuver.
     * Typically triggered during enemy attacks.
     */
    public milaProtection(): void {
        const milaEntityID = this.getPlayerEntityID();
        const sprite = this.getSprite(milaEntityID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Mila", "protection"),
            15
        );
    }

    /**
     * Animates Leshy casting a magic ability.
     * Leshy's magic attack triggers a root effect for Mila, visually demonstrating its impact.
     *
     * @param {string} enemyID - The ID of Leshy performing the magic ability.
     */
    public leshyCastMagic(enemyID: string): void {
        const sprite = this.getSprite(enemyID);

        this.battleAnimationManager.playStaticAnimation(
            sprite,
            this.getAnimationData("Leshy", "magic")

        );

        const rootDuration = 1000;
        sprite.scene.time.delayedCall(rootDuration, () => this.milaCastRoots());
    }

    /**
     * Calculates the attack point for an attacker relative to the target's position.
     * Adds an offset to the target's position based on the types of the attacker and target.
     *
     * @param {string} attackerID - The ID of the attacking entity.
     * @param {string} targetID - The ID of the target entity.
     * @returns {{ x: number; y: number }} The calculated attack point.
     */
    public calculateAttackPoint(
        attackerID: string,
        targetID: string
    ): { x: number; y: number } {
        const position = this.entityManager.getComponent<PositionComponent>(targetID, ComponentID.POSITION);
        if(!position) { throw new Error(`PositionComponent not found for enemy ID: ${targetID}`); }
        const offsetX = this.getOffsetByEntityType(attackerID, targetID).x;

        return {
            x: position.x + offsetX,
            y: position.y,
        };
    }

    /**
     * Determines the offset for positioning during attacks based on entity types.
     * Returns specific offsets for players attacking bosses or minions, and vice versa.
     *
     * @param {string} attackerID - The ID of the attacking entity.
     * @param {string} targetID - The ID of the target entity.
     * @returns {{ x: number; y: number }} The offset values for the attack.
     */
    private getOffsetByEntityType(attackerID: string, targetID: string): { x: number; y: number } {
        const typeComponent = this.entityManager.getComponent<string>(attackerID, ComponentID.TYPE);
        if(!typeComponent) { throw new Error(`TypeComponent not found for entity ID: ${attackerID}`); }

        if(typeComponent === "player") {
            const enemyTypeComponent = this.entityManager
                .getComponent<EnemyTypeComponent>(targetID, ComponentID.ENEMY_TYPE);
            if(!enemyTypeComponent) { throw new Error(`EnemyTypeComponent not found for entity ID: ${targetID}`); }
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
            const enemyTypeComponent = this.entityManager
                .getComponent<EnemyTypeComponent>(attackerID, ComponentID.ENEMY_TYPE);
            if(!enemyTypeComponent) { throw new Error(`EnemyTypeComponent not found for entity ID: ${attackerID}`); }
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

    /**
     * Lowers the depth (layering) of the target sprite during an attack animation.
     * Ensures proper rendering order, making the attacker appear above the target.
     * Saves the original depth values for restoration later.
     *
     * @param {string} attackerID - The ID of the attacking entity.
     * @param {string} targetID - The ID of the target entity.
     */
    public moveTargetToLowerLayer(attackerID: string, targetID: string): void {
        const targetSprite = this.entityManager.getComponent<SpriteComponent>(targetID, ComponentID.SPRITE)?.sprite;
        const attackerSprite = this.entityManager.getComponent<SpriteComponent>(attackerID, ComponentID.SPRITE)?.sprite;

        if(!targetSprite || !attackerSprite) {
            console.error(`Sprite not found for target ID: ${targetID} or attacker ID: ${attackerID}`);
            return;
        }

        if(!this.originalDepths.has(targetID)) {
            this.originalDepths.set(targetID, targetSprite.depth ?? 0);
        }
        if(!this.originalDepths.has(attackerID)) {
            this.originalDepths.set(attackerID, attackerSprite.depth ?? 0);
        }

        const attackerDepth = attackerSprite.depth ?? 0;
        const newTargetDepth = Math.max(attackerDepth - 1, 0);
        targetSprite.setDepth(newTargetDepth);
    }

    /**
     * Restores the original depth (layering) of the target and attacker sprites.
     * Ensures that sprites return to their default rendering order after the animation.
     *
     * @param {string} attackerID - The ID of the attacking entity.
     * @param {string} targetID - The ID of the target entity.
     */
    public resetTargetAndAttackerLayers(attackerID: string, targetID: string): void {
        const targetSprite = this.entityManager.getComponent<SpriteComponent>(targetID, ComponentID.SPRITE)?.sprite;
        const attackerSprite = this.entityManager.getComponent<SpriteComponent>(attackerID, ComponentID.SPRITE)?.sprite;
        if(!targetSprite || !attackerSprite) { return; }

        const initialTargetDepth = this.originalDepths.get(targetID);
        const initialAttackerDepth = this.originalDepths.get(attackerID);

        if(initialTargetDepth !== undefined) { targetSprite.setDepth(initialTargetDepth); }
        if(initialAttackerDepth !== undefined) { attackerSprite.setDepth(initialAttackerDepth); }
    }
}