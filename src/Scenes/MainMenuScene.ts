import { EntityManager } from "../Entity/EntityManager.ts";
import { TextComponent } from "../Components/TextComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

export class MainMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;

    constructor() {
        super({ key: "MainMenu" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.TEXT, new TextComponent("Velesovo", 84, "Arial", "#e01073", 400, 400));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.TEXT, new TextComponent("Level", 25, "Arial", "#e01073", 400, 500));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.TEXT, new TextComponent("Spiel fortsetzen", 25, "Arial", "#e01073", 400, 600));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.TEXT, new TextComponent("Einstellungen", 25, "Arial", "#e01073", 500, 500));

        this.menuSystem = new MenuSystem(this.entityManager, this);
        this.menuSystem.create();
    }



    public update(): void {
        //this.menuSystem.update();
    }
}