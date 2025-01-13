import { EntityManager } from "../Entity/EntityManager.ts";
import { InventoryItemFactory } from "../Factories/InventoryItemFactory.ts";
import { InventoryGUISystem } from "../Systems/InventoryGUISystem.ts";

export class InventoryScene extends Phaser.Scene {
    private entityManagerLW: EntityManager; // neu: Test, wird benötigt, um im InventoryGUISystem auf playerEntity reference zugreifen zu können für inventory helper
    
    private entityManager: EntityManager;
    private inventoryItemFactory: InventoryItemFactory;
    private inventoryGUISystem: InventoryGUISystem;

    constructor() { super({ key: "InventoryScene" }); }

    public init(data: { entityManagerLW: EntityManager; lightWorldScene: Phaser.Scene }): void {
        if (!data.entityManagerLW) {
            throw new Error("Required entity manager of light world not provided to InventoryScene.");
        }
        this.entityManagerLW = data.entityManagerLW;
    }

    public create(): void {
        this.entityManager = new EntityManager();
    
        this.inventoryItemFactory = new InventoryItemFactory(this.entityManager, this);
        this.inventoryItemFactory.create();

        this.inventoryGUISystem = new InventoryGUISystem(this.entityManager, this.entityManagerLW, this);
        this.inventoryGUISystem.create();

        console.log("InventoryScene create aufgerufen");
    }
}