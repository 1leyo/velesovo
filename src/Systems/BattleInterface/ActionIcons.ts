import Phaser from "phaser";
import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { InventoryHelper } from "../../Helper/InventoryHelper.ts";
import { AttackManager } from "./AttackManager.ts";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { InventoryManager } from "./InventoryManager.ts";
import { PotionEffects } from "../../Constants/PotionEffects.ts";
import { CombatSystem } from "../DarkWorld/CombatSystem.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { HealthComponent } from "../../Components/HealthComponent.ts";
import { SoundEvents } from "../../Constants/SoundEvents.ts";
import { GUIEvents } from "../../Constants/GUIEvents.ts";

export class ActionIcons {
    private scene: Phaser.Scene;
    private inventoryManager: InventoryManager;
    private readonly inventoryComponent: InventoryComponent;
    private inventoryHelper: InventoryHelper | null = null;
    private readonly attackManager: AttackManager;
    private selectedIconIndex: number = 0;
    private actionIconsArray: Phaser.GameObjects.Image[] = [];
    private actionIconTextsArray: Phaser.GameObjects.Text[] = [];
    private actionIconsContainer: Phaser.GameObjects.Container;
    private iconSwitchingEventsBound: boolean = false;
    private currentEnemyType: "boss" | "minion" | null = null;
    private currentEnemyIDs: string[] = [];
    private potionUsed: boolean = false;
    private numberOfRounds: number = 0;
    private entityManager: EntityManager;
    private combatSystem: CombatSystem;

    constructor(
        scene: Phaser.Scene,
        inventoryComponent: InventoryComponent,
        entityManager: EntityManager,
        combatSystem: CombatSystem) {
        if(!inventoryComponent) { throw new Error("InventoryComponent is required."); }
        this.scene = scene;
        this.inventoryComponent = inventoryComponent;
        this.inventoryManager = new InventoryManager(scene);
        this.inventoryHelper = new InventoryHelper(inventoryComponent);
        this.attackManager = new AttackManager(scene, entityManager, combatSystem);
        this.entityManager = entityManager;
        this.combatSystem = combatSystem;
    }

    /**
     * Renders the action icons for potions, magic, and attack options.
     * Configures their positions, states, and appearance based on player attributes.
     *
     * @param {boolean} hasMagic - Indicates if the player has magic abilities.
     * If `false`, the magic icon is disabled.
     */
    public renderActionIcons(hasMagic: boolean): void {
        this.actionIconsContainer = this.scene.add.container(250, 400);

        const iconsConfig = [
            { type: "Potion", x: 0,   y: 20, text: "Tränke",  isDisabled: false },
            { type: "Magic",  x: 120, y: 0,  text: "Magie",   isDisabled: !hasMagic },
            { type: "Attack", x: 240, y: 20, text: "Angriff", isDisabled: false }
        ];

        iconsConfig.forEach((config, index) => {
            this.initializeIcon(
                config.type,
                config.x,
                config.y,
                config.text,
                config.isDisabled,
                this.actionIconsContainer
            );

            if(index === this.selectedIconIndex) {
                this.actionIconTextsArray[index].setVisible(true);
            }
        });
        this.renderControlInstructions();
    }

    /**
     * Creates and configures an action icon and its associated label.
     * Each icon represents a specific player action (e.g., Potion, Magic, Attack) and is added to the interface.
     *
     * - The icon is created using a texture key based on the action type (e.g., "iconPotion").
     * - Disabled icons are semi-transparent and non-interactive.
     * - The icon and its label are added to the specified container for grouping and layout.
     * - References to the icon and label are stored for updates (e.g., animations, visibility changes).
     *
     * @param {string} type - The action type for the icon (e.g., "Potion", "Magic", "Attack").
     * @param {number} x - The x-coordinate for the icon's position in the container.
     * @param {number} y - The y-coordinate for the icon's position in the container.
     * @param {string} text - The label text displayed below the icon.
     * @param {boolean} isDisabled - If `true`, the icon is dimmed and non-interactive.
     * @param {Phaser.GameObjects.Container} container - The parent container for the icon and label.
     */
    private initializeIcon(
        type: string,
        x: number,
        y: number,
        text: string,
        isDisabled: boolean,
        container: Phaser.GameObjects.Container
    ): void {
        const iconKey = `icon${type}`;
        const icon = this.scene.add.image(x, y, iconKey).setInteractive();

        if(isDisabled) { icon.setAlpha(0.5); }

        container.add(icon);
        this.actionIconsArray.push(icon);

        const iconText = this.createIconText(x, y, text);
        container.add(iconText);
        this.actionIconTextsArray.push(iconText);
    }

