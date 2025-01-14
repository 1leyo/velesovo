import { beforeEach, describe, expect, it } from "vitest";
import { EntityManager } from "../Entity/EntityManager.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleTypeComponent } from "../Components/CollectibleTypeComponent.ts";
import { CollectibleType } from "../Constants/CollectibleType.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { CollectibleStateHelper } from "../Helper/CollectibleStateHelper.ts";

let entityManager: EntityManager;
let helper: CollectibleStateHelper;

const mockSprite = {
    texture: { key: "mockedTextureKey" },
} as unknown as Phaser.Physics.Matter.Sprite;




describe("Testing: class CollectibleStateHelper", () => {
    beforeEach(() => {
        entityManager = new EntityManager();
        helper = new CollectibleStateHelper(entityManager);

        const spriteComponent = new SpriteComponent(mockSprite);
        const typeComponent = new CollectibleTypeComponent(CollectibleType.POTION);
        const positionComponent = new PositionComponent(240, 925);
        const visibilityComponent = new VisibilityComponent(true);
        const collectibleComponent = new CollectibleComponent(false);

        const entityID = entityManager.addEntity();
        entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(entityID, ComponentID.COLLECTIBLE_TYPE, typeComponent);
        entityManager.addComponent(entityID, ComponentID.POSITION, positionComponent);
        entityManager.addComponent(entityID, ComponentID.VISIBILITY, visibilityComponent);
        entityManager.addComponent(entityID, ComponentID.COLLECTIBLE, collectibleComponent);
    });

    it("Should make a CollectibleState with correct values.", () => {
        const state = helper.makeCollectibleState();
        const stateData = state.collectibles[0];

        expect(stateData.x).toBe(240);
        expect(stateData.y).toBe(925);
        expect(stateData.isVisible).toBe(true);
    });
});