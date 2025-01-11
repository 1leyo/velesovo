import { PlayerState } from "./PlayerState.ts";

export class SceneState {
    public playerState: PlayerState;

    constructor(playerState: PlayerState) {
        this.playerState = playerState;
    }

    /**
     * Serializes the SceneState to a JSON object.
     * @returns {object} A JSON representation of the SceneState.
     */
    public toJSON(): object {
        return {
            playerState: this.playerState.toJSON(),
        };
    }

    /**
     * Deserializes a JSON object into a SceneState instance.
     * @param data The JSON object to deserialize.
     * @returns {SceneState} A new SceneState instance.
     */
    // @ts-expect-error("data: any is allowed here, because it is loaded from local storage.")
    public static fromJSON(data): SceneState {
        const playerState = PlayerState.fromJSON(data.playerState);
        return new SceneState(playerState);
    }
}