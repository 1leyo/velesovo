import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";

export class PauseMenuDW extends Phaser.Scene {
    private entityManager: EntityManager;
    private menuSystem: MenuSystem;

    constructor() {
        super({ key: "PauseMenuDW" });
    }

    public create(): void {
        this.entityManager = new EntityManager(); 

        this.makeBackground();

        this.makeMenuTitle();

        this.makeMenuOptions();

        this.makeLeftMenuItemSelector();

        this.makeRightMenuItemSelector();

        this.menuSystem = new MenuSystem(this.entityManager, this, MenuItemColors.PAUSE_MENU_DW);
        this.menuSystem.create();
    }

    private makeBackground(): void {
        const background = this.entityManager.addEntity();
        this.entityManager.addComponent(background, ComponentID.BGIMAGE, new BgImageComponent("pause_menu_dw"));
    }

    private makeMenuTitle(): void {
        const menuTitle = this.entityManager.addEntity();
        this.entityManager.addComponent(
            menuTitle,
            ComponentID.MENUITEM,
            new MenuItemComponent("Velesovo", 170, "Cardinal", "#FFFFFF", 672, 180, false)
        );
    }

    private makeMenuOptions(): void {
        const selectMenuOpt1 = this.entityManager.addEntity();
        const selectMenuOpt2 = this.entityManager.addEntity();
        const selectMenuOpt3 = this.entityManager.addEntity();
        const selectMenuOpt4 = this.entityManager.addEntity();
        this.entityManager.addComponent(
            selectMenuOpt1,
            ComponentID.MENUITEM,
            new MenuItemComponent("Play", 40, "Gurmukhi", "#90B1BC", 921, 425, true)
        );

        this.entityManager.addComponent(
            selectMenuOpt2,
            ComponentID.MENUITEM,
            new MenuItemComponent("Neustart", 40, "Gurmukhi", "#90B1BC", 878, 505, true)
        );

        this.entityManager.addComponent(
            selectMenuOpt3,
            ComponentID.MENUITEM,
            new MenuItemComponent("Einstellungen", 40, "Gurmukhi", "#90B1BC", 832, 585, true)
        );

        this.entityManager.addComponent(
            selectMenuOpt4,
            ComponentID.MENUITEM,
            new MenuItemComponent("Spiel beenden", 40, "Gurmukhi", "#90B1BC", 825, 665, true)
        );
    }

    private makeLeftMenuItemSelector(): void {
        const leftMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.ICON, new IconComponent("selector_PauseMenu", 60, 49, true));
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.POSITION, new PositionComponent(836, 422));
    }

    private makeRightMenuItemSelector(): void {
        const rightMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.ICON, new IconComponent("selector_PauseMenu", 60, 49, true));
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.POSITION, new PositionComponent(1022, 422));
    }
}
