import { beforeEach, describe, expect, it, vi } from "vitest";
import { Component } from "../../Components/Component.ts";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";
import { VelocityComponent } from "../../Components/VelocityComponent.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { CollectibleSystem } from "../../Systems/CollectibleSystem.ts";
import { InventoryComponent } from "../../Components/InventoryComponent.ts";
import { CollectibleComponent } from "../../Components/CollectibleComponent.ts";
import { VisibilityComponent } from "../../Components/VisibilityComponent.ts";

class MockScene {
    events = {
        emit: vi.fn()
    };
    matter = {
        world: {
            remove: vi.fn()
        }
    };
}

vi.stubGlobal("Phaser", {
    Math: {
        Distance: {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            Between: vi.fn((x1: number, _y1: number, x2: number, _y2: number) => {
                return Math.abs(x1 - x2);
            })
        }
    },
    Input: {
        Keyboard: {
            JustDown: vi.fn(({ isDown: boolean }) => boolean)
        }
    }
});

class MockSprite {
    texture = {
        key: "collectible_mushroom"
    };
    setVisible = vi.fn();
    x = 20;
    y = 20;
}

class MockInputComponent implements Component {
    keys = {
        E: {
            isDown: false
        }
    };
}

describe("Testing: system class CollectibleSystem", () => {
    let entityManager: EntityManager;
    let system: CollectibleSystem;
    let scene: MockScene;

    const playerSprite = new MockSprite();
    const spriteComponent = new SpriteComponent(playerSprite as never);
    let positionComponent: PositionComponent;
    let velocityComponent: VelocityComponent;
    let mockInput: MockInputComponent;
    let inventoryComponent: InventoryComponent;

    beforeEach(() => {
        entityManager = new EntityManager();
        scene = new MockScene();

        positionComponent = new PositionComponent(592, 259);
        mockInput = new MockInputComponent();
        velocityComponent = new VelocityComponent(0, 0);
        inventoryComponent = new InventoryComponent();

        const id = entityManager.addEntity();
        entityManager.addComponent(id, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(id, ComponentID.POSITION, positionComponent);
        entityManager.addComponent(id, ComponentID.VELOCITY, velocityComponent);
        entityManager.addComponent(id, ComponentID.INPUT, mockInput);
        entityManager.addComponent(id, ComponentID.INVENTORY, inventoryComponent);

        system = new CollectibleSystem(entityManager, scene as never);
    });

    it("Should properly find player entity.", () => {
        expect(system["playerEntity"]).toBeDefined();
    });

    it("Should throw error when more than one player entity is found.", () => {
        const playerEntity = entityManager.addEntity();
        entityManager.addComponent(playerEntity, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(playerEntity, ComponentID.POSITION, positionComponent);
        entityManager.addComponent(playerEntity, ComponentID.VELOCITY, velocityComponent);
        entityManager.addComponent(playerEntity, ComponentID.INPUT, mockInput);
        entityManager.addComponent(playerEntity, ComponentID.INVENTORY, inventoryComponent);

        expect(() => new CollectibleSystem(entityManager, scene as never)).toThrowError("Player entities either too many or not found at all.");
    });

    it("Should properly not collect an item when 'E' is pressed but distance is to far.", () => {
        const collectibleEntityID = entityManager.addEntity();
        const collectibleSprite = new MockSprite();
        const collectibleSpriteComponent = new SpriteComponent(collectibleSprite as never);
        const collectibleComponent = new CollectibleComponent();
        const collectibleVisibilityComponent = new VisibilityComponent(true);

        entityManager.addComponent(collectibleEntityID, ComponentID.SPRITE, collectibleSpriteComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.COLLECTIBLE, collectibleComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.VISIBILITY, collectibleVisibilityComponent);

        mockInput.keys["E"].isDown = true;

        collectibleSprite.x = playerSprite.x + 1000;
        collectibleSprite.y = playerSprite.y + 1000;

        positionComponent.x = playerSprite.x;
        positionComponent.y = playerSprite.y;

        system.update();

        expect(inventoryComponent.inventory.has(collectibleEntityID)).toBe(false);
        expect(collectibleSprite.setVisible).not.toHaveBeenCalled();
    });

    it("Should properly collect an item when close enough and 'E' is pressed.", () => {
        const collectibleEntityID = entityManager.addEntity();
        const collectibleSprite = new MockSprite();
        const collectibleSpriteComponent = new SpriteComponent(collectibleSprite as never);
        const collectibleComponent = new CollectibleComponent();
        const collectibleVisibilityComponent = new VisibilityComponent(true);

        entityManager.addComponent(collectibleEntityID, ComponentID.SPRITE, collectibleSpriteComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.COLLECTIBLE, collectibleComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.VISIBILITY, collectibleVisibilityComponent);

        mockInput.keys["E"].isDown = true;

        collectibleSprite.x = playerSprite.x + 10;
        collectibleSprite.y = playerSprite.y + 10;

        positionComponent.x = playerSprite.x;
        positionComponent.y = playerSprite.y;

        system.update();

        expect(inventoryComponent.inventory.has(collectibleEntityID)).toBe(true);
        expect(collectibleSprite.setVisible).toHaveBeenCalledWith(false);
    });

    it("Should not collect item if 'E' is not pressed.", () => {
        const collectibleEntityID = entityManager.addEntity();
        const collectibleSprite = new MockSprite();
        const collectibleSpriteComponent = new SpriteComponent(collectibleSprite as never);
        const collectibleComponent = new CollectibleComponent();
        const collectibleVisibilityComponent = new VisibilityComponent(true);

        entityManager.addComponent(collectibleEntityID, ComponentID.SPRITE, collectibleSpriteComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.COLLECTIBLE, collectibleComponent);
        entityManager.addComponent(collectibleEntityID, ComponentID.VISIBILITY, collectibleVisibilityComponent);

        mockInput.keys["E"].isDown = false;

        collectibleSprite.x = playerSprite.x + 10;
        collectibleSprite.y = playerSprite.y + 10;

        positionComponent.x = playerSprite.x;
        positionComponent.y = playerSprite.y;

        system.update();

        expect(inventoryComponent.inventory.has(collectibleEntityID)).toBe(false);
        expect(collectibleSprite.setVisible).not.toHaveBeenCalled();
    });
});

