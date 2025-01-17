import { CollectibleStateData } from "./CollectibleStateData.ts";

export class CollectibleState {
    public collectibles: CollectibleStateData[];

    constructor(collectibles: CollectibleStateData[] = []) {
        this.collectibles = collectibles;
    }
}