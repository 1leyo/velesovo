import { CollectibleData } from "./CollectibleData.ts";

export class Quest {
    public collectiblesRequired: CollectibleData[];
    public reward: CollectibleData[];

    constructor(collectiblesRequired: CollectibleData[], reward: CollectibleData[]) {
        this.collectiblesRequired = collectiblesRequired;
        this.reward = reward;
    }
}