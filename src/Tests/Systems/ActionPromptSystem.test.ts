import { beforeEach, describe, expect, it, vi } from "vitest";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { ActionPromptSystem } from "../../Systems/ActionPromptSystem.ts";
import { ActionPromptComponent } from "../../Components/ActionPromptComponent.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { GUIEvents } from "../../Constants/GUIEvents.ts";

vi.mock("phaser");

class MockScene {
    add = {
        sprite: vi.fn((_posX: number, _posY: number, _key: string) => {
            return mockSprite;
        })
    };
    events = {
        on: vi.fn(),
        emit: vi.fn()
    };
}

const mockSprite = {
    setScale: vi.fn(),
    setVisible: vi.fn(),
    setDepth: vi.fn()
};

describe("system class ActionPromptSystem", () => {
    let entityManager: EntityManager;
    let scene: MockScene;
    let system: ActionPromptSystem;
    let mockEntityID: string;

    beforeEach(() => {
        entityManager = new EntityManager();
        scene = new MockScene();

        mockEntityID = makeActionPromptEntity(entityManager);

        system = new ActionPromptSystem(entityManager, scene as never);
    });

    it("Should properly render action prompts for given entities.", () => {
        system.create();

        expect(scene.add.sprite).toHaveBeenCalledWith(250, 240, "actionPrompt");
    });

    it("Should make action prompts invisible by default.", () => {
        system.create();

        expect(mockSprite.setVisible).toHaveBeenCalledWith(false);
    });

    it("Should handle GUIEvents.", () => {
        scene.events.emit(GUIEvents.PROMPT_ON, mockEntityID);
        scene.events.emit(GUIEvents.PROMPT_OFF, mockEntityID);

        expect(mockSprite.setVisible).toHaveBeenCalledWith(false);
    });

    function makeActionPromptEntity(entityManager: EntityManager): string {
        const id = entityManager.addEntity();

        const component = new ActionPromptComponent("actionPrompt", 250, 250, 10);

        entityManager.addComponent(id, ComponentID.ACTION_PROMPT, component);

        return id;
    }
});