    /**
     * Creates a text object to be displayed below an action icon.
     *
     * @param {number} x - The x-coordinate of the text.
     * @param {number} y - The y-coordinate of the text (adjusted for positioning).
     * @param {string} text - The text content.
     * @returns {Phaser.GameObjects.Text} The created text object.
     */
    private createIconText(x: number, y: number, text: string): Phaser.GameObjects.Text {
        return this.scene.add.text(x, y - 70, text, {
            font: "bold 22px Gurmukhi",
            color: "#ffffff",
        }).setOrigin(0.5, 0.5).setVisible(false);
    }

    /**
     * Enables keyboard input for switching and selecting action icons.
     * Binds events for left, right, and enter keys to handle navigation and actions.
     */
    public enableIconSwitching(): void {
        if(!this.scene.input.keyboard) { return; }
        if(this.iconSwitchingEventsBound) { return; }

        this.scene.input.keyboard.on("keydown-LEFT", () => this.switchIcon(-1), this);
        this.scene.input.keyboard.on("keydown-RIGHT", () => this.switchIcon(1), this);
        this.scene.input.keyboard.on("keydown-ENTER", this.performAction, this);
        this.iconSwitchingEventsBound = true;
    }

    /**
     * Disables keyboard input for switching and selecting action icons.
     * Unbinds events for left, right, and enter keys.
     */
    private disableIconSwitching(): void {
        if(!this.scene.input.keyboard) { return; }
        if(!this.iconSwitchingEventsBound) { return; }

        this.scene.input.keyboard.off("keydown-LEFT");
        this.scene.input.keyboard.off("keydown-RIGHT");
        this.scene.input.keyboard.off("keydown-ENTER");

        this.iconSwitchingEventsBound = false;
    }

    /**
     * Activates the action icons interface.
     * Makes the icons container visible and enables input events for navigation and selection.
     */
    public activateIcons(): void {
        if(!this.actionIconsContainer) {
            console.error("actionIconsContainer is not initialized.");
            return;
        }
        this.actionIconsContainer.setVisible(true);
        this.enableIconSwitching();
    }

    /**
     * Deactivates the action icons interface.
     * Hides the icons container and disables input events for navigation and selection.
     */
    private deactivateIcons(): void {
        if(!this.actionIconsContainer) { return; }
        this.disableIconSwitching();
        this.actionIconsContainer.setVisible(false);
    }

    /**
     * Triggers the action corresponding to the currently selected icon.
     *
     * - Determines the selected icon by its texture key.
     * - Executes the appropriate action handler (e.g., potion, magic, or attack).
     * - Logs a warning if the selected icon does not match any predefined actions.
     */
    private performAction(): void {
        const selectedIcon = this.actionIconsArray[this.selectedIconIndex];

        switch (selectedIcon.texture.key) {
            case "iconPotion":
                this.handlePotionIcon();
                break;

            case "iconMagic":
                this.handleMagicIcon();
                break;

            case "iconAttack":
                this.handleAttackIcon();
                break;

            default:
                console.warn("Unknown action for the selected icon.");
        }
    }

    /**
     * Handles the action for the potion icon when selected.
     *
     * - Initializes the inventory helper if it is not already set.
     * - Checks if a potion has already been used this round; if so, displays a warning and exits.
     * - Deactivates the action icons and opens the potion inventory interface.
     * - Allows the player to select a potion, triggering its effects via `handlePotionEffects`.
     */
    private handlePotionIcon(): void {
        this.scene.events.emit(SoundEvents.INVENTORY);if(!this.inventoryHelper) {
            this.initializeInventory(this.inventoryComponent);
        }

        if(this.potionUsed) {
            this.displayTemporaryMessage("Tränke sind in dieser Runde nicht mehr verfügbar.");
            console.warn("Potion already used this round.");
                    this.scene.events.emit(SoundEvents.SELECTION_DISABLED);
            return;
        }

                this.deactivateIcons();

                this.registerCrystalInstructionEvents();

                this.inventoryManager.openPotionInventory(
                    this.actionIconsContainer,
                    this.inventoryHelper!,
                    this.inventoryComponent,
                    () => {
                        this.activateIcons();
                    },
                    (potionKey) => {
                this.handlePotionEffects(potionKey);
            }
        );
    }

