export class PlayerState {
    public position: { x: number; y: number };
    public assetKey: string;

    constructor(position: { x: number; y: number }, assetKey: string) {
        this.assetKey = assetKey;
        this.position = position;
    }

    /**
     * Serializes the PlayerState to a JSON object.
     * @returns {object} A JSON representation of the PlayerState.
     */
    public toJSON(): object {
        return {
            position: this.position,
            assetKey: this.assetKey,
        };
    }


    /**
     * Deserializes a JSON object into a PlayerState instance.
     * @param data The JSON object to deserialize.
     * @returns {PlayerState} A new PlayerState instance.
     */
    // @ts-expect-error("data: any is allowed here, because it is loaded from local storage.")
    public static fromJSON(data): PlayerState {
        return new PlayerState(data.position, data.assetKey);
    }
}