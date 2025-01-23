import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { CollectibleTypeComponent } from "../../Components/CollectibleTypeComponent.ts";
import { CollectibleType } from "../../Constants/CollectibleType.ts";
import { InventoryHelper } from "../../Helper/InventoryHelper.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import Phaser from "phaser";
import { SoundEvents } from "../../Constants/SoundEvents.ts";

/**
 * Manages the potion inventory interface in the game, allowing players to view, select, and use potions.
 * It provides an interface to interact with the player's inventory, switch between available potions, and use them.
 * The inventory system also supports dynamic updates based on the state of the player's inventory.
 */
export class InventoryManager {
    private scene: Phaser.Scene;
    private background: Phaser.GameObjects.Image | null = null;
    private frame: Phaser.GameObjects.Image | null = null;
    private onCloseCallback: (() => void) | null = null;
    private inventoryKeysBound: boolean = false;
    private potionContainers: Phaser.GameObjects.Container[] = [];
    private potionListContainer: Phaser.GameObjects.Container | null = null;
    private potions: Array<{ key: string; count: number }> = [];
    private selectedIndex: number = 0;

    /**
     * Creates an instance of the `InventoryManager`.
     *
     * This constructor initializes the inventory manager with the given Phaser scene, which is used to
     * render and interact with the potion inventory in the game.
     *
     * @param {Phaser.Scene} scene - The Phaser scene where the inventory will be displayed and managed.
     */
    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    /**
     * Opens the potion inventory interface.
     *
     * This method is responsible for displaying the player's available potions,
     * hiding the action icons during the inventory interaction, and enabling
     * keyboard navigation to interact with the inventory. The potions are dynamically
     * filtered based on the current state of the player's inventory.
     *
     * The interface includes:
     * - Background and frame for the inventory.
     * - Containers for available potions.
     * - Keyboard controls for potion selection and use.
     *
     * @param {Phaser.GameObjects.Container} actionIconsContainer - The container for action icons to hide.
     * @param {InventoryHelper} inventoryHelper - Helper for inventory operations.
     * @param {InventoryComponent} inventoryComponent - The player's inventory component.
     * @param {() => void} [onClose] - Optional callback triggered when the inventory is closed.
     * @param {(potionKey: string) => void} [onPotionUsed] - Optional callback triggered when a potion is used.
     * @returns {boolean} Always returns false to indicate that no immediate action is performed.
     */
    public openPotionInventory(
        actionIconsContainer: Phaser.GameObjects.Container,
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent,
        onClose?: () => void,
        onPotionUsed?: (potionKey: string) => void
    ): void {
        const x = 40;
        const y = 377;
        const inventoryDepth = 6;
        if(onClose) {
            this.onCloseCallback = onClose;
        }

        if(this.background) {
            this.background.setVisible(true);
        } else {
            this.background = this.scene.add.image(x, y, "inventoryBattleBackground").setOrigin(0, 0).setDepth(inventoryDepth);
        }

        if(this.frame) {
            this.frame.setVisible(true);
        } else {
            this.frame = this.scene.add.image(x, y, "inventoryBattleFrame").setOrigin(0, 0).setDepth(inventoryDepth);
        }
        actionIconsContainer.setVisible(false);

        const potions = this.filterPotions(inventoryHelper, inventoryComponent);
        if(this.potionContainers.length > 0) {
            this.potionContainers.forEach(container => container.setVisible(true));
        } else {
            this.potionContainers = this.displayPotions(x, y, inventoryHelper, potions);
            this.potionContainers.forEach(container => container.setDepth(inventoryDepth));
        }
        this.enablePotionSwitching(this.potionContainers, inventoryHelper, inventoryComponent, potions, onPotionUsed);
        this.enableInventoryKeys();
    }

    /**
     * Synchronizes the potion inventory with the current state of the player's inventory.
     * Updates potion counts based on actual inventory data.
     *
     * @param {Array<{ key: string; count: number }>} potions - The current array of potions to synchronize.
     * @param {InventoryHelper} inventoryHelper - Helper for inventory operations.
     */
    private syncWithInventory(potions: Array<{ key: string; count: number }>, inventoryHelper: InventoryHelper): void {
        potions.forEach(potion => {
            const currentCount = inventoryHelper.getCollectibleCountByKey(potion.key);

            if(potion.count > currentCount) {
                inventoryHelper.removeEntitiesOfType(potion.key, potion.count - currentCount);
            } else if(potion.count < currentCount) {
                inventoryHelper.removeEntitiesOfType(potion.key, currentCount - potion.count);
            }

            potion.count = inventoryHelper.getCollectibleCountByKey(potion.key);
        });
    }

