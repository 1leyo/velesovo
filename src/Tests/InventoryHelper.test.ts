import { describe, it, expect, beforeEach, vi } from "vitest";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Sprite = Phaser.Physics.Matter.Sprite;
import Phaser from "phaser";
import { Entity } from "../Entity/Entity.ts";

const COLLECTIBLE_KEY = "collectible_mushroom";

vi.mock("phaser", () => {
    class MockSprite {
        texture = { key: COLLECTIBLE_KEY };
    }

    return {
        default: {
            Physics: {
                Matter: {
                    Sprite: MockSprite,
                },
            },
        }
    };
});

let inventoryComponent: InventoryComponent;
let inventoryHelper: InventoryHelper;
let entityManager: EntityManager;

function addEntityWithSprite(): string {
    const entityID = entityManager.addEntity();
    // @ts-expect-error("Constructor structure")
    const sprite = new Sprite();
    const spriteComponent = new SpriteComponent(sprite);

    entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);

    return entityID;
}

describe("helper class InventoryHelper", () => {
    beforeEach(() => {
        entityManager = new EntityManager();

        inventoryComponent = new InventoryComponent();
        inventoryHelper = new InventoryHelper(inventoryComponent);
    });

    it("Should correctly generate a string array for the set inventory", () => {
        const entityID1 = addEntityWithSprite();
        const entity1 = entityManager.getEntity(entityID1)!;

        const entityID2 = addEntityWithSprite();
        const entity2 = entityManager.getEntity(entityID2)!;

        inventoryComponent.inventory.set(entityID1, entity1);
        inventoryComponent.inventory.set(entityID2, entity2);

        const result = inventoryHelper.toStringArray();

        expect(result.length).toBe(2);
        expect(result).toStrictEqual(["collectible_mushroom", "collectible_mushroom"]);
    });

    it("Should return right count of collectible entities", () => {
    it("Should return right count of collectible entities.", () => {
        const entityID1 = addEntityWithSprite();
        const entity1 = entityManager.getEntity(entityID1)!;

        const entityID2 = addEntityWithSprite();
        const entity2 = entityManager.getEntity(entityID2)!;

        inventoryComponent.inventory.set(entityID1, entity1);
        inventoryComponent.inventory.set(entityID2, entity2);

        expect(inventoryHelper.getCollectibleCountByKey(COLLECTIBLE_KEY)).toBe(2);
    });

    it("Should throw an error if a SpriteComponent is not found.", () => {
        const entity = new Entity("mock");
        inventoryComponent.inventory.set(entity.id, entity);

        expect(() => { inventoryHelper.getCollectibleCountByKey(COLLECTIBLE_KEY); }).toThrowError("SpriteComponent not found.");
    });

    it("Should return the display name of a collectible based on its key", () => {
        const MOCK_KEY = COLLECTIBLE_KEY;
        const MOCK_DISPLAY_NAME = "Pilz";

        const displayName = inventoryHelper.getCollectibleDisplayName(MOCK_KEY);
        expect(displayName).toBe(MOCK_DISPLAY_NAME);
    });

    it("Should throw an error if the collectible key does not exist in the list of display names", () => {
        const unknownKey = "unknown_key";

        expect(() => {
            inventoryHelper.getCollectibleDisplayName(unknownKey);
        }).toThrowError(`Cannot find name for key: ${unknownKey}`);
    });

    it("Should remove one instance of a specified collectible from the inventory", () => {
        const entityID1 = addEntityWithSprite();
        const entity1 = entityManager.getEntity(entityID1)!;

        const entityID2 = addEntityWithSprite();
        const entity2 = entityManager.getEntity(entityID2)!;

        inventoryComponent.inventory.set(entity1.id, entity1);
        inventoryComponent.inventory.set(entity2.id, entity2);

        const wasRemoved = inventoryHelper.removeOneOfType(COLLECTIBLE_KEY);
        expect(wasRemoved).toBe(true);

        const remainingCount = inventoryHelper.getCollectibleCountByKey(COLLECTIBLE_KEY);
        expect(remainingCount).toBe(1);
    });

    it("Should remove the specified number of collectibles from the inventory", () => {
        const entityID1 = addEntityWithSprite();
        const entity1 = entityManager.getEntity(entityID1)!;

        const entityID2 = addEntityWithSprite();
        const entity2 = entityManager.getEntity(entityID2)!;

        inventoryComponent.inventory.set(entity1.id, entity1);
        inventoryComponent.inventory.set(entity2.id, entity2);
        const count = inventoryHelper.getCollectibleCountByKey(COLLECTIBLE_KEY);
        expect(count).toBe(2);

        const wasRemoved = inventoryHelper.removeEntitiesOfType(COLLECTIBLE_KEY, 2);
        expect(wasRemoved).toBe(true);

        const remainingCount = inventoryHelper.getCollectibleCountByKey(COLLECTIBLE_KEY);
        expect(remainingCount).toBe(0);
    });

    it("Should throw an error if trying to remove more collectibles than available", () => {
        const entityID = addEntityWithSprite();
        const entity = entityManager.getEntity(entityID)!;

        inventoryComponent.inventory.set(entity.id, entity);

        expect(() => {
            inventoryHelper.removeEntitiesOfType(COLLECTIBLE_KEY, 2);
        }).toThrowError(`Inventory contains 1 of type ${COLLECTIBLE_KEY}. Tried to remove 2`);
    });
});