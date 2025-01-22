import Phaser from "phaser";
import {BattleAnimationSystem} from "../BattleAnimationSystem.ts";
import {EntityManager} from "../../Entity/EntityManager.ts";
import { CombatEvents } from "../../Constants/CombatEvents.ts";
import {Combat} from "../../Constants/Combat.ts";
import {CombatSystem} from "../DarkWorld/CombatSystem.ts";
import { SoundEvents } from "../../Constants/SoundEvents.ts";

export class AttackManager {
    private scene: Phaser.Scene;
    private selectedIconIndex: number = 0; // Index of the currently selected attack icon
    private attackIcons: Phaser.GameObjects.Image[] = []; // Array of attack icon sprites
    private iconsContainer: Phaser.GameObjects.Container | null = null; // Container for attack icons
    private battleAnimationSystem: BattleAnimationSystem; // Reference to the battle system
    private keyboardListenersBound: boolean = false; // Flag to check if keyboard listeners are active
    private onCloseCallback: (() => void) | null = null; // Callback for closing the inventory
    private enemyIDs: string[] = []; // Stores enemy IDs corresponding to icons


    private combatSystem: CombatSystem;

    private damageMultiplier: number = 1;

    constructor(scene: Phaser.Scene, entityManager: EntityManager, combatSystem: CombatSystem) {
        this.scene = scene;
        this.battleAnimationSystem = new BattleAnimationSystem(entityManager);
        this.combatSystem = combatSystem; // Сохраняем ссылку на CombatSystem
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
    public createIcons(enemyType: "boss" | "minion"): void {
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
    public activateIcons(): void {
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
    public deactivateIcons(): void {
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
        console.log("Inventory closed. Switched back to ActionIcons.");

        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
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

        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
    }

    /**
     * Executes the action associated with the currently selected attack icon.
     * Determines the enemy type and performs the appropriate attack.
     */
    private performAction(): void {
        const selectedIcon = this.attackIcons[this.selectedIconIndex];
        const enemyID = this.enemyIDs[this.selectedIconIndex];

        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);

        if(!enemyID) {
            console.warn(`No enemy ID found for selected index: ${this.selectedIconIndex}`);
            return;

        }

        // Проверяем, жив ли враг через CombatSystem
        if(!this.combatSystem.isEnemyAlive(enemyID)) {
            const warningText = this.scene.add.text(
                360,
                300,
                "Dieses Ziel ist nicht mehr verfügbar.",
                {
                    font: "24px Gurmukhi",
                    color: "#ffffff",
                    align: "center",
                }
            ).setOrigin(0.5);

            // Убираем текст через 2 секунды
            this.scene.time.delayedCall(2000, () => {
                warningText.destroy();
            });

            this.scene.events.emit(SoundEvents.SELECTION_DISABLED);

            return;
        }

        switch (selectedIcon.texture.key) {
            case "attackIcon1_boss":
                console.log(`Attacking boss with ID: ${enemyID}`);
                this.battleAnimationSystem.milaMoveToAttack(enemyID);
                break;

            case "attackIcon1_dark":
            case "attackIcon2_dark":
            case "attackIcon3_dark":
                console.log(`Attacking minion with ID: ${enemyID}`);
                this.battleAnimationSystem.milaMoveToAttack(enemyID);
                break;

            default:
                console.warn(`Unknown action for texture key: ${selectedIcon.texture.key}`);
                break;
        }
// 1) Считаем базовый урон игрока (учитывая зелье, если multiplier > 1)
        //    Допустим, Combat.PLAYER_ATTACK_DAMAGE = 5
        const baseDamage = Combat.PLAYER_ATTACK_DAMAGE;
        const finalDamageWithPotion = baseDamage * this.damageMultiplier;
        console.log("baseDamage" + baseDamage + "finalDamage" + finalDamageWithPotion);

        // 2) НЕ вызываем PLAYER_ATTACKS здесь — вместо этого
        //    передаём всё в событие ATTACK_SELECTED
        this.scene.events.emit(CombatEvents.ATTACK_SELECTED, {
            enemyID: enemyID,
            baseDamage: finalDamageWithPotion
        });

        // Сбрасываем multiplier на 1 (после удара)
        this.resetDamageMultiplier();

        // Закрываем иконки
        this.deactivateIcons();
    }

    public setDamageMultiplier(multiplier: number): void {
        this.damageMultiplier = multiplier;
        console.log(`Damage multiplier (зелье) set to: ${this.damageMultiplier}`);
    }

    private resetDamageMultiplier(): void {
        this.damageMultiplier = 1;
        console.log("Potion damage multiplier reset to 1.");
    }

    public updateIconsState(): void {
        this.attackIcons.forEach((icon, index) => {
            const enemyID = this.enemyIDs[index];

            if(!this.combatSystem.isEnemyAlive(enemyID)) {
                console.log(`Enemy with ID ${enemyID} is hidden or dead.`);
                icon.setAlpha(0.5);
                icon.setInteractive(false); // Отключаем возможность выбора
            } else {
                console.log(`Enemy with ID ${enemyID} is alive.`);
                icon.setAlpha(1);
                icon.setInteractive(true); // Включаем возможность выбора
            }
        });
    }

}