    /**
     * Closes the potion inventory interface.
     * Hides all potion-related elements and triggers the `onClose` callback if provided.
     */
    private closePotionInventory(): void {
        if(this.background) { this.background.setVisible(false); }
        if(this.frame) { this.frame.setVisible(false); }

        this.potionContainers.forEach(container => container.destroy());
        this.potionContainers.length = 0;

        if(this.potionListContainer) {
            this.potionListContainer.destroy();
            this.potionListContainer = null;
        }

        this.disableInventoryKeys();
        if(this.onCloseCallback) {
            this.onCloseCallback();
            this.onCloseCallback = null;
        }

        this.scene.events.emit(SoundEvents.INVENTORY);
    }

    /**
     * Enables keyboard listeners for the inventory interface.
     * Binds the ESC key to close the inventory.
     */
    private enableInventoryKeys(): void {
        if(!this.scene.input.keyboard) { return; }
        if(this.inventoryKeysBound) { return; }
        this.scene.input.keyboard.on("keydown-ESC", () => this.closePotionInventory(), this);

        this.inventoryKeysBound = true;
    }

    /**
     * Disables keyboard listeners for the inventory interface.
     * Removes all bound key events.
     */
    private disableInventoryKeys(): void {
        if(!this.scene.input.keyboard) { return; }
        if(!this.inventoryKeysBound) { return; }

        this.scene.input.keyboard.off("keydown-ESC");
        this.scene.input.keyboard.off("keydown-UP");
        this.scene.input.keyboard.off("keydown-DOWN");
        this.scene.input.keyboard.off("keydown-ENTER");

        this.inventoryKeysBound = false;
    }

    /**
     * Displays potions in the inventory as individual containers.
     *
     * @param {number} startX - The starting x-coordinate for the containers.
     * @param {number} startY - The starting y-coordinate for the containers.
     * @param {InventoryHelper} inventoryHelper - Helper for retrieving potion data.
     * @param {Array<{ key: string; count: number }>} potions - Array of potions with their keys and counts.
     * @returns {Phaser.GameObjects.Container[]} An array of Phaser containers representing the displayed potions.
     */
    private displayPotions(
        startX: number,
        startY: number,
        inventoryHelper: InventoryHelper,
        potions: Array<{ key: string; count: number }>
    ): Phaser.GameObjects.Container[] {
        const containers: Phaser.GameObjects.Container[] = [];
        const verticalSpacing = 50;

        potions.forEach((potion, index) => {
            const posX = startX;
            const posY = startY + 5 + index * verticalSpacing;

            const container = this.createPotionContainer(posX, posY, potion.key, potion.count, inventoryHelper);
            containers.push(container);
        });

        return containers;
    }

    /**
     * Creates a container for an individual potion, including its background, icon, name, and count.
     *
     * @param {number} x - The x-coordinate for the container.
     * @param {number} y - The y-coordinate for the container.
     * @param {string} key - The sprite key for the potion icon.
     * @param {number} count - The count of the potion to display.
     * @param {InventoryHelper} inventoryHelper - Helper for retrieving potion display names.
     * @returns {Phaser.GameObjects.Container} A Phaser container representing the potion.
     */
    private createPotionContainer(
        x: number,
        y: number,
        key: string,
        count: number,
        inventoryHelper: InventoryHelper
    ): Phaser.GameObjects.Container {
        const rectangleX = x + 37;
        const rectangleY = y + 80;

        const rectangleWhite = this.scene.add.image(rectangleX, rectangleY, "rectangleWhite").setOrigin(0, 0);
        const icon = this.scene.add.image(rectangleX + 15, rectangleY + 3, key).setOrigin(0, 0).setScale(0.05);
        const name = inventoryHelper.getCollectibleDisplayName(key);
        const nameText = this.scene.add.text(rectangleX + 50, rectangleY + 12, name, {
            font: "16px Gurmukhi",
            color: "#000000"
        });
        const countText = this.scene.add.text(rectangleX + 300, rectangleY + 12, `x${count}`, {
            font: "16px Gurmukhi",
            color: "#000000"
        });

        return this.scene.add.container(0, 0, [rectangleWhite, icon, nameText, countText]);
    }

