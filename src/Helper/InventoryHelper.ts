import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import collectibleNames from "../JSON/collectible_names.json";

export class InventoryHelper {
    private inventoryComponent: InventoryComponent

    constructor(inventoryComponent: InventoryComponent) {
        this.inventoryComponent = inventoryComponent;
    }

    public getCollectibleCountByKey(assetKey: string): number {
        let count = 0;

        this.inventoryComponent.inventory.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

            if(spriteComponent.spriteKey === assetKey) { count += 1; }
        });

        return count;
    }

    public getCollectibleDisplayName(assetKey: string): string {
        const names: Record<string, string> = collectibleNames;
        const result = names[assetKey];

        if(!result) { throw new Error(`Cannot find name for key: ${assetKey}`); }

        return result;
    }
}