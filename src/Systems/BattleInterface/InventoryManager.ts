import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { CollectibleTypeComponent } from "../../Components/CollectibleTypeComponent.ts";
import { CollectibleType } from "../../Constants/CollectibleType.ts";
import { InventoryHelper } from "../../Helper/InventoryHelper.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import Phaser from "phaser";
import {SoundEvents} from "../../Constants/SoundEvents.ts";

export class InventoryManager {
    private scene: Phaser.Scene;
    private background: Phaser.GameObjects.Image | null = null;
    private frame: Phaser.GameObjects.Image | null = null;
    private onCloseCallback: (() => void) | null = null;
    private inventoryKeysBound: boolean = false; // Prevents duplicate key bindings
    private potionContainers: Phaser.GameObjects.Container[] = [];
    private potionListContainer: Phaser.GameObjects.Container | null = null;

    private potions: Array<{ key: string; count: number }> = []; // Список всех напитков
    private selectedIndex: number = 0; // Индекс выбранного напитка

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    /**
     * Opens the inventory menu, displaying potions and managing interactions.
     *
     * @param actionIconsContainer - The container for action icons, which is hidden when the inventory is open.
     * @param inventoryHelper - Helper for managing inventory operations.
     * @param inventoryComponent - The InventoryComponent containing the player's inventory.
     * @param onClose - A callback function executed when the inventory is closed.
     * @returns A boolean indicating whether the inventory was successfully opened.
     */
    public openPotionInventory(
        actionIconsContainer: Phaser.GameObjects.Container,
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent,
        onClose?: () => void,
        onPotionUsed?: (potionKey: string) => void
    ): boolean {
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
        return false;
    }

    /**
     * Synchronizes the potion inventory with the actual inventory state.
     * Updates potion counts based on the current state of the inventory.
     *
     * @param potions - An array of potions with their keys and counts.
     * @param inventoryHelper - Helper for inventory operations.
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
     * Closes the inventory menu and clears the displayed elements.
     * Hides the background, frame, and potion containers. Executes the onClose callback if defined.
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
     * Enables key listeners for interacting with the inventory (e.g., closing with ESC).
     */
    private enableInventoryKeys(): void {
        if(!this.scene.input.keyboard) { return; }
        if(this.inventoryKeysBound) { return; }
        this.scene.input.keyboard.on("keydown-ESC", () => this.closePotionInventory(), this);

        this.inventoryKeysBound = true;
    }

    /**
     * Disables key listeners for the inventory, removing event bindings.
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
     * @param startX - The starting x-coordinate for the containers.
     * @param startY - The starting y-coordinate for the containers.
     * @param inventoryHelper - Helper for retrieving potion data.
     * @param potions - Array of potions to display with their keys and counts.
     * @returns An array of Phaser containers representing the displayed potions.
     */
    public displayPotions(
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
     * @param x - The x-coordinate for the container.
     * @param y - The y-coordinate for the container.
     * @param key - The sprite key for the potion icon.
     * @param count - The count of the potion to display.
     * @param inventoryHelper - Helper for retrieving potion display names.
     * @returns A Phaser container representing the potion.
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
        const rechtlangeWhite = this.scene.add.image(rectangleX, rectangleY, "rectangleWhite").setOrigin(0, 0);
        const icon = this.scene.add.image(rectangleX + 15, rectangleY + 3, key)
            .setOrigin(0, 0).setScale(0.05);
        const name = inventoryHelper.getCollectibleDisplayName(key);
        const nameText = this.scene.add.text(rectangleX + 50, rectangleY + 12, name, {
            font: "16px Gurmukhi",
            color: "#000000"
        });
        const countText = this.scene.add.text(rectangleX + 300, rectangleY + 12, `x${count}`, {
            font: "16px Gurmukhi",
            color: "#000000"
        });
        const container = this.scene.add.container(0, 0, [
            rechtlangeWhite, icon, nameText, countText
        ]);
        return container;
    }

