import Phaser from "phaser";
import {BattleAnimationSystem} from "../BattleAnimationSystem.ts";
import {EntityManager} from "../../Entity/EntityManager.ts";
import { CombatEvents } from "../../Constants/CombatEvents.ts";
import {Combat} from "../../Constants/Combat.ts";
import {CombatSystem} from "../DarkWorld/CombatSystem.ts";

export class AttackManager {
    private scene: Phaser.Scene;
    private selectedIconIndex: number = 0;
    private attackIcons: Phaser.GameObjects.Image[] = [];
    private iconsContainer: Phaser.GameObjects.Container | null = null;
    private battleAnimationSystem: BattleAnimationSystem;
    private keyboardListenersBound: boolean = false;
    private onCloseCallback: (() => void) | null = null;
    private enemyIDs: string[] = [];
    private combatSystem: CombatSystem;
    private damageMultiplier: number = 1;

    constructor(scene: Phaser.Scene, entityManager: EntityManager, combatSystem: CombatSystem) {
        this.scene = scene;
        this.battleAnimationSystem = new BattleAnimationSystem(entityManager);
        this.combatSystem = combatSystem;
    }


    /**
     * Opens the attack icons interface.
     * Initializes icons if they are not already created, shows the icon container,
     * and enables keyboard navigation for selecting icons.
     *
     * @param enemyType - The type of enemy ("boss" or "minion").
     * @param enemyIDs - Array of enemy IDs to associate with attack icons.
     * @param onCloseCallback - Optional callback function executed when the interface is closed.
     */
    public openIcons(enemyType: "boss" | "minion", enemyIDs: string[], onCloseCallback?: () => void): void {
        this.enemyIDs = enemyIDs;

        if(!this.enemyIDs || this.enemyIDs.length === 0) {
            console.error("Enemy IDs are not initialized!");
        }

        if(!this.iconsContainer) {
            this.createIcons(enemyType);
        }

        if(onCloseCallback) {
            this.onCloseCallback = onCloseCallback;
        }

        this.activateIcons();
    }

    /**
     * Creates attack icons and a container for displaying them.
     * The configuration depends on the type of enemy ("boss" or "minion").
     *
     * @param enemyType - Specifies whether the icons are for a boss or minions.
     */
    private createIcons(enemyType: "boss" | "minion"): void {
        this.iconsContainer = this.scene.add.container(250, 400);
        let iconsConfig;

        if(enemyType === "boss") {
            iconsConfig = [
                { key: "attackIcon1_boss", x: 120, y: 0 },
            ];
        } else {
            iconsConfig = [
                { key: "attackIcon1_light", x: 0, y: 20 },
                { key: "attackIcon2_light", x: 120, y: 0 },
                { key: "attackIcon3_light", x: 240, y: 20 },
            ];
        }

        iconsConfig.forEach((config, index) => {
            const icon = this.scene.add.image(config.x, config.y, config.key);
            this.iconsContainer?.add(icon);
            this.attackIcons.push(icon);
            if(index === 0) {
                icon.setTexture(config.key.replace("_light", "_dark"));
            }
        });
    }

    /**
     * Activates the attack icons interface.
     * Makes the icons visible and enables keyboard controls for navigation and selection.
     */
    private activateIcons(): void {
        if(!this.iconsContainer) {
            console.error("Icons container is not initialized.");
            return;
        }
        this.iconsContainer.setVisible(true);
        this.enableKeyboardListeners();
    }

    /**
     * Deactivates the attack icons interface.
     * Hides the icons and disables keyboard controls.
     */
    private deactivateIcons(): void {
        if(!this.iconsContainer) { return; }
        this.iconsContainer.setVisible(false);
        this.disableKeyboardListeners();
    }

    /**
     * Enables keyboard listeners for navigating and selecting attack icons.
     * Listens for ESC, LEFT, RIGHT, and ENTER key events.
     */
    private enableKeyboardListeners(): void {
        if(!this.scene.input.keyboard) { return; }
        if(this.keyboardListenersBound) { return; }
        this.scene.input.keyboard.on("keydown-ESC", () => this.closeAttackIcons(), this);
        this.scene.input.keyboard.on("keydown-LEFT", () => this.switchIcon(-1), this);
        this.scene.input.keyboard.on("keydown-RIGHT", () => this.switchIcon(1), this);
        this.scene.input.keyboard.on("keydown-ENTER", this.performAction, this);

        this.keyboardListenersBound = true;
    }

