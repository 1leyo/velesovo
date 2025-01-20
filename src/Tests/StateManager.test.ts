import { beforeEach, describe, expect, it } from "vitest";
import { StateManager } from "../StateStorage/StateManager.ts";
import { Constants } from "../Constants/Constants.ts";

const localStorageMock = {
    store: {} as Record<string, string>,

    getItem(key: string): string | null {
        return this.store[key] || null;
    },

    setItem(key: string, value: string): void {
        this.store[key] = value;
    },

    removeItem(key: string): void {
        delete this.store[key];
    },

    clear(): void {
        this.store = {};
    },
};

const expectedPosX = Constants.SPAWN_COORDINATES.X;
const expectedPosY = Constants.SPAWN_COORDINATES.Y;

describe("Testing: singleton class StateManager", () => {
    beforeEach(() => {
        // @ts-expect-error("This error is expected. This is required for mocking the localStorage")
        globalThis.localStorage = localStorageMock;
        localStorage.clear();
    });

    it("Should correctly load player position saved.", () => {
        const stateManager = StateManager.getInstance();
        stateManager.initializeDefaults();

        const position = stateManager.loadPlayerPosition();
        expect(position.x).toBe(expectedPosX);
        expect(position.y).toBe(expectedPosY);
    });

    it("Should initialize default player position if no position is stored", () => {
        const stateManager = StateManager.getInstance();
        stateManager.initializeDefaults();

        const storedPosition = localStorageMock.getItem("State_Player_Position")!;
        const parsed = JSON.parse(storedPosition);

        expect(parsed.x).toBe(expectedPosX);
        expect(parsed.y).toBe(expectedPosY);
    });

    it("Should save a given position correctly.", () => {
        const stateManager = StateManager.getInstance();
        const position = { x: 10, y: 20 };

        stateManager.savePlayerPosition(position.x, position.y);
        const loadedPosition = stateManager.loadPlayerPosition();

        expect(loadedPosition).toEqual(position);
    });

    it("Should reset to default position if data is unavailable.", () => {
        const stateManager = StateManager.getInstance();
        localStorage.removeItem("State_Player_Position");

        const loadedPosition = stateManager.loadPlayerPosition();

        expect(loadedPosition).toEqual({ x: expectedPosX, y: expectedPosY });
    });
});