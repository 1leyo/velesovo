import { Constants } from "../Constants/Constants.ts";
import { State } from "../Constants/State.ts";

/* TODO:
 *  - Inventar speichern
 *  - NPCs speichern
 *  - Collectibles speichern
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
    }

    private initializePlayerPositionDefault(): void {
        const storageContent = localStorage.getItem(State.PLAYER_POSITION);

        if(storageContent === null) {
            this.savePlayerPosition(
                Constants.SPAWN_COORDINATES.X,
                Constants.SPAWN_COORDINATES.Y
            );
        }
    }

    public savePlayerPosition(x: number, y: number): void {
        const position: {x: number, y: number } = { x, y };

        const jsonString: string = JSON.stringify(position);

        localStorage.setItem("State_Player_Position", jsonString);
    };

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
}