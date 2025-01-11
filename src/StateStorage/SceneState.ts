import { PlayerState } from "./PlayerState.ts";

export class SceneState {
    public playerState: PlayerState;

    constructor(playerState: PlayerState) {
        this.playerState = playerState;
    }

    public toJSONString(): string {
        return JSON.stringify(this);
    }

    public static fromJSONString(jsonString: string): SceneState {
        const data = JSON.parse(jsonString);

        const playerState = PlayerState.fromJSONString(JSON.stringify(data.playerState));
        return new SceneState(playerState);
    }
}