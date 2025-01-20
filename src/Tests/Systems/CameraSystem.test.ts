import { beforeEach, describe, expect, it, vi } from "vitest";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { CameraSystem } from "../../Systems/CameraSystem.ts";
import { Constants } from "../../Constants/Constants.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";

class MockCamera {
    setZoom = vi.fn();
    startFollow = vi.fn();
}

describe("system class CameraSystem", () => {
    let entityManager: EntityManager;
    let cameraSystem: CameraSystem;
    let mockCamera: MockCamera;

    beforeEach(() => {
        entityManager = new EntityManager();

        vi.spyOn(entityManager, "getEntitiesWithComponents").mockReturnValue([
            {
                components: new Map([
                    [ComponentID.SPRITE, { sprite: "MockSprite" }],
                    [ComponentID.INPUT, {}], // InputComponent is expected but empty for this test
                ]),
                id: "mock_entity_id",
                getComponent: vi.fn()
            },
        ]);

        mockCamera = new MockCamera();
        cameraSystem = new CameraSystem(entityManager, mockCamera as never);
    });

    it("Should properly set the camera zoom on create.", () => {
        cameraSystem.create();

        expect(mockCamera.setZoom).toHaveBeenCalledWith(Constants.CAMERA_ZOOM);
    });

    it("Should make the camera follow the player.", () => {
        cameraSystem.create();
        expect(mockCamera.startFollow).toHaveBeenCalledWith("MockSprite", true);
    });

    it("Should throw an error if no SpriteComponent is found.", () => {
        vi.spyOn(entityManager, "getEntitiesWithComponents").mockReturnValue([
            {
                components: new Map([[ComponentID.INPUT, {}]]),
                id: "mock_entity_id",
                getComponent: vi.fn()
            }
        ]);

        expect(() => cameraSystem.create()).toThrowError("SpriteComponent not found.");
    });
});