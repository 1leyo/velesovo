import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";

export class LevelMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;

    constructor() {
        super({ key: "LevelMenuScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.makeBackground();

        this.makeMenuTitle();

        this.makeMenuOptions();

        this.makeLeftMenuItemSelector();

        this.menuSystem = new MenuSystem(this.entityManager, this, MenuItemColors.LEVEL_MENU_SCENE);
        this.menuSystem.create();
    }

    private makeBackground(): void {
        const background = this.entityManager.addEntity();
        this.entityManager.addComponent(background, ComponentID.BGIMAGE, new BgImageComponent("bg_level"));
    }

    private makeMenuTitle(): void {
        const menuTitle = this.entityManager.addEntity();
        this.entityManager.addComponent(
            menuTitle,
            ComponentID.MENUITEM,
            new MenuItemComponent("Velesovo", 225, "Cardinal", "#ffffff", 600, 100, false)
        );
    }

    private makeMenuOptions(): void {
        const selectMenuOpt = this.entityManager.addEntity();
        this.entityManager.addComponent(
            selectMenuOpt,
            ComponentID.MENUITEM,
            new MenuItemComponent("Level starten", 30, "Gurmukhi", "#000000", 385, 780, true)
        );
    }

    private makeLeftMenuItemSelector(): void {
        const leftMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.ICON, new IconComponent("selector_pause_menu", 60, 45, true));
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.POSITION, new PositionComponent(315, 773));
    }
}