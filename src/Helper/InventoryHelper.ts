import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";

export class InventoryHelper {
    private inventory: Map<string, Entity>;

    constructor(inventoryComponent: InventoryComponent) {
        this.inventory = inventoryComponent.inventory;
    }

    public getCollectibleCountByKey(assetKey: string): number {
        let count = 0;

        this.inventory.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

            if(spriteComponent.spriteKey === assetKey) { count += 1; }
        });

        return count;
    }
}