    /**
     * Retrieves the key of the currently selected potion.
     *
     * @returns {string | null} The key of the selected potion or `null` if none is selected.
     */
    private getSelectedPotionKey(): string | null {
        if(this.potions.length === 0 || this.selectedIndex < 0 || this.selectedIndex >= this.potions.length) {
            console.warn("No potion selected or invalid index.");
            return null;
        }

        const potion = this.potions[this.selectedIndex];
        return potion ? potion.key : null;
    }

    /**
     * Enables switching between potion containers using the UP and DOWN keys.
     * Allows the player to select and use a potion with the ENTER key.
     *
     * @param {Phaser.GameObjects.Container[]} containers - Array of potion containers to switch between.
     * @param {InventoryHelper} inventoryHelper - Helper for managing inventory operations.
     * @param {InventoryComponent} inventoryComponent - The InventoryComponent for the player.
     * @param {Array<{ key: string; count: number }>} potions - Array of potions with their keys and counts.
     * @param {(potionKey: string) => void} [onPotionUsed] - Optional callback triggered when a potion is used.
     */
    private enablePotionSwitching(
        containers: Phaser.GameObjects.Container[],
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent,
        potions: Array<{ key: string; count: number }>,
        onPotionUsed?: (potionKey: string) => void
    ): void {
        if(!this.scene.input.keyboard) { throw new Error("Keyboard input is not available in this scene."); }

        this.potions = potions;
        this.selectedIndex = 0;

        const updateSelection: () => void = () => {
            containers.forEach((container, index) => {
                const background = container.list[0] as Phaser.GameObjects.Image;
                background.setAlpha(index === this.selectedIndex ? 1 : 0.5);
            });

            this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
        };

        this.scene.input.keyboard.off("keydown-UP");
        this.scene.input.keyboard.off("keydown-DOWN");
        this.scene.input.keyboard.off("keydown-ENTER");

        this.scene.input.keyboard.on("keydown-UP", () => {
            this.selectedIndex = (this.selectedIndex - 1 + containers.length) % containers.length;
            updateSelection();
        });

        this.scene.input.keyboard.on("keydown-DOWN", () => {
            this.selectedIndex = (this.selectedIndex + 1) % containers.length;
            updateSelection();
        });

        this.scene.input.keyboard.on("keydown-ENTER", () => {
            const selectedPotionKey = this.getSelectedPotionKey();
            if(selectedPotionKey) {
                this.usePotion(
                    this.selectedIndex,
                    potions,
                    containers,
                    inventoryHelper,
                    inventoryComponent,
                    (potionKey) => {
                        if(onPotionUsed) { onPotionUsed(potionKey); }
                    }
                );
            }
            this.scene.events.emit(SoundEvents.INVENTORY);
            this.scene.events.emit(SoundEvents.POTION);
        });

        updateSelection();
    }

    /**
     * Handles the usage of a selected potion from the inventory.
     *
     * This method is responsible for applying the effects of a selected potion,
     * updating the inventory state, and refreshing the potion containers displayed
     * on the interface. If a potion is used, its count is decreased, and it is removed
     * from the inventory if the count reaches zero. The inventory UI is updated to reflect
     * the current potion state, and the inventory interaction concludes upon usage.
     *
     * @param {number} selectedIndex - The index of the selected potion in the displayed list.
     * @param {Array<{ key: string; count: number }>} potions - The array of potions currently in the inventory.
     * @param {Phaser.GameObjects.Container[]} containers - The visual containers representing potions in the UI.
     * @param {InventoryHelper} inventoryHelper - Helper class for managing inventory operations.
     * @param {InventoryComponent} inventoryComponent - The player's inventory data component.
     * @param {(potionKey: string) => void} [onPotionUsed] - Optional callback triggered after a
     * potion is successfully used.
     */
    private usePotion(
        selectedIndex: number,
        potions: Array<{ key: string; count: number }>,
        containers: Phaser.GameObjects.Container[],
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent,
        onPotionUsed?: (potionKey: string) => void
    ): void {
        if(potions.length === 0 || selectedIndex < 0 || selectedIndex >= potions.length) {return;}
        const potion = potions[selectedIndex];
        potion.count -= 1;

        this.syncWithInventory(potions, inventoryHelper);

        if(potion.count <= 0) { potions.splice(selectedIndex, 1); }

        if(this.potionListContainer) {
            this.potionListContainer.destroy();
            this.potionListContainer = null;
        }
        containers.forEach(container => container.destroy());
        containers.length = 0;

        if(potions.length === 0) { potions = []; }

        this.recreatePotionContainers(inventoryHelper, potions);
        this.enablePotionSwitching(this.potionContainers, inventoryHelper, inventoryComponent, potions);
        this.closePotionInventory();

        if(onPotionUsed) {
            // onPotionUsed(potions[selectedIndex].key);
            onPotionUsed(potion.key);
        }
    }

