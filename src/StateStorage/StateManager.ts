import { Constants } from "../Constants/Constants.ts";
import { State } from "../Constants/State.ts";
import collectibleData from "../JSON/collectible_positions.json";
import { CollectibleState } from "./CollectibleState/CollectibleState.ts";

export class StateManager {
    private static instance: StateManager;

    private constructor() { }

    /**
     * Retrieves the single instance of the `StateManager`, creating it if necessary.
     * @returns {StateManager} The singleton instance of the StateManager.
     */
    public static getInstance(): StateManager {
        if(!StateManager.instance) {
            return new StateManager();
        } else {
            return StateManager.instance;
        }
    }

    /**
     * Initializes default values for player position and collectible states in `localStorage`.
     */
    public initializeDefaults(): void {
        this.initializePlayerPositionDefault();
        this.initializeCollectiblesDefault();
    }

    /**
     * Initializes the collectible states in `localStorage` to default values
     * if they don't already exist.
     * @private
     */
    private initializeCollectiblesDefault(): void {
        const storageContent = localStorage.getItem(State.COLLECTIBLES);

        if(storageContent === null) {
            const jsonString = JSON.stringify(collectibleData);
            localStorage.setItem(State.COLLECTIBLES, jsonString);
        }
    }

    /**
     * Initializes the player's position in `localStorage` to default spawn coordinates
     * if it doesn't already exist.
     * @private
     */
    private initializePlayerPositionDefault(): void {
        const storageContent = localStorage.getItem(State.PLAYER_POSITION);

        if(storageContent === null) {
            this.savePlayerPosition(
                Constants.SPAWN_COORDINATES.X,
                Constants.SPAWN_COORDINATES.Y
            );
        }
    }

    /**
     * Saves the given collectible state to `localStorage`.
     * @param {CollectibleState} state - The collectible state to be saved.
     */
    public saveCollectibleState(state: CollectibleState): void {
        const jsonString = JSON.stringify(state);
        localStorage.setItem(State.COLLECTIBLES, jsonString);
    }

    /**
     * Saves the player's position to `localStorage`.
     * @param {number} x - The X coordinate of the player's position.
     * @param {number} y - The Y coordinate of the player's position.
     */
    public savePlayerPosition(x: number, y: number): void {
        const position: {x: number, y: number } = { x, y };

        const jsonString: string = JSON.stringify(position);

        localStorage.setItem("State_Player_Position", jsonString);
    };

    /**
     * Loads the collectible state from `localStorage`. If the state is unavailable,
     * it resets to default and retries loading.
     * @returns {CollectibleState} The current state of collectibles.
     */
    public loadCollectibleState(): CollectibleState {
        let state: CollectibleState;
        const data = localStorage.getItem(State.COLLECTIBLES);

        if(data) {
            state = JSON.parse(data);
        } else {
            console.warn("State of collectibles could not be loaded. Collectibles are now being reset.");
            this.initializeCollectiblesDefault();
            state = this.loadCollectibleState();
        }

        return state;
    }

    /**
     * Loads the player's position from `localStorage`. If unavailable, it resets to
     * the default spawn coordinates.
     * @returns {{x: number, y: number}} The player's position.
     */
    public loadPlayerPosition(): { x: number, y: number } {
        let position: { x: number, y: number } | undefined = undefined;
        const data = localStorage.getItem(State.PLAYER_POSITION);

        if(data) { position = JSON.parse(data); }

        if(!position) {
            console.warn("Player position unavailable. Player position is being reset.");
            this.initializePlayerPositionDefault();
            return { x: Constants.SPAWN_COORDINATES.X, y: Constants.SPAWN_COORDINATES.Y };
        }

        return position;
    }

    /**
     * Resets all game state.
     */
    public resetGameState(): void {
        localStorage.clear();
    }
}