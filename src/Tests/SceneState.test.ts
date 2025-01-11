import { describe, it, expect, beforeEach } from "vitest";
import { SceneState } from "../StateStorage/SceneState.ts";
import { PlayerState } from "../StateStorage/PlayerState.ts";

const mockPosition = { x: 450, y: 650 };
const mockKey = "mock_key_scenestate_test";

const mockPlayerState = new PlayerState(mockPosition, mockKey);
let sceneState: SceneState;

describe("Testing: class SceneState", () => {
    beforeEach(() => {
        sceneState = new SceneState(mockPlayerState);
    });

    it("Contains correct data after being loaded from JSON", () => {
        const jsonString = sceneState.toJSONString();

        const sceneStateNew = SceneState.fromJSONString(jsonString);

        expect(sceneStateNew.playerState.position.x).toBe(mockPosition.x);
        expect(sceneStateNew.playerState.position.y).toBe(mockPosition.y);
        expect(sceneStateNew.playerState.assetKey).toBe(mockKey);
        expect(sceneStateNew).toBeInstanceOf(SceneState);
    });
});