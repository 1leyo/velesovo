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

export class CombatSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private player: Entity;
    private enemies: Entity[];

    private playerAlive: boolean;
    private enemiesAlive: boolean;
    private gameOver: boolean;
    private combatRunning: boolean;

    private buttonAttack: Text;
    private buttonPotion: Text;

    private selectedEnemy: string;

    private reactionKeyVisible: boolean;
    private reactionKeyHit: boolean;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;

        this.playerAlive = true;
        this.enemiesAlive = true;
        this.combatRunning = false;
        this.gameOver = !this.playerAlive && !this.enemiesAlive;

        this.reactionKeyVisible = false;
        this.reactionKeyHit = false;

        this.selectedEnemy = "1";
    }

    public create(): void {
        this.initializePlayerEntity();
        this.initializeEnemyEntities();

        this.makeButtons();
        this.createCustomBottomButtons();

        this.scene.events.on(CombatEvents.PLAYER_ATTACKS, (data: PlayerAttackData) => {
            this.executePlayerAttack(data);
            this.scene.events.emit(CombatEvents.ENEMY_ATTACK_START);
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACK_START, () => {
            this.setButtonState(false);
            this.makeEnemiesAttack();
        });

        this.scene.events.on(CombatEvents.ENEMY_ATTACKS, (attackDamage: number) => {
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

        this.scene.events.on(CombatEvents.ROUND_START, () => {
            this.setButtonState(true);
        });

        this.scene.events.on(CombatEvents.TRIGGER_REACTION_KEY, () => {
            this.onTriggerReactionKey();
        });

        this.scene.events.on(CombatEvents.REACTION_KEY_DONE, (multiplier: number) => {
            this.onReactionKeyDone(multiplier);
        });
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

    private startCombat(): void {
        if(!this.combatRunning && !this.gameOver) {
            this.combatRunning = true;
        }
    }

    private stopCombat(): void {
        this.combatRunning = false;
    }

    private makeButtons(): void {
        const buttonStyle = { font: "35px Arial", color: "#ffffff", backgroundColor: "#000000" };

        this.buttonPotion = this.scene.add.text(20, 100, "Trank nehmen", buttonStyle)
            .setInteractive()
            .on("pointerdown", () => {
                this.handlePotionOption();
            });

        this.buttonAttack = this.scene.add.text(20, 180, "Angriff", buttonStyle)
            .setInteractive()
            .on("pointerdown", () => {
                this.handleAttackOption();
            });

        this.scene.add.text(20, 260, "DEBUG: BACK", buttonStyle)
            .setInteractive()
            .on("pointerdown", () => {
                this.handleGameOver();
            });
    }

    private setButtonState(enabled: boolean): void {
        const buttonStyleEnabled = { color: "#ffffff", backgroundColor: "#000000" };
        const buttonStyleDisabled = { color: "#888888", backgroundColor: "#333333" };

        if(enabled) {
            this.buttonAttack.setInteractive().setStyle(buttonStyleEnabled).setAlpha(1);
            this.buttonPotion.setInteractive().setStyle(buttonStyleEnabled).setAlpha(1);
        } else {
            this.buttonAttack.disableInteractive().setStyle(buttonStyleDisabled).setAlpha(0.5);
            this.buttonPotion.disableInteractive().setStyle(buttonStyleDisabled).setAlpha(0.5);
        }
    }

    private handleAttackOption(): void {
        this.startCombat();

        this.scene.events.emit(CombatEvents.TRIGGER_REACTION_KEY);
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

    private handlePotionOption(): void {
        this.startCombat();
        this.logHealth();
    }

    private makeEnemiesAttack(): void {
        this.enemies.forEach((enemy) => {
            const healthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
            if(!healthComponent) { throw new Error("No HealthComponent found."); }

            if(healthComponent.currentHealth > 0) {
                const attackDamageComponent = enemy.components.get(
                    ComponentID.ATTACK_DAMAGE
                ) as AttackDamageComponent | undefined;
                if(!attackDamageComponent) { throw new Error("No AttackDamageComponent found."); }


                this.scene.events.emit(CombatEvents.ENEMY_ATTACKS, attackDamageComponent.attackDamage);
            }
        });

        this.scene.time.delayedCall(3000, () => {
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
        const enemy = this.entityManager.getEntity(data.attackedEnemyID)!;

        const enemyHealthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!enemyHealthComponent) { throw new Error("No HealthComponent found."); }

        enemyHealthComponent.currentHealth -= data.attackDamage;
    }

    private executeEnemyAttack(attackDamage: number): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        healthComponent.currentHealth -= attackDamage;
    }

    private evaluateCombatParameters(): void {
        console.log("Evaluating combat....");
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

    private createCustomBottomButtons(): void {
        const buttonWidth = 150;
        const buttonHeight = 50;
        const screenPadding = 20;
        const buttonSpacing = 20;

        const screenWidth = this.scene.scale.width;
        const screenHeight = this.scene.scale.height;

        const totalWidth = 3 * buttonWidth + 2 * buttonSpacing;
        const startX = (screenWidth - totalWidth) / 2;

        const buttonStyle = {
            font: "20px Arial",
            color: "#ffffff",
            backgroundColor: "#000000",
            align: "center",
            padding: { left: 10, right: 10, top: 5, bottom: 5 }
        };

        const buttonConfigs = [
            { text: "Button 1", onClick: (): void => { this.selectedEnemy = "1"; } },
            { text: "Button 2", onClick: (): void => { this.selectedEnemy = "2"; } },
            { text: "Button 3", onClick: (): void => { this.selectedEnemy = "3"; } }
        ];

        buttonConfigs.forEach((config, index) => {
            const x = startX + index * (buttonWidth + buttonSpacing);
            const y = screenHeight - buttonHeight - screenPadding;

            const button = this.scene.add.text(x, y, config.text, buttonStyle)
                .setInteractive()
                .setOrigin(0, 0)
                .setPadding(10)
                .setFixedSize(buttonWidth, buttonHeight)
                .on("pointerdown", config.onClick);

            button.setStyle({ backgroundColor: "#444444" });
        });
    }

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
        this.enemies.forEach((enemy) => {
            this.entityManager.removeEntity(enemy);
        });
    }

    private handleReactionInput(): void {
        const inputComponent = this.player.getComponent<InputComponent>(ComponentID.INPUT);
        const eKey = inputComponent.keys["E"];

        if(this.scene.input.keyboard) {
            this.scene.input.keyboard.addKey(eKey);
        }

        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        console.log("Key hit!");
        this.reactionKeyHit = true;
    }
}