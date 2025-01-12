import { EntityManager } from "../Entity/EntityManager.ts";
import { InventoryItemFactory } from "../Factories/InventoryItemFactory.ts";
import { InventoryGUISystem } from "../Systems/InventoryGUISystem.ts";

export class InventoryScene extends Phaser.Scene {
    private entityManager: EntityManager;
    private inventoryItemFactory: InventoryItemFactory;
    private inventoryGUISystem: InventoryGUISystem;

    constructor() { super({ key: "InventoryScene" }); }

    public create(): void {
        this.entityManager = new EntityManager();

        this.inventoryItemFactory = new InventoryItemFactory(this.entityManager, this, "inventoryItems");
        this.inventoryGUISystem = new InventoryGUISystem(this.entityManager, this);
    }
    
    public update(): void {
    }
}