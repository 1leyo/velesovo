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
import { HealthSystem } from "./HealthSystem.ts";
import { BattleInterface } from "../BattleInterface.ts";
import { ActionIconsManager } from "../ActionIconsManager.ts";
import { StatusComponent } from "../../Components/StatusComponent.ts";
import { SoundEvents } from "../../Constants/SoundEvents.ts";
import { SceneTransitionSystem } from "../SceneTransitionSystem.ts";
import { DarkWorldScene } from "../../Scenes/DarkWorldScene.ts";
import { GUIEvents } from "../../Constants/GUIEvents.ts";

export class CombatSystem {
    private readonly entityManager: EntityManager;
    private readonly scene: Phaser.Scene;
    private readonly player: Entity;
    private readonly enemies: Entity[];
    private playerAlive: boolean;
    private enemiesAlive: boolean;
    private gameOver: boolean;
    private combatRunning: boolean;
    private numberOfRounds: number = 0;

    private reactionKeyVisible: boolean;
    private reactionKeyHit: boolean;
    private battleAnimationSystem: BattleAnimationSystem;
    private battleInterface: BattleInterface;
    private actionIconsManager: ActionIconsManager;
    private defenseMultiplier: number;
    private readonly healthSystem: HealthSystem;
    private selectedEnemyID: string = "";
    private playerBaseDamage: number = 0;

    private sceneTransitionSystem: SceneTransitionSystem;

    private darkWorldScene: DarkWorldScene;

    constructor(
        entityManager: EntityManager,
        scene: Phaser.Scene,
        player: Entity,
        enemies: Entity[],
        enemyIDs: string | string[],
        darkWorldScene: DarkWorldScene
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
        this.darkWorldScene = darkWorldScene;
    }

