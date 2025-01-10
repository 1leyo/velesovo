import { EntityManager } from "../Entity/EntityManager.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { MenuSystem } from "../Systems/MenuSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { MenuItemColors } from "../Constants/MenuItemColors.ts";
import { GUIConstants } from "../Constants/GUIConstants.ts";
import { GUIImageComponent } from "../Components/GUIImageComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import Image = Phaser.GameObjects.Image;
import { IconComponent } from "../Components/IconComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";

export class LevelMenuScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private menuSystem: MenuSystem;
    private homeButton: Entity;

    constructor() {
        super({ key: "LevelMenuScene" });
    }

    public create(): void {
        this.entityManager = new EntityManager();

        this.makeBackground();

        this.makeMenuTitle();
        this.makeMenuOptions();
        this.makeMenuItemSelector();

        this.initializeHomeButton();

        this.menuSystem = new MenuSystem(this.entityManager, this, MenuItemColors.LEVEL_MENU_SCENE);
        this.menuSystem.create();

        this.registerEvents();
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

    /**
     * Creates and initializes the homeButton entity which consists of a GUIImage and position component.
     *
     * @throws {Error} If the inventory button could not be created.
     */
    private initializeHomeButton(): void {
        const pauseButtonID = this.entityManager.addEntity();

        const button = this.makeButton(70, 70, "home_icon");
        button.setScale(0.45);
        const guiImageComponent = new GUIImageComponent(button);
        const positionComponent = new PositionComponent(button.x, button.y);

        this.entityManager.addComponent(pauseButtonID, ComponentID.GUI_IMAGE, guiImageComponent);
        this.entityManager.addComponent(pauseButtonID, ComponentID.POSITION, positionComponent);

        const tempEntity = this.entityManager.getEntity(pauseButtonID);
        if(!tempEntity) { throw new Error("Error when creating inventoryButton Entity."); }

        this.homeButton = tempEntity;

        guiImageComponent.image.on("pointerover", () => {
            this.events.emit(GUIEvents.SHOW_INFOTEXT_HOME);
        });

        guiImageComponent.image.on("pointerout", () => {
            this.events.emit(GUIEvents.HIDE_INFOTEXT_HOME);
        });
    }

    /**
     * Creates a Phaser image object which acts as a button by setting it interactive.
     *
     * @returns {Phaser.GameObjects.Image} The Phaser image object created.
     */
    private makeButton(originX: number, originY: number, imageKey: string): Image {
        const button = this.add.image(originX, originY, imageKey);
        button.setScrollFactor(0);
        button.setDepth(GUIConstants.GUI_DEPTH);
        button.setInteractive();
        return button;
    }

    private registerEvents(): void {
        if(!this.input.keyboard) { throw new Error("Keyboard input not found or not properly initialized."); }

        this.input.keyboard.on("keydown-ESC", () => this.scene.start("MainMenuScene"));

        const infoText = this.add.text(130, 70, "Drücke ESC", {
            fontFamily: "Gurmukhi",
            fontSize: "25px",
            color: "#ffffff",
        }).setOrigin(0, 0).setAlpha(0);

        this.events.on(GUIEvents.SHOW_INFOTEXT_HOME, () => {
            infoText.setAlpha(1);
        });

        this.events.on(GUIEvents.HIDE_INFOTEXT_HOME, () => {
            infoText.setAlpha(0);
        });
    }


}