    /**
     * Recreates the visual containers for potions in the inventory.
     *
     * This method is used to refresh the potion UI after any changes to the inventory, such as
     * using a potion or updating its count. It destroys any existing potion containers,
     * creates new ones for the updated potion data, and adds them to the potion list container.
     *
     * @param {InventoryHelper} inventoryHelper - Helper class for retrieving potion display names and related data.
     * @param {Array<{ key: string; count: number }>} potions - The updated array of potions to display,
     * including their keys (identifiers) and counts.
     */
    private recreatePotionContainers(
        inventoryHelper: InventoryHelper,
        potions: Array<{ key: string; count: number }>
    ): void {
        const x = 40;
        const y = 377;

        if(this.potionListContainer) {
            this.potionListContainer.destroy();
            this.potionListContainer = null;
        }

        this.potionListContainer = this.scene.add.container(x, y);
        this.potionContainers = [];

        const verticalSpacing = 50;
        potions.forEach((potion, index) => {
            const posX = 0;
            const posY = index * verticalSpacing;

            const container = this.createPotionContainer(
                posX,
                posY,
                potion.key,
                potion.count,
                inventoryHelper
            );

            this.potionListContainer?.add(container);
            this.potionContainers.push(container);
        });
    }

    /**
     * Extracts and counts potions from the player's inventory.
     *
     * This method iterates through the player's inventory, identifies entities that are categorized
     * as potions, and creates a summarized list of these potions, including their unique keys
     * (representing the type of potion) and their respective counts.
     *
     * @param {InventoryHelper} inventoryHelper - Helper class for managing and retrieving inventory data.
     * @param {InventoryComponent} inventoryComponent - The InventoryComponent that contains the player's
     * inventory data.
     * @returns {Array<{ key: string, count: number }>} A list of potions found in the inventory,
     * with each entry containing:
     * - `key`: The sprite key of the potion.
     * - `count`: The total number of potions of this type.
     *
     * @throws {Error} If the `InventoryHelper` is not initialized.
     */
    private filterPotions(
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent
    ): Array<{ key: string, count: number }> {
        if(!inventoryHelper) { throw new Error("InventoryHelper is not initialized. Call initializeInventory first."); }
        const potionsMap = new Map<string, number>();

        if(inventoryComponent.inventory.size === 0) {
            console.warn("Inventory is empty. No potions to display.");
            return [];
        }

        inventoryComponent.inventory.forEach((entity) => {
            const collectibleTypeComponent = entity.components.get(
                ComponentID.COLLECTIBLE_TYPE
            ) as CollectibleTypeComponent | undefined;

            if(
                collectibleTypeComponent &&
                collectibleTypeComponent.type === CollectibleType.POTION ||
                collectibleTypeComponent &&
                collectibleTypeComponent.type === CollectibleType.POTION_STRONG
            ) {
                const spriteComponent = entity.components.get(
                    ComponentID.SPRITE
                ) as SpriteComponent | undefined;
                if(spriteComponent) {
                    const key = spriteComponent.spriteKey;
                    potionsMap.set(key, (potionsMap.get(key) || 0) + 1);
                }
            }
        });

        return Array.from(potionsMap.entries()).map(([key, count]) => ({ key, count }));
    }
}

