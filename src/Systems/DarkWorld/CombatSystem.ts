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
import { GUIEvents } from "../../Constants/GUIEvents.ts";


export class CombatSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private player: Entity;
    private enemies: Entity[];

    private playerAlive: boolean;
    private enemiesAlive: boolean;
    private gameOver: boolean;
    private combatRunning: boolean;
    private numberOfRounds: number = 0;

    private reactionKeyVisible: boolean;
    private reactionKeyHit: boolean;

    private currentBlockValue: number = 1;


    private battleAnimationSystem: BattleAnimationSystem;
    private battleInterface: BattleInterface;
    private actionIconsManager: ActionIconsManager;

    private defenseMultiplier: number;

// Временно храним выбранного врага и базовый урон
    private selectedEnemyID: string = "";
    private playerBaseDamage: number = 0; // <-- сюда будем сохранять урон с учётом зелья

    constructor(entityManager: EntityManager, scene: Phaser.Scene, player: Entity, enemies: Entity[], enemyIDs: string | string[]) {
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
        this.actionIconsManager = new ActionIconsManager(this.scene, this.entityManager, this);

        this.defenseMultiplier = 1;
    }

    public create(): void {
        console.log("Initializing combat system...");

        this.registerCrystalInstructionEvents();

        const enemyIDs = this.getEnemyIDs();
        this.actionIconsManager.initializeParticipantsIcons(enemyIDs);

        // Подписываемся на события
        this.scene.events.on(CombatEvents.ROUND_START, () => {
            console.log("New round started.");
            this.actionIconsManager.activateIcons();
            this.resetDefenseMultiplier();
            this.numberOfRounds++;
        });


        // Когда игрок выбрал врага и урон (после бафа зелья),
        // но до реакционной кнопки
        this.scene.events.on(
            CombatEvents.ATTACK_SELECTED,
            (data: { enemyID: string; baseDamage: number }) => {
                this.selectedEnemyID = data.enemyID;
                this.playerBaseDamage = data.baseDamage; // <-- сохраняем урон от напитка

                // Запускаем реакцию «нажатия E»
                this.scene.events.emit(CombatEvents.TRIGGER_REACTION_KEY);
            }
        );


        this.scene.events.on(CombatEvents.PLAYER_ATTACKS, (data: PlayerAttackData) => {
            if(!this.combatRunning) {
                console.log("false - Бой был остановлен");
                return;
            }
            this.executePlayerAttack(data);
            if(this.gameOver) {
                console.log("бой уже завершился");
                return;
            }
            this.scene.time.delayedCall(2500, () => {
                this.battleInterface.update(this.player, this.enemies);
            }, [], this);
            this.scene.time.delayedCall(6500, () => {
                this.scene.events.emit(CombatEvents.ENEMY_ATTACK_START);
            }, [], this);

        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACK_START, () => {
            if(!this.combatRunning) {
                console.log("false - Бой был остановлен");
                return;
            }
            this.makeEnemiesAttack();
            console.log("enemy starts to attack");
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACKS, (attackDamage: number) => {
            if(this.gameOver) {
                console.log("Enemy attack ignored because combat is over.");
                return;
            }
            this.executeEnemyAttack(attackDamage);
            console.log("enemy attacks");
        });

        this.scene.events.on(CombatEvents.ROUND_OVER, () => {
            console.log("ROUND_OVER handler invoked");
            if(!this.gameOver && this.combatRunning) {
                console.log("Game is not over. Emitting ROUND_START.");
                this.scene.events.emit(CombatEvents.ROUND_START);
                this.scene.events.emit(GUIEvents.SHOW_BLOCK_INSTRUCTION);
                this.scene.time.delayedCall(10000, () => {
                this.scene.events.emit(GUIEvents.HIDE_BLOCK_INSTRUCTION);
               });
            }
            if(this.gameOver) {
                console.log("Game is over. Calling handleGameOver.");
                this.handleGameOver();
            }
        });


// === «Реакционная» клавиша ===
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

    private registerCrystalInstructionEvents(): void {
        this.scene.events.emit(GUIEvents.SHOW_UMRUN_INSTRUCTION);
        this.scene.input.keyboard?.on("keydown-E", () => {
            this.scene.events.emit(GUIEvents.HIDE_UMRUN_INSTRUCTION);
            this.scene.events.emit(GUIEvents.SHOW_COMBATROUND_INSTRUCTION);
            this.scene.input.keyboard?.on("keydown-E", () => {
                this.scene.events.emit(GUIEvents.HIDE_COMBATROUND_INSTRUCTION);
            });
        });
    }



// ============ ЛОГИКА «РЕАКЦИОННОЙ» КЛАВИШИ ============

    /**
     * Вызывается при событии CombatEvents.TRIGGER_REACTION_KEY.
     * Создаёт на экране большой текст «E», отсчитывает ~1 сек.
     * После чего проверяет, нажата ли клавиша (reactionKeyHit).
     */
    private onTriggerReactionKey(): void {
        let multiplierValue = 1;
        const text = this.showReactionKey();

        // Через ~1 секунду проверяем, нажал ли игрок E
        this.scene.time.delayedCall(1000, () => {
            if (this.reactionKeyHit) {
                multiplierValue = Combat.DAMAGE_MULTIPLIER; // 1.5
                this.scene.events.emit(GUIEvents.SHOW_PERFECTATTACK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_PERFECTATTACK_INSTRUCTION);
                });
                console.log("Множитель урона применён (reaction)!");
            } else {
                this.scene.events.emit(GUIEvents.SHOW_DELAYEDATTACK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_DELAYEDATTACK_INSTRUCTION);
                });
            }
            // Говорим системе, что реакция завершена
            this.scene.events.emit(CombatEvents.REACTION_KEY_DONE, multiplierValue);
            this.hideReactionKey(text);
        });
    }

    private onTriggerBlockKey(): void {
        // Изначально считаем, что блок = 1 (нет снижения урона)
        let blockValue = 1;
        const text = this.showReactionKey(); // аналогично вашему showReactionKey()

        // Через 1 секунду проверяем, нажал ли игрок E:
        this.scene.time.delayedCall(1000, () => {
            if (this.reactionKeyHit) {
                // Если успел нажать, урон врага делим в 2 раза
                blockValue = Combat.BLOCK_DAMAGE_REDUCTION;
                if(this.numberOfRounds >= 1) {
                    this.scene.events.emit(GUIEvents.SHOW_PERFECTBLOCK_INSTRUCTION);
                    this.scene.time.delayedCall(5000, () => {
                        this.scene.events.emit(GUIEvents.HIDE_PERFECTBLOCK_INSTRUCTION);
                    });
                }
                console.log("Сработал блок! Урон от врага уменьшен.");
            } else if(this.numberOfRounds >= 1) {
                this.scene.events.emit(GUIEvents.SHOW_DELAYEDBLOCK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_DELAYEDBLOCK_INSTRUCTION);
                });
            }
            // Сообщаем системе, что проверка завершена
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
                fill: "#880000",
                stroke: "#000000",
                strokeThickness: 2
            })
            .setOrigin(0.5).setDepth(8);
    }

    private onReactionKeyDone(reactionMultiplier: number): void {
        if (!this.selectedEnemyID) {
            console.error("No enemy selected for the attack.");
            return;
        }
        // Итоговый урон = (база с учётом зелья) * (нажатие E или 1)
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

        if (this.scene.input.keyboard) {
            this.scene.input.keyboard.addKey(eKey);
        }

        if (Phaser.Input.Keyboard.JustDown(eKey)) {
            console.log("Нажата клавиша E!");
            this.reactionKeyHit = true;
        }
    }



    public getCombatOutcome(): "win" | "lose" | null {
        // Если игрок не жив, то он проиграл
        if(!this.playerAlive) {
            return "lose";
        }
        // Если враги все мертвы, то победа
        if(!this.enemiesAlive) {
            return "win";
        }
        // Если бой ещё идёт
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
        console.log(this.enemies);
        let delay = 0;

        // Прерываем атаку, если бой уже завершён
        if(!this.combatRunning || this.gameOver) {
            console.log("Combat is over. Enemies will not attack.");
            return;
        }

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
                    if (!this.combatRunning) return;

                    // Сначала регистрируем слушатель на BLOCK_KEY_DONE
                    this.scene.events.once(CombatEvents.BLOCK_KEY_DONE, (blockValue: number) => {
                        if (!this.combatRunning) return;
                        this.scene.events.emit(
                            CombatEvents.ENEMY_ATTACKS,
                            attackDamageComponent.attackDamage * blockValue
                        );
                        console.log("ENEMY_ATTACKS: " + enemyID);
                        this.scene.time.delayedCall(2000, () => {
                            this.battleInterface.update(this.player, this.enemies);
                        }, [], this);
                    });

                    // Теперь запускаем анимацию (если нужно - сразу или с задержкой)
                    this.battleAnimationSystem.enemyMoveToAttack(enemyID);

                    // После этого «пробуждаем» проверку блока
                    // (лучше делать без лишней задержки, либо если нужна задержка – её выставлять отдельно)
                    this.scene.events.emit(CombatEvents.TRIGGER_BLOCK_KEY);
                });
                delay += 6500;
            }
        });

        this.scene.time.delayedCall(delay, () => {
            this.evaluateCombatParameters();
            if(!this.gameOver) {
                // Если бой не закончился, запускаем новый раунд
                this.scene.events.emit(CombatEvents.ROUND_OVER);
            } else {
                // Если закончился, обрабатываем немедленно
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

        // Уменьшаем здоровье врага
        enemyHealthComponent.decreaseCurrentHealth(data.attackDamage, 1);

        // Проверяем, достигло ли здоровье 0
        if(enemyHealthComponent.currentHealth <= 0) {
            console.log(`Enemy ${data.attackedEnemyID} is dead. Triggering fade-out.`);
            this.fadeOutAndRemove(enemy);
        }

        // Откладываем проверку состояния боя на середину анимации
        this.scene.time.delayedCall(7000, () => {
            // Проверяем, не завершился ли бой
            this.evaluateCombatParameters();
            if(this.gameOver) {
                this.handleGameOver(); // Завершаем игру, если это необходимо
            }
        });
    }

    private executeEnemyAttack(attackDamage: number): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) {
            throw new Error("No HealthComponent found.");
        }

        console.log(`Player health before attack: ${healthComponent.currentHealth}`);
        console.log(`Incoming attack damage: ${attackDamage}, Defense multiplier: ${this.defenseMultiplier}`);

        healthComponent.decreaseCurrentHealth(attackDamage, this.defenseMultiplier);

        console.log(`Player health: ${healthComponent.currentHealth}`);

        // Если здоровье игрока достигло 0, запустим анимацию затухания
        if(healthComponent.currentHealth <= 0) {
            console.log("Player is dead. Starting fade-out animation.");
            this.fadeOutPlayer();
        }



        // Сразу проверяем, не закончился ли бой
        this.evaluateCombatParameters();
        if(this.gameOver) {
            this.handleGameOver();
        }
    }

    private evaluateCombatParameters(): void {
        console.log("Evaluating combat....");
        this.enemiesAlive = this.checkEnemiesAlive();
        this.playerAlive = this.checkPlayerAlive();

        if(!this.enemiesAlive) {
            this.gameOver = true;
            this.stopCombat();
            console.log("you win!");
        }

        if(!this.playerAlive) {
            this.gameOver = true;
            this.stopCombat();
            console.log("you lost!");
        }
        console.log("Done: Evaluating combat!");

        /*
        console.log(`enemies alive: ${this.enemiesAlive} --- playerAlive: ${this.playerAlive}`);
        console.log(`game over: ${this.gameOver} --- combat running: ${this.combatRunning}`);
         */

        this.logHealth();
    }

    private logHealth(): void {
        const entitiesWithHealth = this.entityManager.getEntitiesWithComponent(ComponentID.HEALTH);

        entitiesWithHealth.forEach((entity) => {
            const healthComp = entity.components.get(ComponentID.HEALTH) as HealthComponent;
            const spriteComp = entity.components.get(ComponentID.SPRITE) as SpriteComponent;

            console.log(`key: ${spriteComp.spriteKey} health: ${healthComp.currentHealth} / ${healthComp.maxHealth}`);
        });
    }

    //TODO use this
    private handleGameOver(): void {
        // Определяем, кто победил
        const outcome = this.getCombatOutcome(); // "win" | "lose" | null
        console.log(outcome);

        // Give rewards to player if necessary.
        this.deleteEnemies();

        const endMessage = outcome === "win" ? "You Win!" : "You Lose!";
        this.displayEndMessage(endMessage);

        // Задержка перед переходом
        const delayBeforeTransition = 4000; // Задержка в миллисекундах (5 секунд)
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

        // Удаляем сообщение через несколько секунд
        const displayDuration = 4000; // 5 секунд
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
        //TODO Check this
        this.enemies.forEach((enemy) => {
            this.entityManager.removeEntity(enemy);
        });
    }



    private fadeOutAndRemove(enemy: Entity): void {
        const spriteComponent = enemy.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) {
            throw new Error("No SpriteComponent found.");
        }

        const sprite = spriteComponent.sprite;

        // Задержка перед началом анимации
        this.scene.time.delayedCall(4500, () => {
            this.entityManager.removeEntity(enemy); // Удаляем врага из системы
            this.battleInterface.update(this.player, this.enemies);



            this.actionIconsManager.actionIcons.attackManager.updateIconsState();


            // Анимация затухания
            this.scene.tweens.add({
                targets: sprite,
                alpha: 0, // Прозрачность до 0
                duration: 1000, // Длительность анимации в миллисекундах
                onComplete: () => {
                    this.hideEnemy(enemy); // Скрываем врага;
                },
            });
        });
    }

    private fadeOutPlayer(): void {
        const spriteComponent = this.player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) {
            throw new Error("No SpriteComponent found for the player.");
        }

        const sprite = spriteComponent.sprite;

        this.scene.time.delayedCall(4500, () => {
            this.scene.tweens.add({
                targets: sprite,
                alpha: 0, // Прозрачность до 0
                duration: 500, // Длительность анимации в миллисекундах
                onComplete: () => {
                    sprite.destroy(); // Удаляем спрайт после завершения
                    //this.handleGameOver(); // Вызываем метод обработки конца игры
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

        if(statusComponent?.isHidden) {
            console.log(`Enemy with ID ${enemyID} is hidden.`);
            return false;
        }

        return !!healthComponent && healthComponent.currentHealth > 0;
    }

    private hideEnemy(enemy: Entity): void {
        const spriteComponent = enemy.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) {
            throw new Error("No SpriteComponent found.");
        }

        const healthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(healthComponent) {
            healthComponent.currentHealth = 0; // Устанавливаем здоровье в 0
        }

        const statusComponent = enemy.components.get(ComponentID.STATUS) as StatusComponent | undefined;
        if(statusComponent) {
            statusComponent.isHidden = true; // Отмечаем врага как скрытого
        }

        const sprite = spriteComponent.sprite;

        // Прозрачность и отключение взаимодействия
        sprite.setAlpha(0);
        sprite.disableInteractive();
    }

    public updateBattleInterface(): void {
        this.battleInterface.update(this.player, this.enemies);
    }


    public setDefenseMultiplier(value: number): void {
        this.defenseMultiplier = value;
        console.log("Defense multiplier set to: " + this.defenseMultiplier);
    }

    private resetDefenseMultiplier(): void {
        this.defenseMultiplier = 1;
        console.log("Defense multiplier reset to: " + this.defenseMultiplier);
    }
}