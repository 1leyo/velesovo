import { beforeEach, describe, expect, it, vi } from "vitest";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { CameraSystem } from "../../Systems/CameraSystem.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { Entity } from "../../Entity/Entity.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { InputComponent } from "../../Components/InputComponent.ts";
import { Constants } from "../../Constants/Constants.ts";

class MockCamera {
    setZoom = vi.fn();
    startFollow = vi.fn();
}

class MockSprite {
    texture = {
        key: "collectible_mushroom"
    };
}

describe("system class CameraSystem", () => {
    let entityManager: EntityManager;
    let cameraSystem: CameraSystem;
    let mockCamera: MockCamera;

    beforeEach(() => {
        entityManager = new EntityManager();
        mockCamera = new MockCamera();

        cameraSystem = new CameraSystem(entityManager, mockCamera as never);
    });

    it("Should properly set the camera zoom on create.", () => {
        makeEntityWithSpriteAndInputComponent();

        cameraSystem.create();

        expect(mockCamera.setZoom).toHaveBeenCalledWith(Constants.CAMERA_ZOOM);
    });

    it("Should make the camera follow the player.", () => {
        const entity = makeEntityWithSpriteAndInputComponent();
        const spriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);

        cameraSystem.create();

        expect(mockCamera.startFollow).toHaveBeenCalledWith(spriteComponent.sprite, true);
    });

    it("Should throw an error if no SpriteComponent is found.", () => {
        const entity = makeEntityWithSpriteAndInputComponent();
        entity.components.delete(ComponentID.SPRITE);

        expect(() => {cameraSystem.create();}).toThrowError();
    });

    function makeEntityWithSpriteAndInputComponent(): Entity {
        const entityID = entityManager.addEntity();

        const sprite = new MockSprite();
        const spriteComponent = new SpriteComponent(sprite as never);

        const inputKeys = {};
        const inputComponent = new InputComponent(inputKeys as never);

        entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(entityID, ComponentID.INPUT, inputComponent);

        return entityManager.getEntity(entityID)!;
    }
});