    /**
     * Возвращает ключ текущего выбранного напитка.
     *
     * @returns {string | null} Ключ напитка или null, если ничего не выбрано.
     */
    public getSelectedPotionKey(): string | null {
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
     * @param containers - Array of potion containers to switch between.
     * @param inventoryHelper - Helper for managing inventory operations.
     * @param inventoryComponent - The InventoryComponent for the player.
     * @param potions - Array of potions with their keys and counts.
     */
    private enablePotionSwitching(
        containers: Phaser.GameObjects.Container[],
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent,
        potions: Array<{ key: string; count: number }>,
        onPotionUsed?: (potionKey: string) => void
    ): void {
        if(!this.scene.input.keyboard) {
            throw new Error("Keyboard input is not available in this scene.");
        }

        this.potions = potions; // Сохраняем список напитков
        this.selectedIndex = 0; // Сбрасываем выбранный индекс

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
                        if(onPotionUsed) {
                            onPotionUsed(potionKey);
                        }
                    }
                );
            }
            this.scene.events.emit(SoundEvents.INVENTORY);
            this.scene.events.emit(SoundEvents.POTION);
        });

        updateSelection();
    }


    /**
     * Логика использования зелья.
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
        console.log(potions);
        const potion = potions[selectedIndex];
        potion.count -= 1;

        // Синхронизируем данные
        this.syncWithInventory(potions, inventoryHelper);

        // Удаляем зелье, если его количество стало 0
        if(potion.count <= 0) {
            potions.splice(selectedIndex, 1);
        }

        // Уничтожаем текущие контейнеры
        if(this.potionListContainer) {
            this.potionListContainer.destroy();
            this.potionListContainer = null;
        }
        containers.forEach(container => container.destroy());
        containers.length = 0;

        // Если все напитки удалены, очищаем массив `this.potions`
        if(potions.length === 0) {
            potions = [];
        }

        // Пересоздаём контейнеры
        this.recreatePotionContainers(inventoryHelper, potions);

        // Включаем переключение для новых контейнеров
        this.enablePotionSwitching(this.potionContainers, inventoryHelper, inventoryComponent, potions);

        this.closePotionInventory();

        if(onPotionUsed) {
            onPotionUsed(potions[selectedIndex].key);
            onPotionUsed(potion.key);
        }
    }

    private recreatePotionContainers(
        inventoryHelper: InventoryHelper,
        potions: Array<{ key: string; count: number }>
    ): void {
        const x = 40; // Начальная координата X
        const y = 377; // Начальная координата Y

        // Уничтожаем старый общий контейнер
        if(this.potionListContainer) {
            this.potionListContainer.destroy();
            this.potionListContainer = null;
        }

        // Создаём новый общий контейнер
        this.potionListContainer = this.scene.add.container(x, y);

        // Очищаем список контейнеров напитков
        this.potionContainers = [];

        const verticalSpacing = 50;

        // Создаём отдельные контейнеры напитков
        potions.forEach((potion, index) => {
            const posX = 0; // Смещение внутри общего контейнера
            const posY = index * verticalSpacing;

            const container = this.createPotionContainer(
                posX,
                posY,
                potion.key,
                potion.count,
                inventoryHelper
            );

            // Добавляем контейнер в общий контейнер
            this.potionListContainer?.add(container);

            // Сохраняем ссылку на контейнер для переключения
            this.potionContainers.push(container);
        });
    }

    /**
     * Фильтрует напитки (potion) из инвентаря.
     */
    public filterPotions(
        inventoryHelper: InventoryHelper,
        inventoryComponent: InventoryComponent
    ): Array<{ key: string, count: number }> {

        if(!inventoryHelper) {
            throw new Error("InventoryHelper is not initialized. Call initializeInventory first.");
        }

        const potionsMap = new Map<string, number>();


        // Если инвентарь пуст, сразу возвращаем пустой массив
        if(inventoryComponent.inventory.size === 0) {
            console.log("Inventory is empty. No potions to display.");
            return [];
        }

        inventoryComponent.inventory.forEach((entity) => {
            const collectibleTypeComponent = entity.components.get(
                ComponentID.COLLECTIBLE_TYPE
            ) as CollectibleTypeComponent | undefined;

            if(
                collectibleTypeComponent &&
                collectibleTypeComponent.type === CollectibleType.POTION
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

