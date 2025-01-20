export class InventoryRenderData {
    public itemIndex: number;
    public position: { X: number; Y: number };
    public isOccupied: boolean;
    public collectibleName: string;

    constructor(itemIndex: number, position: { X: number; Y: number }, isOccupied: boolean, collectibleName: string) {
        this.itemIndex = itemIndex;
        this.position = position;
        this.isOccupied = isOccupied;
        this.collectibleName = collectibleName;
    }
}