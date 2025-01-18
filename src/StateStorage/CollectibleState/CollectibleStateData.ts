export class CollectibleStateData {
    public x: number;
    public y: number;
    public scale: number;
    public assetKey: string;
    public type: string;
    public isVisible: boolean;
    public isPickedUp: boolean;

    constructor(
        x: number,
        y: number,
        scale: number,
        assetKey: string,
        type: string,
        isVisible: boolean,
        isPickedUp: boolean
    ) {
        this.x = x;
        this.y = y;
        this.scale = scale;
        this.assetKey = assetKey;
        this.type = type;
        this.isVisible = isVisible;
        this.isPickedUp = isPickedUp;
    }
}