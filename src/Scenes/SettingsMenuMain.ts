import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundSystem } from "../Systems/FxSoundSystem.ts";

export class SettingsMenuMain extends Phaser.Scene {
    private entityManager: EntityManager;
    private menuSystem: MenuSystem;

    private bgSoundFactory: BgSoundFactory;
    private bgSoundSystem: BgSoundSystem;
    private fxSoundManager: FxSoundSystem;

    constructor() {
        super({ key: "SettingsMenuMain" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.makeBackground();
        this.makeMenuTitle();
        this.makeMenuOptions();
        this.makeLeftMenuItemSelector();
        this.makeRightMenuItemSelector();
        this.makeSound();

        this.menuSystem = new MenuSystem(this.entityManager, this, MenuItemColors.PAUSE_MENU_LW);
        this.menuSystem.create();
    }

    private makeBackground(): void {
        const background = this.entityManager.addEntity();
        this.entityManager.addComponent(background, ComponentID.BGIMAGE, new BgImageComponent("settings_menu_main"));
    }

    private makeMenuTitle(): void {
        const menuTitle = this.entityManager.addEntity();
        this.entityManager.addComponent(
            menuTitle,
            ComponentID.MENUITEM,
            new MenuItemComponent("Velesovo", 170, "Cardinal", "#233D26", 672, 180, false)
        );
    }

    private makeMenuOptions(): void {
        const selectMenuOpt = this.entityManager.addEntity();

        this.entityManager.addComponent(
            selectMenuOpt,
            ComponentID.MENUITEM,
            new MenuItemComponent("Zurück", 40, "Gurmukhi", "#849441", 895, 730, true)
        );
    }

    private makeLeftMenuItemSelector(): void {
        const leftMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.ICON, new IconComponent("selector_pause_menu", 60, 49, true));
        this.entityManager.addComponent(leftMenuItemSelector, ComponentID.POSITION, new PositionComponent(816, 730));
    }

    private makeRightMenuItemSelector(): void {
        const rightMenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.ICON, new IconComponent("selector_pause_menu", 60, 49, true));
        this.entityManager.addComponent(rightMenuItemSelector, ComponentID.POSITION, new PositionComponent(1042, 730));
    }

    private makeSound(): void {
        this.bgSoundFactory = new BgSoundFactory(this.entityManager, "snd_LightWorld");
        this.bgSoundFactory.create();

        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);
        this.bgSoundSystem.create();

        this.fxSoundManager = new FxSoundSystem(this);
        this.fxSoundManager.create();
    }
}