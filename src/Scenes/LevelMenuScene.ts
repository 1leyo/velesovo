import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { ButtonFactory } from "../Factories/ButtonFactory.ts";
import { ButtonSystem } from "../Systems/ButtonSystem.ts";
import { BgSoundFactory } from "../Factories/BgSoundFactory.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { FxSoundSystem } from "../Systems/FxSoundSystem.ts";

export class LevelMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;

    private buttonFactory: ButtonFactory;
    private buttonSystem: ButtonSystem;

    private bgSoundFactory: BgSoundFactory;
    private bgSoundSystem: BgSoundSystem;
    private fxSoundManager: FxSoundSystem;

    constructor() {
        super({ key: "LevelMenuScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.makeBackground();
        this.makeMenuTitle();
        this.makeMenuOptions();
        this.makeMenuItemSelector();
        this.makeButtons();
        this.makeSound();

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
            new MenuItemComponent("Velesovo", 225, "Cardinal", "#ffffff", 600, 80, false)
        );
    }

    private makeMenuOptions(): void {
        const selectMenuOpt = this.entityManager.addEntity();
        this.entityManager.addComponent(
            selectMenuOpt,
            ComponentID.MENUITEM,
            new MenuItemComponent("Level starten", 32, "Gurmukhi", "#000000", 435, 745, true)
        );
    }

    private makeMenuItemSelector(): void {
        const MenuItemSelector = this.entityManager.addEntity();
        this.entityManager.addComponent(MenuItemSelector, ComponentID.ICON, new IconComponent("selector_level_menu", 50, 35, true));
        this.entityManager.addComponent(MenuItemSelector, ComponentID.POSITION, new PositionComponent(375, 745));
    }

    private makeButtons(): void {
        this.buttonFactory = new ButtonFactory(this.entityManager, this, "buttons_levelMenu");
        this.buttonFactory.create();

        this.buttonSystem = new ButtonSystem(this.entityManager, this);
        this.buttonSystem.create();
    }

    private makeSound(): void {
        this.bgSoundFactory = new BgSoundFactory(this.entityManager, "snd_StartMenu");
        this.bgSoundFactory.create();

        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);
        this.bgSoundSystem.create();

        this.fxSoundManager = new FxSoundSystem(this);
        this.fxSoundManager.create();
    }
}