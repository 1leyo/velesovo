import { EntityManager } from "../Entity/EntityManager.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Scene } from "phaser";
import { MenuItemColorScheme } from "../Data/MenuItemColorScheme.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";
import { SceneTransitionSystem } from "./SceneTransitionSystem.ts";
import { StateManager } from "../StateStorage/StateManager.ts";

/**
 * A system that manages displaying all the menus available in the game (e.g. main menu, pause menu, ...)
 */
export class MenuSystem {
    private entityManager: EntityManager;
    private readonly scene: Scene;
    private selectedMenuIndex: number = 0;
    private options: { text: Phaser.GameObjects.Text; component: MenuItemComponent }[] = [];
    private selectors: { icon: Phaser.GameObjects.Image; component: IconComponent }[] = [];
    private colors: MenuItemColorScheme;
    private sceneTransitionSystem: SceneTransitionSystem;
    private stateManager: StateManager;

    /**
     * Creates an instance of the "Menu System".
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Scene} scene - The corresponding scene in which the menu is to be displayed.
     * @param {MenuItemColorScheme} colorScheme - The color scheme to be used.
     */
    constructor(entityManager: EntityManager, scene: Scene, colorScheme: MenuItemColorScheme) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.colors = colorScheme;
        this.stateManager = StateManager.getInstance();
    }

    /**
     * Responsible für displaying the whole menu.
     */
    public create(): void {
        this.setBackground();
        this.configureTextLayout();
        this.positionIcons();
        this.renderSelectMenu();
    }

    /**
     * Sets the background for the menu.
     * The image for the background is determined by the first entity with a "BgImage" Component since the background of
     * all menus only consist of a single image.
     */
    private setBackground(): void {
        const backgroundEntity = this.entityManager.getEntitiesWithComponent(ComponentID.BGIMAGE)[0];
        const backgroundComponent = backgroundEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent;

        if(!backgroundComponent) { throw new Error("BgImageComponent not found."); }

        this.scene.add.image(this.scene.scale.width / 2, this.scene.scale.height / 2, backgroundComponent.imageKey);
    }

    /**
     * Positions all text elements in the menu and differentiates static menu elements (e.g. title of the game) from
     * functional menu elements, which are moved to an attribute for easier access when
     * the specific functionality is added later on.
     */
    private configureTextLayout(): void {
        const textEntities = this.entityManager.getEntitiesWithComponent(ComponentID.MENUITEM);

        textEntities.forEach(entity => {
            const textComponent = this.entityManager.getComponent<MenuItemComponent>(entity.id, ComponentID.MENUITEM);

            if(!textComponent) { throw new Error("MenuItemComponent not found."); }

            const text = this.scene.add.text(
                textComponent.originX,
                textComponent.originY,
                textComponent.content, {
                    fontSize: textComponent.fontSize,
                    fontFamily: textComponent.fontFamily,
                    color: textComponent.color
                }
            ).setOrigin(0, 0);

            if(textComponent.isSelectable) {
                this.options.push({ text, component: textComponent });
            }
        });
    }

    /**
     * Positions all icons in the menu.
     */
    private positionIcons(): void {
        const iconEntities = this.entityManager.getEntitiesWithComponents([ComponentID.ICON, ComponentID.POSITION]);

        iconEntities.forEach(entity => {
            const iconComponent = this.entityManager.getComponent<IconComponent>(entity.id, ComponentID.ICON);
            if(!iconComponent) { throw new Error("IconComponent not found."); }

            const positionComponent = this.entityManager.getComponent<PositionComponent>(
                entity.id,
                ComponentID.POSITION
            );
            if(!positionComponent) { throw new Error("PositionComponent not found."); }

            const icon = this.scene.add.image(positionComponent.x, positionComponent.y, iconComponent.iconKey);
            icon.setDisplaySize(iconComponent.width, iconComponent.height);
            icon.setOrigin(0, 0);

            if(iconComponent.isASelector) {
                this.selectors.push({ icon, component: iconComponent });
            }
        });
    }

    /**
     * Renders a select menu by converting the previously positioned text elements into “buttons”.
     * Allows the user to switch between options within a selection menu using the keyboard.
     */
    private renderSelectMenu(): void {
        const initialOption = this.options[0];
        initialOption.text.setColor(this.colors.whenSelected);

        if(!this.scene.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }

        this.scene.input.keyboard.on("keydown-UP", () => this.changeMenuSelection(-1));
        this.scene.input.keyboard.on("keydown-DOWN", () => this.changeMenuSelection(1));
        this.scene.input.keyboard.on("keydown-ENTER", () => this.selectOption());
    }

    /**
     * Selects the correct selection menu option according to the user input
     * and highlights the current selection in color.
     */
    private changeMenuSelection(changeDirection: number): void {
        const previousOption = this.options[this.selectedMenuIndex];
        previousOption.text.setColor(this.colors.default);

        this.selectedMenuIndex = Phaser.Math.Wrap(this.selectedMenuIndex + changeDirection, 0, this.options.length);

        const currentOption = this.options[this.selectedMenuIndex];
        currentOption.text.setColor(this.colors.whenSelected);

        this.updateSelectorPositions(currentOption.component, currentOption.text);

        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);
    }

    /**
     * Moves the position of the selector icons to the currently selected menu option.
     */
    private updateSelectorPositions(selectedComponent: MenuItemComponent, renderedText: Phaser.GameObjects.Text): void {
        this.selectors.forEach((selector, index) => {
            const textWidth = renderedText.width;
            const offset = index === 0 ? -92 : textWidth + 22;
            const newX = selectedComponent.originX + offset;
            const newY = selectedComponent.originY;
            selector.icon.setPosition(newX, newY);
        });
    }

    /**
     * Switches to the correct scene based on the user´s selected menu option.
     */
    private selectOption(): void {
        this.scene.events.emit(SoundEvents.CHANGE_SELECTION);

        const selectedOption = this.options[this.selectedMenuIndex].component.content;
        switch (selectedOption) {
            case "Level":
                this.scene.scene.start("LevelMenuScene");
                this.scene.scene.stop();
                break;
            case "Level starten":
                this.scene.events.emit(SoundEvents.BG_STOP);
                this.sceneTransition("LightWorldScene");
                break;
            case "Spiel fortsetzen":
                this.scene.events.emit(SoundEvents.BG_STOP);
                this.sceneTransition("LightWorldScene");
                break;
            case "Einstellungen":
                if(this.scene.scene.key === "MainMenuScene") {
                    this.scene.scene.start("SettingsMenuMain");
                    this.scene.scene.stop();
                } else if(this.scene.scene.key === "PauseMenuLW") {
                    this.scene.scene.start("SettingsMenuLW");
                    this.scene.scene.stop();
                } else if(this.scene.scene.key === "PauseMenuDW"){
                    this.scene.scene.start("SettingsMenuDW");
                    this.scene.scene.stop();
                }
                break;
            case "Play":
                this.scene.scene.resume("LightWorldScene");
                this.scene.scene.stop();
                break;
            case "Neustart":
                this.scene.events.emit(SoundEvents.BG_STOP);
                this.scene.scene.start("LightWorldScene");
                this.scene.scene.stop();
                this.stateManager.resetGameState();
                break;
            case "Spiel beenden":
                this.scene.events.emit(SoundEvents.BG_STOP);
                this.scene.scene.start("MainMenuScene");
                this.scene.scene.stop();
                break;
            case "Zurück":
                if(this.scene.scene.key === "SettingsMenuMain") {
                    this.scene.scene.start("MainMenuScene");
                    this.scene.scene.stop();
                } else if(this.scene.scene.key === "SettingsMenuLW") {
                    this.scene.scene.start("PauseMenuLW");
                    this.scene.scene.stop();
                } else if(this.scene.scene.key === "SettingsMenuDW"){
                    this.scene.scene.start("PauseMenuDW");
                    this.scene.scene.stop();
                }
                break;
        }
    }

    private sceneTransition(nextScene: string): void {
        this.sceneTransitionSystem = new SceneTransitionSystem(this.scene, nextScene, undefined);
        this.sceneTransitionSystem.create();
    }
}

