import { describe, it, expect, beforeEach } from "vitest";
import { PlayerState } from "../StateStorage/PlayerState.ts";

const mockPosition = { x: 450, y: 650 };
const mockKey = "mock_key";
let playerState: PlayerState;

describe("Testing: class PlayerState", () => {
    beforeEach(() => {
        playerState = new PlayerState(mockPosition, mockKey);
    });

    it("Should contains correct position after being loaded from JSON.", () => {
        const json = playerState.toJSONString();

        const loadedFromJson = PlayerState.fromJSONString(json);

        expect(loadedFromJson.position.x).toBe(mockPosition.x);
        expect(loadedFromJson.position.y).toBe(mockPosition.y);
    });

    it("Should contain correct assetKey after being loaded from JSON.", () => {
        const json = playerState.toJSONString();

        const loadedFromJson = PlayerState.fromJSONString(json);

        expect(loadedFromJson.assetKey).toBe(mockKey);
    });

    it("Should be correctly instantiated from JSON.", () => {
        const json = playerState.toJSONString();

        const loadedFromJson = PlayerState.fromJSONString(json);

        expect(loadedFromJson).toBeInstanceOf(PlayerState);
    });
});