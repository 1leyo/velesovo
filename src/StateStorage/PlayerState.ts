export class PlayerState {
    public position: { x: number; y: number };
    public assetKey: string;

    constructor(position: { x: number; y: number }, assetKey: string) {
        this.assetKey = assetKey;
        this.position = position;
    }

    public toJSONString(): string {
        return JSON.stringify(this);
    }

    public static fromJSONString(jsonString: string): PlayerState {
        const data = JSON.parse(jsonString);
        return new PlayerState(data.position, data.assetKey);
    }
}