    /**
     * Applies the effects of the selected potion based on its key.
     *
     * - Marks the potion as used for the current round by calling `setPotionUsed`.
     * - Determines the type of potion based on the key and applies its effects:
     *    - **Attack Potions**: Adjusts the player's damage multiplier using the `attackMultiplier` effect.
     *    - **Health Potions**: Restores health by delegating to `applyHealthPotion`.
     *    - **Defense Potions**: Reduces incoming damage using the `damageReduction` effect.
     * - Logs a warning if the potion type is unrecognized.
     *
     * @param {string} potionKey - The key identifying the selected potion.
     */
    private handlePotionEffects(potionKey: string): void {
        this.setPotionUsed(true);
        const potionEffects = PotionEffects.EFFECTS[potionKey];

        switch (true) {
            case potionKey.includes("collectible_potion_attack"):
                if(potionEffects?.attackMultiplier) {
                    this.attackManager.setDamageMultiplier(potionEffects.attackMultiplier);
                }
                break;

            case potionKey.includes("collectible_potion_health"):
                this.applyHealthPotion(potionEffects);
                break;

            case potionKey.includes("collectible_potion_defense"):
                if(potionEffects?.damageReduction) {
                    this.combatSystem.setDefenseMultiplier(potionEffects.damageReduction);
                }
                break;

            default:
                console.warn("Unknown potion type:", potionKey);
        }
    }

    /**
     * Applies a health potion effect to the player by increasing their current health.
     *
     * - Locates the player entity in the `EntityManager`.
     * - Retrieves the player's `HealthComponent` to apply health restoration.
     * - Increases the current health by the specified amount from the potion's effects.
     * - Updates the battle interface to reflect the new health status.
     *
     * @param {{ healthChange?: number }} [potionEffects] - An object containing the health restoration amount.
     * If `healthChange` is undefined or zero, no changes are applied.
     * @throws {Error} If the player entity or `HealthComponent` cannot be found.
     */
    private applyHealthPotion(potionEffects?: { healthChange?: number }): void {
        const playerEntity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity =>
                this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player"
            );

        if(!playerEntity) { throw new Error("No Player found."); }

        const healthComponent = this.entityManager.getComponent<HealthComponent>(
            playerEntity.id!,
            ComponentID.HEALTH
        );

        if(!healthComponent) { throw new Error("No HealthComponent found."); }