    /**
     * Disables keyboard listeners for navigating and selecting attack icons.
     * Stops listening for key events to prevent unnecessary input handling.
     */
    private disableKeyboardListeners(): void {
        if(!this.scene.input.keyboard) { return; }
        if(!this.keyboardListenersBound) { return; }
        this.scene.input.keyboard.off("keydown-ESC");
        this.scene.input.keyboard.off("keydown-LEFT");
        this.scene.input.keyboard.off("keydown-RIGHT");
        this.scene.input.keyboard.off("keydown-ENTER");

        this.keyboardListenersBound = false;
    }

    /**
     * Closes the attack icons interface.
     * Hides the icon container, disables keyboard controls, and calls the onClose callback if set.
     */
    private closeAttackIcons(): void {
        if(this.iconsContainer) {
            this.iconsContainer.setVisible(false);
        }
        this.disableKeyboardListeners();

        if(this.onCloseCallback) {
            this.onCloseCallback();
            this.onCloseCallback = null;
        }
    }

    /**
     * Switches the currently selected attack icon based on the direction.
     * Updates the selected index and changes the texture of the previous and current icons.
     *
     * @param direction - The direction to switch (-1 for left, 1 for right).
     */
    private switchIcon(direction: number): void {
        const previousIcon = this.attackIcons[this.selectedIconIndex];
        previousIcon.setTexture(`${previousIcon.texture.key.replace("_dark", "_light")}`);
        this.selectedIconIndex = (
            this.selectedIconIndex + direction + this.attackIcons.length
        ) % this.attackIcons.length;
        const currentIcon = this.attackIcons[this.selectedIconIndex];
        currentIcon.setTexture(`${currentIcon.texture.key.replace("_light", "_dark")}`);
    }

    /**
     * Executes the action associated with the currently selected attack icon.
     * Determines the enemy type and performs the appropriate attack animation.
     */
    private performAction(): void {
        const selectedIcon = this.attackIcons[this.selectedIconIndex];
        const enemyID = this.enemyIDs[this.selectedIconIndex];

        if(!enemyID) {
            console.warn(`No enemy ID found for selected index: ${this.selectedIconIndex}`);
            return;
        }

        if(!this.combatSystem.isEnemyAlive(enemyID)) {
            this.displayWarning("Dieses Ziel ist nicht mehr verfügbar.");
        }

        switch (selectedIcon.texture.key) {
            case "attackIcon1_boss":
                this.battleAnimationSystem.milaMoveToAttack(enemyID);
                break;

            case "attackIcon1_dark":
            case "attackIcon2_dark":
            case "attackIcon3_dark":
                this.battleAnimationSystem.milaMoveToAttack(enemyID);
                break;

            default:
                console.warn(`Unknown action for texture key: ${selectedIcon.texture.key}`);
                break;
        }

        this.applyDamage(enemyID);
        this.resetDamageMultiplier();
        this.deactivateIcons();
    }

    /**
     * Displays a temporary warning message on the screen.
     *
     * @param {string} message - The warning message to display.
     */
    private displayWarning(message: string): void {
        const warningText = this.scene.add.text(
            360,
            300,
            message,
            {
                font: "24px Gurmukhi",
                color: "#ffffff",
                align: "center",
            }
        ).setOrigin(0.5);

        this.scene.time.delayedCall(2000, () => {
            warningText.destroy();
        });
    }

    /**
     * Applies damage to the specified enemy.
     * Emits an event to notify the combat system of the attack.
     *
     * @param {string} enemyID - The ID of the enemy being attacked.
     */
    private applyDamage(enemyID: string): void {
        const baseDamage = Combat.PLAYER_ATTACK_DAMAGE;
        const finalDamageWithPotion = baseDamage * this.damageMultiplier;

        this.scene.events.emit(CombatEvents.ATTACK_SELECTED, {
            enemyID: enemyID,
            baseDamage: finalDamageWithPotion,
        });
    }

    /**
     * Sets the damage multiplier, which is used to modify attack damage.
     *
     * @param {number} multiplier - The damage multiplier to apply.
     */
    public setDamageMultiplier(multiplier: number): void {
        this.damageMultiplier = multiplier;
    }

    /**
     * Resets the damage multiplier to its default value (1).
     */
    private resetDamageMultiplier(): void {
        this.damageMultiplier = 1;
    }

    /**
     * Updates the state of the attack icons based on the enemies' statuses.
     * Icons for dead or unavailable enemies are disabled and semi-transparent.
     */
    public updateIconsState(): void {
        this.attackIcons.forEach((icon, index) => {
            const enemyID = this.enemyIDs[index];

            if(!this.combatSystem.isEnemyAlive(enemyID)) {
                icon.setAlpha(0.5);
                icon.setInteractive(false);
            } else {
                icon.setAlpha(1);
                icon.setInteractive(true);
            }
        });
    }
}