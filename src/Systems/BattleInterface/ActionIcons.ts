
import Phaser from "phaser";
import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { InventoryHelper } from "../../Helper/InventoryHelper.ts";
import {AttackManager} from "./AttackManager.ts";
import {EntityManager} from "../../Entity/EntityManager.ts";
import {InventoryManager} from "./InventoryManager.ts";
import {PotionEffects} from "../../Constants/PotionEffects.ts";
import {CombatSystem} from "../DarkWorld/CombatSystem.ts";
import {ComponentID} from "../../Constants/ComponentID.ts";
import {HealthComponent} from "../../Components/HealthComponent.ts";
import { GUIEvents } from "../../Constants/GUIEvents.ts";

export class ActionIcons {
    private scene: Phaser.Scene;
    private inventoryManager: InventoryManager;
    private inventoryComponent: InventoryComponent;
    private inventoryHelper: InventoryHelper | null = null;
    public attackManager: AttackManager;
    private selectedIconIndex: number = 0;
    private actionIconsArray: Phaser.GameObjects.Image[] = [];
    private actionIconTextsArray: Phaser.GameObjects.Text[] = [];
    private actionIconsContainer: Phaser.GameObjects.Container;
    private iconSwitchingEventsBound: boolean = false; // Prevents duplicate event listeners
    private currentEnemyType: "boss" | "minion" | null = null;
    private currentEnemyIDs: string[] = [];
    private potionUsed: boolean = false;
    private numberOfRounds: number = 0;
    private entityManager: EntityManager;
    combatSystem: CombatSystem





    constructor(scene: Phaser.Scene, inventoryComponent: InventoryComponent, entityManager: EntityManager, combatSystem: CombatSystem) {
        if(!inventoryComponent) {
            console.error("InventoryComponent is not provided to ActionIcons.");
            throw new Error("InventoryComponent is required.");
        }
        this.scene = scene;
        this.inventoryComponent = inventoryComponent;
        this.inventoryManager = new InventoryManager(scene);
        this.inventoryHelper = new InventoryHelper(inventoryComponent);
        this.attackManager = new AttackManager(scene, entityManager, combatSystem);
        this.entityManager = entityManager;
        this.combatSystem = combatSystem;
    }

    public setBattleParams(enemyType: "boss" | "minion", enemyIDs: string[]): void {
        this.currentEnemyType = enemyType;
        this.currentEnemyIDs = enemyIDs;
    }

    public setPotionUsed(state: boolean): void {
        this.potionUsed = state;
        this.updatePotionIconState();
    }

    public isPotionUsed(): boolean {
        return this.potionUsed;
    }

    private updatePotionIconState(): void {
        const potionIcon = this.actionIconsArray.find(icon => icon.texture.key === "iconPotion");
        if(potionIcon) {
            potionIcon.setAlpha(this.potionUsed ? 0.5 : 1);
        }
    }

    /**
     * Renders the action icons container with available icons (Potion, Magic, Attack).
     *
     * @param hasMagic - Determines whether the magic icon should be enabled.
     */
    public renderActionIcons(hasMagic: boolean): void {
        // Создаём контейнер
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
     * Универсальная функция для инициализации иконок.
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

        if(isDisabled) {
            icon.setAlpha(0.5);
        }

        container.add(icon);
        this.actionIconsArray.push(icon);

        const iconText = this.createIconText(x, y, text);
        container.add(iconText);
        this.actionIconTextsArray.push(iconText);
    }

    /**
     * Creates a text object for an icon. Initially hidden.
     *
     * @param x - The x-coordinate for the text.
     * @param y - The y-coordinate for the text.
     * @param text - The text to display.
     * @returns A Phaser Text object.
     */
    private createIconText(x: number, y: number, text: string): Phaser.GameObjects.Text {
        return this.scene.add.text(x, y - 70, text, {
            font: "bold 22px Gurmukhi",
            color: "#ffffff",
        }).setOrigin(0.5, 0.5).setVisible(false);
    }

    /**
     * Enables keyboard input for switching between icons.
     * Prevents duplicate event listeners by checking if they are already active.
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
     * Disables keyboard input for icon switching.
     * Removes all associated event listeners.
     */
    public disableIconSwitching(): void {
        if(!this.scene.input.keyboard) { return; }
        if(!this.iconSwitchingEventsBound) { return; }

        this.scene.input.keyboard.off("keydown-LEFT");
        this.scene.input.keyboard.off("keydown-RIGHT");
        this.scene.input.keyboard.off("keydown-ENTER");

        this.iconSwitchingEventsBound = false;
    }

    /**
     * Activates the action icons interface.
     * Makes the container visible and enables input.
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
     * Hides the container and disables input.
     */
    public deactivateIcons(): void {
        if(!this.actionIconsContainer) { return; }
        this.disableIconSwitching();
        this.actionIconsContainer.setVisible(false);
    }

