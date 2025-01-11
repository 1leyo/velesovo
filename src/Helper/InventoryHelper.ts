import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import collectibleNames from "../JSON/collectible_names.json";

/**
 * Helper class for working with the inventory to retrieve and manage collectible items.
 *
 * This class provides methods to get the count of collectibles by their key,
 * retrieve the display name of a collectible, and remove a collectible from the inventory.
 */
export class InventoryHelper {
    private inventoryComponent: InventoryComponent;

    /**
     * Creates a new instance of InventoryHelper.
     *
     * @param {InventoryComponent} inventoryComponent - The InventoryComponent to work with.
     */
    constructor(inventoryComponent: InventoryComponent) {
        this.inventoryComponent = inventoryComponent;
    }

    /**
     * Returns the count of collectibles in the inventory that match the given key.
     *
     * @param {string} assetKey - The key of the collectible to search for.
     * @returns {number} The count of collectibles that match the given key.
     * @throws {Error} If the SpriteComponent of an entity is not found.
     */
    public getCollectibleCountByKey(assetKey: string): number {
        let count = 0;

        this.inventoryComponent.inventory.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

            if(spriteComponent.spriteKey === assetKey) { count += 1; }
        });

        return count;
    }

    /**
     * Returns the display name of a collectible based on the given key.
     *
     * @param {string} assetKey - The key of the collectible to search for.
     * @returns {string} The name of the collectible corresponding to the given key.
     * @throws {Error} If no name is found for the given key.
     */
    public getCollectibleDisplayName(assetKey: string): string {
        const names: Record<string, string> = collectibleNames;
        const result = names[assetKey];

        if(!result) { throw new Error(`Cannot find name for key: ${assetKey}`); }

        return result;
    }

    /**
     * Removes one instance of the specified collectible from the inventory.
     *
     * @param {string} assetKey - The key of the collectible to remove.
     * @returns {boolean} - True if a collectible was removed, false otherwise.
     */
    public removeOneOfType(assetKey: string): boolean {
        return this.removeEntitiesOfType(assetKey, 1);
    }

    /**
     * Removes given amount of instances of the specified collectible from the inventory.
     *
     * @param {string} assetKey - The key of the collectible to remove.
     * @param {number} amount - Amount of instances to be removed.
     * @returns {boolean} - True if collectibles were removed, false otherwise.
     */
    public removeEntitiesOfType(assetKey: string, amount: number): boolean {
        const amountInInventory = this.getCollectibleCountByKey(assetKey);
        let itemsDeleted = 0;

        if(amountInInventory < amount) {
            throw new Error(`Inventory contains ${amountInInventory} of type ${assetKey}. Tried to remove ${amount}`);
        }

        for(const [id, entity] of this.inventoryComponent.inventory) {
            if(itemsDeleted == amount) { return true; }

            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

            if(spriteComponent.spriteKey === assetKey) {
                this.inventoryComponent.inventory.delete(id);
                itemsDeleted++;
            }
        }

        return (itemsDeleted == amount);
    }

    public toStringArray(): string[] {
        const result: string[] = [];

        this.inventoryComponent.inventory.forEach((entity: Entity) => {
            const spriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);
            const key = spriteComponent.spriteKey;

            result.push(key);
        });

        return result;
    }
}