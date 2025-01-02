import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";

export class MainMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;

    constructor() {
        super({ key: "MainMenuScene" });
    }

    // versuchen etwas wie solche Zeilen "this.entityManager.addComponent(background, ComponentID.BGIMAGE, new BgImageComponent("background"));" auf Hilfsfunktionen auszulagern funktioniert nicht, bisher keine zufriedenstellende Lösung gefunden
    public create(): void {
        this.entityManager = new EntityManager();

        const background = this.entityManager.addEntity();
        this.entityManager.addComponent(background, ComponentID.BGIMAGE, new BgImageComponent("background"));

        const menuTitle = this.entityManager.addEntity();
        this.entityManager.addComponent(menuTitle, ComponentID.MENUITEM, new MenuItemComponent("Velesovo", 225, "Cardinal", "#ffffff", 125, 158, false));

        const selectMenuOpt1 = this.entityManager.addEntity();
        const selectMenuOpt2 = this.entityManager.addEntity();
        const selectMenuOpt3 = this.entityManager.addEntity();
        this.entityManager.addComponent(selectMenuOpt1, ComponentID.MENUITEM, new MenuItemComponent("Level", 51, "Gurmukhi", "#ffffff", 227, 672, true));
        this.entityManager.addComponent(selectMenuOpt2, ComponentID.MENUITEM, new MenuItemComponent("Spiel fortsetzen", 51, "Gurmukhi", "#ffffff", 227, 778, true));
        this.entityManager.addComponent(selectMenuOpt3, ComponentID.MENUITEM, new MenuItemComponent("Einstellungen", 51, "Gurmukhi", "#ffffff", 227, 884, true));

        const leftMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.ICON, new IconComponent("selector", 70, 58, true));
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.POSITION, new PositionComponent(135, 670));

        const rightMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.ICON, new IconComponent("selector", 70, 58, true));
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.POSITION, new PositionComponent(375, 670));

        this.menuSystem = new MenuSystem(this.entityManager, this, MenuItemColors.MAIN_MENU_SCENE);
        this.menuSystem.create();
    }
}