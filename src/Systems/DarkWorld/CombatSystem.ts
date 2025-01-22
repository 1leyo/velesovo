import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { HealthComponent } from "../../Components/HealthComponent.ts";
import { AttackDamageComponent } from "../../Components/AttackDamageComponent.ts";
import { CombatEvents } from "../../Constants/CombatEvents.ts";
import { PlayerAttackData } from "../../Data/PlayerAttackData.ts";
import { IDComponent } from "../../Components/IDComponent.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { StateManager } from "../../StateStorage/StateManager.ts";
import { Combat } from "../../Constants/Combat.ts";
import { InputComponent } from "../../Components/InputComponent.ts";
import Text = Phaser.GameObjects.Text;
import { BattleAnimationSystem } from "../BattleAnimationSystem.ts";
import {BattleInterface} from "../BattleInterface.ts";
import {ActionIconsManager} from "../ActionIconsManager.ts";
import {StatusComponent} from "../../Components/StatusComponent.ts";
import {HealthSystem} from "./HealthSystem.ts";


export class CombatSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private player: Entity;
    private enemies: Entity[];
    private playerAlive: boolean;
    private enemiesAlive: boolean;
    private gameOver: boolean;
    private combatRunning: boolean;
    private reactionKeyVisible: boolean;
    private reactionKeyHit: boolean;
    private currentBlockValue: number = 1;
    private battleAnimationSystem: BattleAnimationSystem;
    private battleInterface: BattleInterface;
    private actionIconsManager: ActionIconsManager;
    private defenseMultiplier: number;
    private healthSystem: HealthSystem;
    private selectedEnemyID: string = "";
    private playerBaseDamage: number = 0;

    constructor(
        entityManager: EntityManager,
        scene: Phaser.Scene, player:
            Entity, enemies: Entity[],
        enemyIDs: string | string[]
    ) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.playerAlive = true;
        this.enemiesAlive = true;
        this.combatRunning = true;
        this.gameOver = !this.playerAlive && !this.enemiesAlive;
        this.reactionKeyVisible = false;
        this.reactionKeyHit = false;
        this.player = player;
        this.enemies = enemies;
        this.battleAnimationSystem = new BattleAnimationSystem(entityManager);
        this.battleInterface = new BattleInterface(this.scene, this.entityManager);
        this.battleInterface.initializeParticipantsInterface(enemyIDs);
        this.healthSystem = new HealthSystem();
        this.actionIconsManager = new ActionIconsManager(this.scene, this.entityManager, this);
        this.defenseMultiplier = 1;
    }

    public create(): void {
        const enemyIDs = this.getEnemyIDs();
        this.actionIconsManager.initializeParticipantsIcons(enemyIDs);

        this.scene.events.on(CombatEvents.ROUND_START, () => {
            this.actionIconsManager.activateIcons();
            this.resetDefenseMultiplier();
        });

        this.scene.events.on(
            CombatEvents.ATTACK_SELECTED,
            (data: { enemyID: string; baseDamage: number }) => {
                this.selectedEnemyID = data.enemyID;
                this.playerBaseDamage = data.baseDamage;

                this.scene.events.emit(CombatEvents.TRIGGER_REACTION_KEY);
            }
        );

        this.scene.events.on(CombatEvents.PLAYER_ATTACKS, (data: PlayerAttackData) => {
            if(!this.combatRunning || this.gameOver) { return; }

            this.executePlayerAttack(data);
            this.scene.time.delayedCall(2500, () => {
                this.battleInterface.update(this.player, this.enemies);
            }, [], this);
            this.scene.time.delayedCall(6500, () => {
                this.scene.events.emit(CombatEvents.ENEMY_ATTACK_START);
            }, [], this);
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACK_START, () => {
            if(!this.combatRunning) { return; }
            this.makeEnemiesAttack();
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACKS, (attackDamage: number) => {
            if(this.gameOver) { return; }
            this.executeEnemyAttack(attackDamage);
        });

        this.scene.events.on(CombatEvents.ROUND_OVER, () => {
            if(!this.gameOver && this.combatRunning) {
                this.scene.events.emit(CombatEvents.ROUND_START);
            }
            if(this.gameOver) {
                this.handleGameOver();
            }
        });

        this.scene.events.on(CombatEvents.TRIGGER_REACTION_KEY, () => {
            this.onTriggerReactionKey();
        });
        this.scene.events.on(
            CombatEvents.REACTION_KEY_DONE,
            (reactionMultiplier: number) => {
                this.onReactionKeyDone(reactionMultiplier);
            }
        );

        this.scene.events.on(CombatEvents.TRIGGER_BLOCK_KEY, () => {
            this.onTriggerBlockKey();
        });
        this.scene.events.on(CombatEvents.BLOCK_KEY_DONE, (blockValue: number) => {
            this.onBlockKeyDone(blockValue);
        });
    }

    public update(): void {
        if(this.reactionKeyVisible) {
            this.handleReactionInput();
        }
    }

    /**
     * Вызывается при событии CombatEvents.TRIGGER_REACTION_KEY.
     * Создаёт на экране большой текст «E», отсчитывает ~1 сек.
     * После чего проверяет, нажата ли клавиша (reactionKeyHit).
     */
    private onTriggerReactionKey(): void {
        let multiplierValue = 1;
        const text = this.showReactionKey();

        this.scene.time.delayedCall(1000, () => {
            if(this.reactionKeyHit) {
                multiplierValue = Combat.DAMAGE_MULTIPLIER;
            }

            this.scene.events.emit(CombatEvents.REACTION_KEY_DONE, multiplierValue);
            this.hideReactionKey(text);
        });
    }

    private onTriggerBlockKey(): void {
        let blockValue = 1;
        const text = this.showReactionKey();

        this.scene.time.delayedCall(1000, () => {
            if(this.reactionKeyHit) {
                blockValue = Combat.BLOCK_DAMAGE_REDUCTION;
            }

            this.scene.events.emit(CombatEvents.BLOCK_KEY_DONE, blockValue);
            this.hideReactionKey(text);
        });
    }

    private hideReactionKey(text: Text): void {
        text.destroy();
        this.reactionKeyHit = false;
        this.reactionKeyVisible = false;
    }


    private showReactionKey(): Text {
        const letter = "E";
        const x = this.scene.cameras.main.width / 2;
        const y = this.scene.cameras.main.height / 2;

        this.reactionKeyVisible = true;
        return this.scene.add
            .text(x, y, letter, {
                font: "100px Deutsch",
                color: "#ffffff"
            })
            .setOrigin(0.5).setDepth(8);
    }

    private onReactionKeyDone(reactionMultiplier: number): void {
        if(!this.selectedEnemyID) {
            console.error("No enemy selected for the attack.");
            return;
        }

        const totalDamage = this.playerBaseDamage * reactionMultiplier;
        const attackData = new PlayerAttackData(totalDamage, this.selectedEnemyID, 1);
        this.scene.events.emit(CombatEvents.PLAYER_ATTACKS, attackData);
    }

    /**
     * Сюда прилетает итоговый коэффициент (0.5 или 1),
     * который мы потом учтём при подсчёте урона в executeEnemyAttack.
     */
    private onBlockKeyDone(blockValue: number): void {
        this.currentBlockValue = blockValue;
    }

    /**
     * Проверяем каждую кадровую итерацию, нажал ли игрок E (JustDown).
     */
    private handleReactionInput(): void {
        const inputComponent = this.player.getComponent<InputComponent>(ComponentID.INPUT);
        const eKey = inputComponent.keys["E"];

        if(this.scene.input.keyboard) {
            this.scene.input.keyboard.addKey(eKey);
        }

        if(Phaser.Input.Keyboard.JustDown(eKey)) {
            this.reactionKeyHit = true;
        }
    }



    public getCombatOutcome(): "win" | "lose" | null {
        if(!this.playerAlive) {
            return "lose";
        }

        if(!this.enemiesAlive) {
            return "win";
        }
        return null;
    }


    private getEnemyIDs(): string[] {
        return this.enemies.map(enemy => {
            const idComponent = enemy.components.get(ComponentID.ID) as IDComponent | undefined;
            if(!idComponent) {
                throw new Error("No IDComponent found for an enemy.");
            }
            return idComponent.id;
        });
    }

    private checkPlayerAlive(): boolean {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        return healthComponent.currentHealth > 0;
    }

    private checkEnemiesAlive(): boolean {
        for(const entity of this.enemies) {
            const healthComponent = entity.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
            if(!healthComponent) { throw new Error("No HealthComponent found."); }

            if(healthComponent.currentHealth > 0) {
                return true;
            }
        }

        return false;
    }

    private stopCombat(): void {
        this.combatRunning = false;
    }


    private makeEnemiesAttack(): void {
        let delay = 0;
        if(!this.combatRunning || this.gameOver) { return; }

        this.enemies.forEach((enemy) => {
            const healthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
            if(!healthComponent) {
                throw new Error("No HealthComponent found.");
            }
            if(healthComponent.currentHealth > 0) {
                const attackDamageComponent = enemy.components.get(
                    ComponentID.ATTACK_DAMAGE
                ) as AttackDamageComponent | undefined;
                if(!attackDamageComponent) {
                    throw new Error("No AttackDamageComponent found.");
                }

                const idComponent = enemy.components.get(ComponentID.ID) as IDComponent | undefined;
                if(!idComponent) {
                    throw new Error("No IDComponent found.");
                }
                const enemyID = idComponent.id;

                this.scene.time.delayedCall(delay, () => {
                    if(!this.combatRunning) {return;}

                    this.scene.events.once(CombatEvents.BLOCK_KEY_DONE, (blockValue: number) => {
                        if(!this.combatRunning) {return;}
                        this.scene.events.emit(
                            CombatEvents.ENEMY_ATTACKS,
                            attackDamageComponent.attackDamage * blockValue
                        );
                        this.scene.time.delayedCall(2000, () => {
                            this.battleInterface.update(this.player, this.enemies);
                        }, [], this);
                    });

                    this.battleAnimationSystem.enemyMoveToAttack(enemyID);
                    this.scene.events.emit(CombatEvents.TRIGGER_BLOCK_KEY);
                });
                delay += 6500;
            }
        });

        this.scene.time.delayedCall(delay, () => {
            this.evaluateCombatParameters();
            if(!this.gameOver) {
                this.scene.events.emit(CombatEvents.ROUND_OVER);
            } else {
                this.handleGameOver();
            }
        });
    }

    private executePlayerAttack(data: PlayerAttackData): void {
        const enemy = this.entityManager.getEntity(data.attackedEnemyID);

        if(!enemy) {
            console.error(`Enemy with ID ${data.attackedEnemyID} not found.`);
            return;
        }

        const enemyHealthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!enemyHealthComponent) {
            throw new Error("No HealthComponent found.");
        }

        this.healthSystem.decreaseCurrentHealth(enemyHealthComponent, data.attackDamage, 1);

        if(enemyHealthComponent.currentHealth <= 0) {
            this.fadeOutAndRemove(enemy);
        }

        this.scene.time.delayedCall(7000, () => {
            this.evaluateCombatParameters();
            if(this.gameOver) {
                this.handleGameOver();
            }
        });
    }

    private executeEnemyAttack(attackDamage: number): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        this.healthSystem.decreaseCurrentHealth(healthComponent, attackDamage, this.defenseMultiplier);
        if(healthComponent.currentHealth <= 0) { this.fadeOutPlayer(); }

        this.evaluateCombatParameters();
        if(this.gameOver) { this.handleGameOver(); }
    }

    private evaluateCombatParameters(): void {
        this.enemiesAlive = this.checkEnemiesAlive();
        this.playerAlive = this.checkPlayerAlive();

        if(!this.enemiesAlive) {
            this.gameOver = true;
            this.stopCombat();
        }

        if(!this.playerAlive) {
            this.gameOver = true;
            this.stopCombat();
        }
    }

    private handleGameOver(): void {
        const outcome = this.getCombatOutcome();
        this.deleteEnemies();

        const endMessage = outcome === "win" ? "You Win!" : "You Lose!";
        this.displayEndMessage(endMessage);

        const delayBeforeTransition = 4000;
        this.scene.time.delayedCall(delayBeforeTransition, () => {
            this.sendPlayerToLightWorld();
        });

        this.scene.events.emit(CombatEvents.COMBAT_STOP);
    }

    private displayEndMessage(message: string): void {
        const textStyle = {
            font: "150px Deutsch",
            color: "#880000",
            align: "center",
        };

        const endMessage = this.scene.add.text(
            this.scene.cameras.main.centerX,
            this.scene.cameras.main.centerY,
            message,
            textStyle
        ).setOrigin(0.5).setDepth(10);

        const displayDuration = 4000;
        this.scene.time.delayedCall(displayDuration, () => {
            endMessage.destroy();
        });
    }

    private resetPlayerHealth(): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        healthComponent.currentHealth = healthComponent.maxHealth;
    }

    private sendPlayerToLightWorld(): void {
        this.resetPlayerHealth();
        this.offsetPlayerPosition();

        this.scene.scene.stop();
        this.scene.scene.start("LightWorldScene");
    }

    private offsetPlayerPosition(): void {
        const stateManager = StateManager.getInstance();
        const position = stateManager.loadPlayerPosition();
        console.warn("Player position has been offset. To not re-trigger combat. This will be fixed in the future!");
        stateManager.savePlayerPosition(position.x + 250, position.y);
    }

    private deleteEnemies(): void {
        this.enemies.forEach((enemy) => {
            this.entityManager.removeEntity(enemy);
        });
    }

    private fadeOutAndRemove(enemy: Entity): void {
        const spriteComponent = enemy.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("No SpriteComponent found."); }
        const sprite = spriteComponent.sprite;

        this.scene.time.delayedCall(4500, () => {
            this.entityManager.removeEntity(enemy);
            this.battleInterface.update(this.player, this.enemies);
            this.actionIconsManager.getActionIcons().getAttackManager().updateIconsState();

            this.scene.tweens.add({
                targets: sprite,
                alpha: 0,
                duration: 1000,
                onComplete: () => {
                    this.hideEnemy(enemy);
                },
            });
        });
    }

    private fadeOutPlayer(): void {
        const spriteComponent = this.player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("No SpriteComponent found for the player."); }

        const sprite = spriteComponent.sprite;

        this.scene.time.delayedCall(4500, () => {
            this.scene.tweens.add({
                targets: sprite,
                alpha: 0,
                duration: 500,
                onComplete: () => {
                    sprite.destroy();
                },
            });
        });
    }


    public isEnemyAlive(enemyID: string): boolean {
        const enemy = this.enemies.find((e) => {
            const idComponent = e.components.get(ComponentID.ID) as IDComponent;
            return idComponent && idComponent.id === enemyID;
        });

        if(!enemy) {
            console.warn(`Enemy with ID ${enemyID} not found.`);
            return false;
        }

        const healthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        const statusComponent = enemy.components.get(ComponentID.STATUS) as StatusComponent | undefined;

        if(statusComponent?.isHidden) { return false; }

        return !!healthComponent && healthComponent.currentHealth > 0;
    }

    private hideEnemy(enemy: Entity): void {
        const spriteComponent = enemy.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) {
            throw new Error("No SpriteComponent found.");
        }

        const healthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(healthComponent) { healthComponent.currentHealth = 0; }

        const statusComponent = enemy.components.get(ComponentID.STATUS) as StatusComponent | undefined;
        if(statusComponent) { statusComponent.isHidden = true; }

        const sprite = spriteComponent.sprite;
        sprite.setAlpha(0);
        sprite.disableInteractive();
    }

    public updateBattleInterface(): void {
        this.battleInterface.update(this.player, this.enemies);
    }


    public setDefenseMultiplier(value: number): void {
        this.defenseMultiplier = value;
    }

    private resetDefenseMultiplier(): void {
        this.defenseMultiplier = 1;
    }

    public getHealthSystem(): HealthSystem {
        return this.healthSystem;
    }
}