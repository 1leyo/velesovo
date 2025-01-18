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
    private battleAnimationSystem: BattleAnimationSystem;
    private battleInterface: BattleInterface;
    private actionIconsManager: ActionIconsManager;

    private selectedEnemy: string;

    constructor(entityManager: EntityManager, scene: Phaser.Scene, player: Entity, enemies: Entity[], enemyIDs: string | string[]) {
        this.entityManager = entityManager;
        this.scene = scene;

        this.playerAlive = true;
        this.enemiesAlive = true;
        this.combatRunning = true;
        this.gameOver = !this.playerAlive && !this.enemiesAlive;

        this.player = player;
        this.enemies = enemies;
        this.battleAnimationSystem = new BattleAnimationSystem(entityManager);
        this.battleInterface = new BattleInterface(this.scene, this.entityManager);
        this.battleInterface.initializeParticipantsInterface(enemyIDs);
        this.actionIconsManager = new ActionIconsManager(this.scene, this.entityManager);
        //this.selectedEnemy = "1";
    }

    public create(): void {
        console.log("Initializing combat system...");

        // Получаем IDs врагов
        const enemyIDs = this.getEnemyIDs();

        // Инициализируем кнопки действий
        console.log("Initializing action icons...");
        this.actionIconsManager.initializeParticipantsIcons(enemyIDs);

        // Подписываемся на события
        this.scene.events.on(CombatEvents.ROUND_START, () => {
            console.log("New round started.");
            // Делаем кнопки видимыми в начале раунда
            this.actionIconsManager.activateIcons();
        });


        this.scene.events.on(CombatEvents.PLAYER_ATTACKS, (data: PlayerAttackData) => {
            //TODO hideActionIcons()
            this.executePlayerAttack(data);
            console.log("player attacks");
            this.scene.time.delayedCall(3750, () => {
                this.battleInterface.update(this.player, this.enemies);
            }, [], this);
            this.scene.time.delayedCall(7500, () => {
                this.scene.events.emit(CombatEvents.ENEMY_ATTACK_START);
            }, [], this);

        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACK_START, () => {
            //this.setButtonState(false);
            //TODO тож не знаю что скрыть кнопки или что
            this.makeEnemiesAttack();

            console.log("enemy starts to attack");
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACKS, (attackDamage: number) => {
            this.executeEnemyAttack(attackDamage);
            console.log("enemy attacks");
        });

        this.scene.events.on(CombatEvents.ROUND_OVER, () => {
            console.log("ROUND_OVER handler invoked");
            if(!this.gameOver && this.combatRunning) {
                console.log("Game is not over. Emitting ROUND_START.");
                this.scene.events.emit(CombatEvents.ROUND_START);
            }
            if(this.gameOver) {
                console.log("Game is over. Calling handleGameOver.");
                this.handleGameOver();
            }
        });


        // this.scene.events.on(CombatEvents.TRIGGER_REACTION_KEY, () => {
        //     this.onTriggerReactionKey();
        // });
        //
        // this.scene.events.on(CombatEvents.REACTION_KEY_DONE, (multiplier: number) => {
        //     this.onReactionKeyDone(multiplier);
        // });
    }

    public update(): void {
        if(this.reactionKeyVisible) {
            this.handleReactionInput();
        }
    }

    /*
    TODO:
        - Trank Button implementieren (inkl. deaktivierung für die Runde, wenn benutzt)
     */
    /*
        private initializePlayerEntity(): void {
            const validEntities = this.entityManager.getEntitiesWithComponents([
                ComponentID.INPUT,
                ComponentID.POSITION,
                ComponentID.SPRITE,
                ComponentID.VELOCITY,
                ComponentID.HEALTH
            ]);

            if(validEntities.length != 1) { throw new Error("There might be no player or more than one."); }

            this.player = validEntities[0];
        }

        private initializeEnemyEntities(): void {
            this.enemies = this.entityManager.getEntitiesWithComponents([
                ComponentID.SPRITE,
                ComponentID.HEALTH,
                ComponentID.ID,
                ComponentID.POSITION
            ]);
        }

     */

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

    /*
    private startCombat(): void {
        if(!this.combatRunning && !this.gameOver) {
            this.combatRunning = true;
        }
    }
    //TODO хз что это надо посмотреть где надо это использовать
     */

    private stopCombat(): void {
        this.combatRunning = false;
    }


    private onTriggerReactionKey(): void {
        let multiplierValue = 1;
        const text = this.showReactionKey();

        this.scene.time.delayedCall(1000, () => {
            if(this.reactionKeyHit) {
                multiplierValue = Combat.DAMAGE_MULTIPLIER;
                console.log("Multiplier lol!");
            }

            this.scene.events.emit(CombatEvents.REACTION_KEY_DONE, multiplierValue);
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

        const textStyle = {
            font: "48px Arial",
            fill: "#770000",
            stroke: "#ffffff",
            strokeThickness: 6,
        };

        const x = this.scene.cameras.main.width / 2;
        const y = this.scene.cameras.main.height / 2;

        this.reactionKeyVisible = true;
        return this.scene.add.text(x, y, letter, textStyle).setOrigin(0.5);
    }

    private onReactionKeyDone(multiplier: number): void {
        const attackDamageComponent = this.player.getComponent<AttackDamageComponent>(ComponentID.ATTACK_DAMAGE);
        const id = this.getEntityIDbyAttackNumber(this.selectedEnemy);

        const attackData = new PlayerAttackData(attackDamageComponent.attackDamage, id, multiplier);
        this.scene.events.emit(CombatEvents.PLAYER_ATTACKS, attackData);
    }


    private makeEnemiesAttack(): void {
        console.log(this.enemies);
        let delay = 0;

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
                    this.battleAnimationSystem.enemyMoveToAttack(enemyID);
                    this.scene.time.delayedCall(4000, () => {
                        this.scene.events.emit(CombatEvents.ENEMY_ATTACKS, attackDamageComponent.attackDamage);
                        this.battleInterface.update(this.player, this.enemies);
                    });
                });

                delay += 7500;
            }
        });

        this.scene.time.delayedCall(delay, () => {
            this.evaluateCombatParameters();
            this.scene.events.emit(CombatEvents.ROUND_OVER);
        });
    }


    private getEntityIDbyAttackNumber(enemySelected: string): string {
        for(const enemy of this.enemies) {
            const idComponent = enemy.components.get(ComponentID.ID) as IDComponent | undefined;
            if(!idComponent) { throw new Error("No IDComponent found."); }

            if(idComponent.id === enemySelected) {
                return enemy.id;
            }
        }

        throw new Error("No Enemy found or selected!");
    }

    private executePlayerAttack(data: PlayerAttackData): void {
        const enemy = this.entityManager.getEntity(data.attackedEnemyID);

        if (!enemy) {
            console.error(`Enemy with ID ${data.attackedEnemyID} not found.`);
            return;
        }

        const enemyHealthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if (!enemyHealthComponent) {
            throw new Error("No HealthComponent found.");
        }

        // Уменьшаем здоровье врага
        enemyHealthComponent.decreaseCurrentHealth(data.attackDamage);

        // Проверяем, достигло ли здоровье 0
        if (enemyHealthComponent.currentHealth <= 0) {
            console.log(`Enemy ${data.attackedEnemyID} is dead. Triggering fade-out.`);
            this.fadeOutAndRemove(enemy);
        }
    }

    private executeEnemyAttack(attackDamage: number): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if (!healthComponent) {
            throw new Error("No HealthComponent found.");
        }

        healthComponent.decreaseCurrentHealth(attackDamage);

        console.log(`Player health: ${healthComponent.currentHealth}`);

        // Если здоровье игрока достигло 0, запустим анимацию затухания
        if (healthComponent.currentHealth <= 0) {
            console.log("Player is dead. Starting fade-out animation.");
            this.fadeOutPlayer();
        }
    }

    private evaluateCombatParameters(): void {
        console.log("Evaluating combat....");
        this.enemiesAlive = this.checkEnemiesAlive();
        this.playerAlive = this.checkPlayerAlive();

        if(!this.enemiesAlive) {
            this.gameOver = true;
            this.stopCombat();
            console.log("Game is over!");
        }

        if(!this.playerAlive) {
            this.gameOver = true;
            this.stopCombat();
            console.log("Game is over!");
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
        this.resetPlayerHealth();

        // Give rewards to player if necessary.
        this.deleteEnemies();

        this.sendPlayerToLightWorld();
        this.scene.events.emit(CombatEvents.COMBAT_STOP);
    }

    private resetPlayerHealth(): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        healthComponent.currentHealth = healthComponent.maxHealth;
    }

    private sendPlayerToLightWorld(): void {
        this.offsetPlayerPosition();

        this.scene.scene.stop();
        this.scene.scene.start("LightWorldScene");
    }

    private offsetPlayerPosition(): void {
        const position = StateManager.loadPlayerPosition();
        console.warn("Player position has been offset. To not re-trigger combat. This will be fixed in the future!");
        StateManager.savePlayerPosition(position.x + 250, position.y);
    }

    private deleteEnemies(): void {
        //TODO Check this
        this.enemies.forEach((enemy) => {
            this.entityManager.removeEntity(enemy);
        });
    }

    private handleReactionInput(): void {
        //TODO mb remove this
        const inputComponent = this.player.getComponent<InputComponent>(ComponentID.INPUT);
        const eKey = inputComponent.keys["E"];

        if(this.scene.input.keyboard) {
            this.scene.input.keyboard.addKey(eKey);
        }

        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        console.log("Key hit!");
        this.reactionKeyHit = true;
    }

    private fadeOutAndRemove(enemy: Entity): void {
        const spriteComponent = enemy.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if (!spriteComponent) {
            throw new Error("No SpriteComponent found.");
        }

        const sprite = spriteComponent.sprite;

        // Задержка перед началом анимации
        this.scene.time.delayedCall(4500, () => {
            // Анимация затухания
            this.scene.tweens.add({
                targets: sprite,
                alpha: 0, // Прозрачность до 0
                duration: 1000, // Длительность анимации в миллисекундах
                onComplete: () => {
                    sprite.destroy(); // Удаляем спрайт после завершения
                    this.entityManager.removeEntity(enemy); // Удаляем врага из системы
                },
            });
        });
    }

    private fadeOutPlayer(): void {
        const spriteComponent = this.player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if (!spriteComponent) {
            throw new Error("No SpriteComponent found for the player.");
        }

        const sprite = spriteComponent.sprite;

        // Анимация затухания
        this.scene.tweens.add({
            targets: sprite,
            alpha: 0, // Прозрачность до 0
            duration: 1000, // Длительность анимации в миллисекундах
            onComplete: () => {
                sprite.destroy(); // Удаляем спрайт после завершения
                console.log("Player has been removed.");
                this.handleGameOver(); // Вызываем метод обработки конца игры
            },
        });
    }
}