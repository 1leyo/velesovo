import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { CollectibleTypeComponent } from "../../Components/CollectibleTypeComponent.ts";
import { CollectibleType } from "../../Constants/CollectibleType.ts";
import {SpriteComponent} from "../../Components/SpriteComponent.ts";


export class TestInventoryHelper {
    private scene: Phaser.Scene;
    private entityManager: EntityManager;

    constructor(scene: Phaser.Scene, entityManager: EntityManager) {
        this.scene = scene;
        this.entityManager = entityManager;
    }


    /**
     * Adds test potions to the player's inventory.
     * Creates 10 instances of each potion type and adds them to the player's inventory.
     */
    public addTestPotionsToInventory(): void {
        // Получаем сущность игрока
        const playerEntity = this.entityManager.getEntitiesWithComponents([ComponentID.SPRITE, ComponentID.INPUT])[0];
        const playerEntityID = playerEntity.id;

        // Получаем компонент инвентаря игрока
        const inventoryComponent = this.entityManager.getComponent<InventoryComponent>(playerEntityID, ComponentID.INVENTORY);
        if (!inventoryComponent) {
            throw new Error(`InventoryComponent не найден для сущности с ID: ${playerEntityID}`);
        }

        // Определяем типы напитков
        const potionTypes = [
            { key: 'collectible_potion_health', name: 'health' },
            { key: 'collectible_potion_attack', name: 'attack' },
            { key: 'collectible_potion_defense', name: 'defense' },
        ];

        // Создаем сущности напитков и добавляем их в инвентарь
        potionTypes.forEach((potionType) => {
            for (let i = 0; i < 3; i++) {
                const potionEntity = new Entity(`potion-${potionType.key}-${i}`);

                // Создаем обычный спрайт для визуализации (без физики)
                const sprite = this.scene.add.sprite(0, 0, potionType.key).setVisible(false);

                // Добавляем необходимые компоненты
                potionEntity.components.set(ComponentID.SPRITE, new SpriteComponent(sprite));
                potionEntity.components.set(ComponentID.COLLECTIBLE_TYPE, new CollectibleTypeComponent(CollectibleType.POTION));

                // Добавляем в инвентарь
                inventoryComponent.inventory.set(potionEntity.id, potionEntity);
            }
        });

    }
}