    /**
     * Executes the action associated with the currently selected icon.
     * Handles actions for Potion, Magic, and Attack icons.
     *
     * @param enemyType - The type of enemy ("boss" or "minion").
     * @param enemyIDs - Array of enemy IDs associated with the action.
     */
    private performAction(): void {
        const selectedIcon = this.actionIconsArray[this.selectedIconIndex];

        switch (selectedIcon.texture.key) {
            case "iconPotion":
                console.log("Potion icon selected. Opening inventory.");
                if(!this.inventoryHelper) {
                    this.initializeInventory(this.inventoryComponent);
                }
                if(this.potionUsed) {
                    console.log("Potion already used this round.");
                    return; // Блокируем открытие инвентаря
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
                        this.setPotionUsed(true);
                        const potionEffects = PotionEffects.EFFECTS[potionKey];
                        switch (true) {
                            case potionKey.includes("collectible_potion_attack"):
                                if (potionEffects?.attackMultiplier) {
                                    console.log("Selected potion ATTACK");
                                    console.log(potionEffects.attackMultiplier);
                                    this.attackManager.setDamageMultiplier(potionEffects.attackMultiplier);
                                }
                                break;
                            case potionKey.includes("collectible_potion_health") :
                                const playerEntity = this.entityManager
                                    .getEntitiesWithComponents([ComponentID.TYPE])
                                    .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");

                                if (!playerEntity) {
                                    throw new Error("No Player found.");
                                }
                                const healthComponent = this.entityManager.getComponent<HealthComponent>(playerEntity.id!, ComponentID.HEALTH);

                                if (!healthComponent) {
                                    throw new Error("No HealthComponent found.");
                                }
                                if(potionEffects?.healthChange) {
                                    console.log("Selected potion HEALTH");
                                    console.log(potionEffects.healthChange);
                                    healthComponent.increaseCurrentHealth(potionEffects.healthChange);
                                    this.combatSystem.updateBattleInterface();
                                }
                                break;
                            case potionKey.includes("collectible_potion_defense"):
                                if (potionEffects?.damageReduction) {
                                    console.log("Selected potion DEFENSE");
                                    console.log(potionEffects.damageReduction);
                                    this.combatSystem.setDefenseMultiplier(potionEffects.damageReduction);
                                }
                                break;
                            default:
                                console.warn("Unknown potion type:", potionKey);
                                break;
                        }
                    }
                );
                break;

            case "iconMagic":{
                console.log("Magic icon selected.");

                // Добавление текста на немецком
                const magicText = this.scene.add.text(
                    360,
                    300,
                    "Magie ist derzeit nicht verfügbar.", // Текст на немецком
                    {
                        font: "24px Gurmukhi",
                        color: "#ffffff",
                        align: "center",
                    }
                ).setOrigin(0.5); // Центрируем текст относительно его позиции

                // Удаление текста через 2 секунды
                this.scene.time.delayedCall(2000, () => {
                    magicText.destroy(); // Удаляем текст
                });

                break;
            }

            case "iconAttack":
                console.log("Attack icon selected. (TODO)");
                this.deactivateIcons();

                this.scene.events.emit(GUIEvents.HIDE_ATTACK_INSTRUCTION);
                this.numberOfRounds++;
                if(this.numberOfRounds === 2) {
                    this.scene.events.emit(GUIEvents.HIDE_BLOCK_INSTRUCTION);
                }

                if(!this.currentEnemyType || this.currentEnemyIDs.length === 0) {
                    console.error("currentEnemyType or currentEnemyIDs are not set.");
                    this.activateIcons(); // Возвращаемся к действиям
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
                break;

            default:
                console.warn("Unknown action for the selected icon.");
        }
    }

    /**
     * Switches between action icons based on direction input.
     * Highlights the selected icon and updates its text visibility.
     *
     * @param direction - The direction to switch (-1 for left, 1 for right).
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

        this.scene.events.emit(GUIEvents.SHOW_ATTACK_INSTRUCTION);
    }

    /**
     * Adds a selection animation for the specified icon and its text.
     *
     * @param icon - The icon to animate.
     * @param text - The text associated with the icon.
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
     * Initializes the InventoryManager with the specified inventory component.
     *
     * @param inventoryComponent - The InventoryComponent to use for initialization.
     */
    public initializeInventory(inventoryComponent: InventoryComponent): void {
        if(!inventoryComponent) {
            throw new Error("InventoryComponent is required to initialize InventoryManager.");
        }
        this.inventoryHelper = new InventoryHelper(inventoryComponent);
        console.log("InventoryManager initialized with player's inventory.");
    }

    public renderControlInstructions(): void {
        const instructions = [
            { text: "← ↑ → ↓ - Wechseln", x: 200 },
            { text: "Enter - Auswählen", x: 450 },
            { text: "Esc - Zurück", x: 650 },
        ];

        instructions.forEach((instruction) => {
            this.scene.add.text(instruction.x, 1050, instruction.text, {
                font: "24px Gurmukhi",
                color: "#ffffff",
                //align: "center",
            }).setOrigin(0.5, 0.5);
        });
    }

    private registerCrystalInstructionEvents(): void {
        this.scene.events.emit(GUIEvents.SHOW_POTIONS_INSTRUCTION);
        this.scene.input.keyboard?.on("keydown-E", () => {
            this.scene.events.emit(GUIEvents.HIDE_POTIONS_INSTRUCTION);
            this.scene.events.emit(GUIEvents.SHOW_ATTACK_INSTRUCTION);
        });
    }
}
