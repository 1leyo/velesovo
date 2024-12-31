import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

export class MainMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;

    constructor() {
        super({ key: "MainMenuScene" });
    }

    // evtl. noch anpassen, Bezeichnungen dafür, was die einzelnen geaddeten Components sind (z. B. Title, Subtitle, Icon, usw.)
    public create(): void {
        this.entityManager = new EntityManager();

        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.BGIMAGE, new BgImageComponent("background"));

        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.MENUITEM, new MenuItemComponent("Velesovo", 225, "Cardinal", "#ffffff", 125, 158, false));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.MENUITEM, new MenuItemComponent("Level", 51, "Gurmukhi", "#ffffff", 227, 672, true));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.MENUITEM, new MenuItemComponent("Spiel fortsetzen", 51, "Gurmukhi", "#ffffff", 227, 778, true));
        this.entityManager.addComponent(this.entityManager.addEntity(), ComponentID.MENUITEM, new MenuItemComponent("Einstellungen", 54, "Gurmukhi", "#ffffff", 227, 884, true));

        const idMenuItemSelector1 = this.entityManager.addEntity();
        const idMenuItemSelector2 = this.entityManager.addEntity();
        this.entityManager.addComponent(idMenuItemSelector1, ComponentID.ICON, new IconComponent("selector", 70, 58));
        this.entityManager.addComponent(idMenuItemSelector1, ComponentID.POSITION, new PositionComponent(135, 670));
        this.entityManager.addComponent(idMenuItemSelector2, ComponentID.ICON, new IconComponent("selector", 70, 58));
        this.entityManager.addComponent(idMenuItemSelector2, ComponentID.POSITION, new PositionComponent(375, 670));

        this.menuSystem = new MenuSystem(this.entityManager, this, "MainMenuScene");
        this.menuSystem.create();
    }

    public update(): void {
    }
}