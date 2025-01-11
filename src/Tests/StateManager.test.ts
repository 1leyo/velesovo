import { describe, expect, it } from "vitest";
import { StateManager } from "../StateStorage/StateManager.ts";

describe("Testing: class StateManager", () => {
    it("Should properly save and retrieve player position specified.", () => {
        StateManager.savePlayerPosition(240, 192);

        const position = StateManager.loadPlayerPosition()!;

        expect(position.x).toBe(240);
        expect(position.y).toBe(192);
    });
});