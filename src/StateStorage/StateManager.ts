import { Constants } from "../Constants/Constants.ts";
import { State } from "../Constants/State.ts";
import collectibleData from "../JSON/collectible_positions.json";
import { CollectibleState } from "./CollectibleState/CollectibleState.ts";

/* TODO:
 *  - Inventar speichern
 *  - NPCs speichern
 *  - Collectibles speichern -> Entities mit isPickedUp = true spezifisch behandeln!
 *  - Triggerzone speichern (bzw. speichern ob diese aktiv ist)
 *  - ?vollen Save erlauben?
 */

export class StateManager {
    private static instance: StateManager;

    private constructor() { }

    public static getInstance(): StateManager {
        if(!StateManager.instance) {
            return new StateManager();
        } else {
            return StateManager.instance;
        }
    }

    public initializeDefaults(): void {
        this.initializePlayerPositionDefault();
        this.initializeCollectiblesDefault();
    }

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

    public saveCollectibleState(state: CollectibleState): void {
        const jsonString = JSON.stringify(state);
        localStorage.setItem(State.COLLECTIBLES, jsonString);
    }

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

    public savePlayerPosition(x: number, y: number): void {
        const position: {x: number, y: number } = { x, y };

        const jsonString: string = JSON.stringify(position);

        localStorage.setItem("State_Player_Position", jsonString);
    };

    private initializePlayerPositionDefault(): void {
        const storageContent = localStorage.getItem(State.PLAYER_POSITION);

        if(storageContent === null) {
            this.savePlayerPosition(
                Constants.SPAWN_COORDINATES.X,
                Constants.SPAWN_COORDINATES.Y
            );
        }
    }

    private initializeCollectiblesDefault(): void {
        const storageContent = localStorage.getItem(State.COLLECTIBLES);

        if(storageContent === null) {
            const jsonString = JSON.stringify(collectibleData);
            localStorage.setItem(State.COLLECTIBLES, jsonString);
        }
    }
}