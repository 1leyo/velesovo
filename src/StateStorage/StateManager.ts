import { Constants } from "../Constants/Constants.ts";

export class StateManager {
    public static initializeDefaults(): void {
        this.initializePlayerPositionDefault();
    }

    private static initializePlayerPositionDefault(): void {
        const storageContent = localStorage.getItem("State_Player_Position");

        if(storageContent === null) {
            this.savePlayerPosition(
                Constants.SPAWN_COORDINATES.X,
                Constants.SPAWN_COORDINATES.Y
            );
        }
    }

    public static savePlayerPosition(x: number, y: number): void {
        const position: {x: number, y: number } = { x, y };

        const jsonString: string = JSON.stringify(position);

        localStorage.setItem("State_Player_Position", jsonString);
    };

    public static loadPlayerPosition(): { x: number, y: number } {
        let position: { x: number, y: number } | undefined = undefined;
        const data = localStorage.getItem("State_Player_Position");

        if(data) {
            position = JSON.parse(data);
        }

        if(!position) {
            console.warn("Player position unavailable. Player position is being reset.");
            this.initializePlayerPositionDefault();
            return { x: Constants.SPAWN_COORDINATES.X, y: Constants.SPAWN_COORDINATES.Y };
        }

        return position;
    }
}