    public create(): void {
        this.registerCrystalInstructionEvents();

        const enemyIDs = this.getEnemyIDs();
        this.actionIconsManager.initializeParticipantsIcons(enemyIDs);

        this.scene.events.on(CombatEvents.ROUND_START, () => {
            this.actionIconsManager.activateIcons();
            this.resetDefenseMultiplier();
            this.numberOfRounds++;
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
                this.scene.events.emit(GUIEvents.SHOW_BLOCK_INSTRUCTION);
                this.scene.time.delayedCall(10000, () => {
                this.scene.events.emit(GUIEvents.HIDE_BLOCK_INSTRUCTION);
               });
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

    /**
     * Handles the reaction key event triggered during the player's turn.
     *
     * - Displays a large "E" text in the center of the screen, prompting the player to react.
     * - Waits for approximately 1 second to check if the reaction key is pressed.
     * - Emits a `CombatEvents.REACTION_KEY_DONE` event with the damage multiplier value:
     *   - `Combat.DAMAGE_MULTIPLIER` if the reaction key was pressed.
     *   - `1` otherwise.
     *
     * @emits '`CombatEvents.REACTION_KEY_DONE`' - Contains the damage multiplier based on reaction.
     */
    private onTriggerReactionKey(): void {
        let multiplierValue = 1;
        const text = this.showReactionKey();

        this.scene.time.delayedCall(1000, () => {


            if(this.reactionKeyHit) {
                multiplierValue = Combat.DAMAGE_MULTIPLIER; // 1.5
                this.scene.events.emit(GUIEvents.SHOW_PERFECTATTACK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_PERFECTATTACK_INSTRUCTION);
                });
            } else {
                this.scene.events.emit(GUIEvents.SHOW_DELAYEDATTACK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_DELAYEDATTACK_INSTRUCTION);
                });
            }
            this.scene.events.emit(CombatEvents.REACTION_KEY_DONE, multiplierValue);
            this.hideReactionKey(text);
        });
    }

    /**
     * Handles the block key event triggered during the enemy's attack.
     *
     * - Displays a large "E" text in the center of the screen, prompting the player to block.
     * - Waits for approximately 1 second to check if the block key is pressed.
     * - Emits a `CombatEvents.BLOCK_KEY_DONE` event with the damage reduction value:
     *   - `Combat.BLOCK_DAMAGE_REDUCTION` if the block key was pressed.
     *   - `1` otherwise.
     *
     * @emits 'CombatEvents.BLOCK_KEY_DONE' - Contains the block multiplier based on player input.
     */
    private onTriggerBlockKey(): void {
        let blockValue = 1;
        const text = this.showReactionKey();

        this.scene.time.delayedCall(1000, () => {
            if(this.reactionKeyHit) {
                blockValue = Combat.BLOCK_DAMAGE_REDUCTION;
                if(this.numberOfRounds >= 1) {
                    this.scene.events.emit(GUIEvents.SHOW_PERFECTBLOCK_INSTRUCTION);
                    this.scene.time.delayedCall(5000, () => {
                        this.scene.events.emit(GUIEvents.HIDE_PERFECTBLOCK_INSTRUCTION);
                    });
                }
            } else if(this.numberOfRounds >= 1) {
                this.scene.events.emit(GUIEvents.SHOW_DELAYEDBLOCK_INSTRUCTION);
                this.scene.time.delayedCall(5000, () => {
                    this.scene.events.emit(GUIEvents.HIDE_DELAYEDBLOCK_INSTRUCTION);
                });
            }

            this.scene.events.emit(CombatEvents.BLOCK_KEY_DONE, blockValue);
            this.hideReactionKey(text);
        });
    }

    /**
     * Hides the reaction key prompt from the screen.
     *
     * - Destroys the text object representing the reaction key.
     * - Resets the `reactionKeyHit` and `reactionKeyVisible` states to `false`.
     *
     * @param text - The text object representing the reaction key prompt.
     */
    private hideReactionKey(text: Text): void {
        text.destroy();
        this.reactionKeyHit = false;
        this.reactionKeyVisible = false;
    }

    /**
     * Displays a reaction key prompt on the screen.
     *
     * - Adds a large "E" text at the center of the screen to prompt player interaction.
     * - Sets the text's depth to ensure visibility over other game elements.
     *
     * @returns {Text} The created text object for the reaction key prompt.
     */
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

    /**
     * Processes the player's reaction to the reaction key event.
     *
     * - Checks if an enemy is selected for the attack.
     * - Calculates the total damage using the player's base damage and the reaction multiplier.
     * - Emits a `CombatEvents.PLAYER_ATTACKS` event with the calculated attack data.
     *
     * @param reactionMultiplier - The multiplier value based on the player's reaction.
     * @emits 'CombatEvents.PLAYER_ATTACKS' - Contains the attack data for the selected enemy.
     */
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
     * Processes the player's reaction to the block key event.
     *
     * - Returns the block multiplier based on the player's reaction to reduce incoming damage.
     *
     * @param blockValue - The damage reduction multiplier.
     * @returns {number} The block multiplier.
     */
    private onBlockKeyDone(blockValue: number): number {
        return blockValue;
    }

    /**
     * Monitors player input for the reaction key during each frame.
     *
     * - Checks if the "E" key is pressed using `JustDown`.
     * - Sets `reactionKeyHit` to `true` if the key is pressed.
     */
    private handleReactionInput(): void {
        const inputComponent = this.player.getComponent<InputComponent>(ComponentID.INPUT);
        const eKey = inputComponent.keys["E"];

        if(this.scene.input.keyboard) {
            this.scene.input.keyboard.addKey(eKey);
        }

        if(Phaser.Input.Keyboard.JustDown(eKey)) {
            this.reactionKeyHit = true;
            this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
        }
    }

    /**
     * Determines the outcome of the combat.
     *
     * @returns {"win" | "lose" | null} The combat outcome:
     * - `"win"`: If all enemies are defeated.
     * - `"lose"`: If the player is defeated.
     * - `null`: If the combat is still ongoing.
     */
    private getCombatOutcome(): "win" | "lose" | null {
        if(!this.playerAlive) { return "lose"; }
        if(!this.enemiesAlive) { return "win"; }
        return null;
    }

    /**
     * Retrieves the IDs of all enemies in the combat.
     *
     * - Iterates through the list of enemies and extracts their IDs from the `IDComponent`.
     * - Throws an error if an enemy lacks an `IDComponent`.
     *
     * @returns {string[]} An array of enemy IDs.
     * @throws {Error} If an enemy lacks an `IDComponent`.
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

    /**
     * Checks if the player is still alive based on their health.
     *
     * - Retrieves the `HealthComponent` of the player and evaluates their current health.
     *
     * @returns {boolean} `true` if the player is alive, `false` otherwise.
     * @throws {Error} If the player's `HealthComponent` is missing.
     */
    private checkPlayerAlive(): boolean {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        return healthComponent.currentHealth > 0;
    }

    /**
     * Checks if any enemies are still alive based on their health.
     *
     * - Iterates through the list of enemies and evaluates their `HealthComponent`.
     *
     * @returns {boolean} `true` if at least one enemy is alive, `false` otherwise.
     * @throws {Error} If an enemy's `HealthComponent` is missing.
     */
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

    /**
     * Stops the combat by setting the `combatRunning` flag to `false`.
     */
    private stopCombat(): void {
        this.combatRunning = false;
    }

    /**
     * Initiates the enemies' attack sequence.
     *
     * - Iterates through all enemies and triggers an attack for each.
     * - Uses a delay between attacks to create a sequential animation.
     * - For each enemy:
     *   - Verifies their health status.
     *   - Retrieves their attack damage and ID components.
     *   - Triggers the `CombatEvents.BLOCK_KEY_DONE` event to calculate damage reduction.
     *   - Animates the enemy's attack using `BattleAnimationSystem`.
     * - Ends the sequence by evaluating combat parameters and determining the round status.
     *
     * @emits '`CombatEvents.ENEMY_ATTACKS`' - Emits the calculated attack damage.
     * @emits '`CombatEvents.TRIGGER_BLOCK_KEY`' - Prompts the player to react to the attack.
     * @emits '`CombatEvents.ROUND_OVER`' - Signals the end of the round.
     * @throws {Error} If required components (Health, AttackDamage, ID) are missing for an enemy.
     */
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

    /**
     * Executes the player's attack on a specific enemy.
     *
     * - Retrieves the target enemy using its ID.
     * - Reduces the enemy's health based on the player's attack damage.
     * - If the enemy's health drops to 0 or below:
     *   - Triggers a fade-out animation and removes the enemy from the combat.
     * - Delays the evaluation of combat parameters to allow animations to complete.
     *
     * @param {PlayerAttackData} data - Contains the attack damage and target enemy ID.
     * @emits '`CombatEvents.PLAYER_ATTACKS`' - Updates the combat state after the attack.
     * @throws {Error} If the target enemy lacks a `HealthComponent`.
     */
    private executePlayerAttack(data: PlayerAttackData): void {
        const enemy = this.entityManager.getEntity(data.attackedEnemyID);

        if(!enemy) {
            console.error(`Enemy with ID ${data.attackedEnemyID} not found.`);
            return;
        }

        const enemyHealthComponent = enemy.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!enemyHealthComponent) { throw new Error("No HealthComponent found."); }

        this.healthSystem.decreaseCurrentHealth(enemyHealthComponent, data.attackDamage, 1);
        if(enemyHealthComponent.currentHealth <= 0) {
            this.fadeOutAndRemove(enemy);
        }

        this.scene.time.delayedCall(7000, () => {
            this.evaluateCombatParameters();
            if(this.gameOver) { this.handleGameOver(); }
        });
    }

    /**
     * Executes an enemy's attack on the player.
     *
     * - Reduces the player's health based on the enemy's attack damage and the defense multiplier.
     * - If the player's health drops to 0 or below:
     *   - Triggers a fade-out animation for the player.
     * - Evaluates the combat parameters to determine if the game is over.
     *
     * @param {number} attackDamage - The calculated attack damage from the enemy.
     * @throws {Error} If the player's `HealthComponent` is missing.
     */
    private executeEnemyAttack(attackDamage: number): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        this.healthSystem.decreaseCurrentHealth(healthComponent, attackDamage, this.defenseMultiplier);
        if(healthComponent.currentHealth <= 0) { this.fadeOutPlayer(); }

        this.scene.time.delayedCall(4000, () => {
            this.evaluateCombatParameters();
            if(this.gameOver) { this.handleGameOver(); }
        });
    }

    /**
     * Evaluates the current combat state to check if the player or enemies are still alive.
     *
     * - Updates the `playerAlive` and `enemiesAlive` flags.
     * - Sets `gameOver` to `true` if either the player or all enemies are defeated.
     * - Stops the combat if the game is over.
     */
    private evaluateCombatParameters(): void {
        this.enemiesAlive = this.checkEnemiesAlive();
        this.playerAlive = this.checkPlayerAlive();

        if(!this.enemiesAlive || !this.playerAlive) {
            this.gameOver = true;
            this.stopCombat();
        }
    }

    /**
     * Handles the end of combat based on the outcome.
     *
     * - Determines the combat outcome (`win` or `lose`).
     * - Deletes all remaining enemies from the combat.
     * - Displays a victory or defeat message.
     * - Delays the transition to the LightWorld scene to allow the message to be read.
     * - Emits the `CombatEvents.COMBAT_STOP` event to signal the end of the combat.
     *
     * @emits '`CombatEvents.COMBAT_STOP`' - Signals that combat has ended.
     */
    private handleGameOver(): void {
        const outcome = this.getCombatOutcome();
        this.deleteEnemies();

        const endMessage = outcome === "win" ? "You Win!" : "You Lose!";
        this.displayEndMessage(endMessage);

        const delayBeforeTransition = 4000;
        this.scene.time.delayedCall(delayBeforeTransition, () => {
            this.sendPlayerToLightWorld(outcome);
        });

        this.scene.events.emit(CombatEvents.COMBAT_STOP);

        this.destroy();
    }

    /**
     * Displays a message indicating the combat's outcome ("You Win!" or "You Lose!").
     *
     * - Adds a large text object to the center of the screen with the specified message.
     * - Destroys the text after a fixed duration.
     *
     * @param {string} message - The message to display (e.g., "You Win!" or "You Lose!").
     */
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

    /**
     * Resets the player's health to its maximum value.
     *
     * - Retrieves the player's `HealthComponent` and sets their current health to the maximum.
     * @throws {Error} If the player's `HealthComponent` is missing.
     */
    private resetPlayerHealth(): void {
        const healthComponent = this.player.components.get(ComponentID.HEALTH) as HealthComponent | undefined;
        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        healthComponent.currentHealth = healthComponent.maxHealth;
    }

    /**
     * Transitions the player back to the LightWorld scene after combat.
     *
     * - Resets the player's health to full.
     * - Adjusts the player's position to avoid triggering the combat zone again.
     * - Stops the current scene and starts the LightWorld scene.
     *
     * @param {string} outcome - If the player won or lost.
     */
    private sendPlayerToLightWorld(outcome: string | null): void {
        this.resetPlayerHealth();
        this.offsetPlayerPosition();

        this.scene.events.emit(SoundEvents.BG_STOP);

        if(this.darkWorldScene.getLevelID() === "npc_witch" && outcome === "win") {
            this.sceneTransitionSystem = new SceneTransitionSystem(this.scene, "EndScene", undefined);
            this.sceneTransitionSystem.create();
            return;
        }

        this.sceneTransitionSystem = new SceneTransitionSystem(this.scene, "LightWorldScene", undefined);
        this.sceneTransitionSystem.create();
    }

    public destroy(): void {
        this.scene.events.removeAllListeners(CombatEvents.ROUND_START);
        this.scene.events.removeAllListeners(CombatEvents.ATTACK_SELECTED);
        this.scene.events.removeAllListeners(CombatEvents.PLAYER_ATTACKS);
        this.scene.events.removeAllListeners(CombatEvents.ENEMY_ATTACK_START);
        this.scene.events.removeAllListeners(CombatEvents.ENEMY_ATTACKS);
        this.scene.events.removeAllListeners(CombatEvents.ROUND_OVER);
        this.scene.events.removeAllListeners(CombatEvents.TRIGGER_REACTION_KEY);
        this.scene.events.removeAllListeners(CombatEvents.REACTION_KEY_DONE);
        this.scene.events.removeAllListeners(CombatEvents.TRIGGER_BLOCK_KEY);
        this.scene.events.removeAllListeners(CombatEvents.BLOCK_KEY_DONE);

        this.scene.input.keyboard?.removeAllListeners("keydown-E");
    }

    /**
     * Adjusts the player's position slightly to avoid re-triggering the combat zone.
     *
     * - Saves the updated player position to the `StateManager`.
     */
    private offsetPlayerPosition(): void {
        const stateManager = StateManager.getInstance();
        const position = stateManager.loadPlayerPosition();
        console.warn("Player position has been offset. To not re-trigger combat. This will be fixed in the future!");
        stateManager.savePlayerPosition(position.x + 250, position.y);
    }

    /**
     * Removes all enemies from the entity manager.
     *
     * - Iterates through the list of enemies and removes each one.
     */
    private deleteEnemies(): void {
        this.enemies.forEach((enemy) => {
            this.entityManager.removeEntity(enemy);
        });
    }

    /**
     * Fades out and removes an enemy entity from the combat.
     *
     * - Retrieves the enemy's `SpriteComponent` and initiates a fade-out animation.
     * - Removes the enemy from the entity manager after the animation completes.
     * - Updates the battle interface and action icons state.
     *
     * @param {Entity} enemy - The enemy to fade out and remove.
     * @throws {Error} If the enemy's `SpriteComponent` is missing.
     */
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

    /**
     * Fades out the player's sprite when they are defeated.
     *
     * - Retrieves the player's `SpriteComponent` and initiates a fade-out animation.
     * - Destroys the sprite after the animation completes.
     *
     * @throws {Error} If the player's `SpriteComponent` is missing.
     */
    private fadeOutPlayer(): void {
        const spriteComponent = this.player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("No SpriteComponent found for the player."); }

        const sprite = spriteComponent.sprite;

        this.scene.time.delayedCall(4500, () => {
            this.scene.tweens.add({
                targets: sprite,
                alpha: 0,
                duration: 1000,
                onComplete: () => {
                    sprite.destroy();
                },
            });
        });
    }

    /**
     * Checks if a specific enemy is alive based on its health and status.
     *
     * - Verifies the enemy's `HealthComponent` and `StatusComponent`.
     * - Returns `false` if the enemy is hidden or has 0 health.
     *
     * @param {string} enemyID - The ID of the enemy to check.
     * @returns {boolean} `true` if the enemy is alive, `false` otherwise.
     * @throws {Error} If the enemy cannot be found.
     */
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

    /**
     * Hides an enemy entity by reducing its health to 0 and disabling its sprite.
     *
     * - Retrieves and modifies the enemy's `HealthComponent`, `StatusComponent`, and `SpriteComponent`.
     * - Sets the sprite's alpha to 0 and disables interaction.
     *
     * @param {Entity} enemy - The enemy to hide.
     * @throws {Error} If the enemy lacks required components (Health, Sprite, or Status).
     */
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

        this.entityManager.removeEntity(enemy);
    }

    /**
     * Updates the battle interface with the current state of the player and enemies.
     */
    public updateBattleInterface(): void {
        this.battleInterface.update(this.player, this.enemies);
    }

    /**
     * Sets the defense multiplier used to reduce incoming damage.
     *
     * @param {number} value - The defense multiplier.
     */
    public setDefenseMultiplier(value: number): void {
        this.defenseMultiplier = value;
    }

    /**
     * Resets the defense multiplier to its default value of `1`.
     */
    private resetDefenseMultiplier(): void {
        this.defenseMultiplier = 1;
    }

    /**
     * Retrieves the instance of the `HealthSystem` used for managing health-related operations.
     *
     * @returns {HealthSystem} The health system instance.
     */
    public getHealthSystem(): HealthSystem {
        return this.healthSystem;
    }
}