        if(potionEffects?.healthChange) {
            this.combatSystem.getHealthSystem().increaseCurrentHealth(healthComponent, potionEffects.healthChange);
            this.combatSystem.updateBattleInterface();
        }
    }

    /**
     * Handles the interaction with the magic icon.
     * Displays a message indicating that magic is unavailable.
     */
    private handleMagicIcon(): void {
        this.displayTemporaryMessage("Magie ist derzeit nicht verfügbar.");
        this.scene.events.emit(SoundEvents.SELECTION_DISABLED);
    }

    /**
     * Handles the player's interaction with the attack icon.
     *
     * - Deactivates the action icons to transition into the attack interface.
     * - Validates the current enemy type and IDs before proceeding.
     * - Opens the attack interface via the `AttackManager`, passing the enemy type and IDs.
     * - Reactivates the action icons if validation fails or after the attack interface is closed.
     * - Resets the potion usage state, allowing potions to be reused in subsequent turns.
     *
     * @throws {Error} Logs an error if the current enemy type or IDs are not set.
     */
    private handleAttackIcon(): void {
        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);

                this.deactivateIcons();

        this.scene.events.emit(GUIEvents.HIDE_ATTACK_INSTRUCTION);
                this.numberOfRounds++;
                if(this.numberOfRounds === 2) {
                    this.scene.events.emit(GUIEvents.HIDE_BLOCK_INSTRUCTION);
                }

                if(!this.currentEnemyType || this.currentEnemyIDs.length === 0) {
                    console.error("currentEnemyType or currentEnemyIDs are not set.");
                    this.activateIcons();
            return;
        }

        this.attackManager.openIcons(
            this.currentEnemyType,
            this.currentEnemyIDs,
            () => {
                this.activateIcons();
            }
        );

        this.setPotionUsed(false);
    }

    /**
     * Switches between action icons based on direction input.
     * Highlights the newly selected icon and updates its text visibility.
     *
     * @param {number} direction - The direction to switch (-1 for left, 1 for right).
     */
    private switchIcon(direction: number): void {
        this.actionIconTextsArray[this.selectedIconIndex].setVisible(false);
        this.selectedIconIndex += direction;
        if(this.selectedIconIndex < 0) {
            this.selectedIconIndex = this.actionIconsArray.length - 1;
        }
        if(this.selectedIconIndex >= this.actionIconsArray.length) {
            this.selectedIconIndex = 0;
        }

        const selectedIcon = this.actionIconsArray[this.selectedIconIndex];
        const selectedText = this.actionIconTextsArray[this.selectedIconIndex];
        this.animateSelection(selectedIcon, selectedText);

        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
        this.scene.events.emit(GUIEvents.SHOW_ATTACK_INSTRUCTION);
    }

    /**
     * Animates the selection of an icon and its associated text.
     *
     * @param {Phaser.GameObjects.Image} icon - The icon to animate.
     * @param {Phaser.GameObjects.Text} text - The text associated with the icon.
     */
    private animateSelection(icon: Phaser.GameObjects.Image, text: Phaser.GameObjects.Text): void {
        this.scene.tweens.add({
            targets: [icon, text],
            scale: 1.3,
            duration: 200,
            yoyo: true,
            ease: "Sine.easeInOut",
        });
        text.setVisible(true);
    }

    /**
     * Initializes the inventory helper using the provided inventory component.
     *
     * @param {InventoryComponent} inventoryComponent - The player's inventory component.
     */
    private initializeInventory(inventoryComponent: InventoryComponent): void {
        if(!inventoryComponent) {
            throw new Error("InventoryComponent is required to initialize InventoryManager.");
        }
        this.inventoryHelper = new InventoryHelper(inventoryComponent);
    }

    /**
     * Renders control instructions for navigating and interacting with the action icons.
     */
    private renderControlInstructions(): void {
        const instructions = [
            { text: "← ↑ → ↓ - Wechseln", x: 200 },
            { text: "Enter - Auswählen", x: 450 },
            { text: "Esc - Zurück", x: 650 },
        ];

        instructions.forEach((instruction) => {
            this.scene.add.text(instruction.x, 1050, instruction.text, {
                font: "24px Gurmukhi",
                color: "#ffffff",
            }).setOrigin(0.5, 0.5);
        });
    }

    /**
     * Helper method to register crystal-instruction-events,
     * being emitted when pressing 'E' key.
     * @private
     */
    private registerCrystalInstructionEvents(): void {
        this.scene.events.emit(GUIEvents.SHOW_POTIONS_INSTRUCTION);
        this.scene.input.keyboard?.on("keydown-E", () => {
            this.scene.events.emit(GUIEvents.HIDE_POTIONS_INSTRUCTION);
            this.scene.events.emit(GUIEvents.SHOW_ATTACK_INSTRUCTION);
        });
    }

    /**
     * Displays a temporary message on the screen.
     *
     * @param {string} message - The message to display.
     * @param {number} duration - The duration in milliseconds before the message disappears.
     */
    private displayTemporaryMessage(message: string, duration: number = 2000): void {
        const messageText = this.scene.add.text(
            360,
            300,
            message,
            {
                font: "24px Gurmukhi",
                color: "#ffffff",
                align: "center",
            }
        ).setOrigin(0.5);

        this.scene.time.delayedCall(duration, () => {
            messageText.destroy();
        });
    }

    /**
     * Returns the instance of the AttackManager.
     *
     * @returns {AttackManager} The instance of the AttackManager.
     */
    public getAttackManager(): AttackManager{
        return this.attackManager;
    }

    /**
     * Sets the parameters for the current battle, including the enemy type and their IDs.
     *
     * @param {"boss" | "minion"} enemyType - The type of the enemy.
     * @param {string[]} enemyIDs - The IDs of the current enemies.
     */
    public setBattleParams(enemyType: "boss" | "minion", enemyIDs: string[]): void {
        this.currentEnemyType = enemyType;
        this.currentEnemyIDs = enemyIDs;
    }

    /**
     * Updates the state of whether a potion has been used during the current round.
     *
     * @param {boolean} state - `true` if a potion has been used; `false` otherwise.
     */
    private setPotionUsed(state: boolean): void {
        this.potionUsed = state;
        this.updatePotionIconState();
    }

    /**
     * Updates the visual state of the potion icon based on whether a potion has been used.
     * If a potion has been used, the icon's opacity is reduced.
     */
    private updatePotionIconState(): void {
        const potionIcon = this.actionIconsArray.find(icon => icon.texture.key === "iconPotion");
        if(potionIcon) {
            potionIcon.setAlpha(this.potionUsed ? 0.5 : 1);
        }
    }
}
