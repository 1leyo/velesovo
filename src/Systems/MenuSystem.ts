import { EntityManager } from "../Entity/EntityManager.ts";
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Scene } from "phaser";

// evtl. in separate Datei auslagern, ähnlich zu Constants
const MenuItemColors = {
    MainMenuScene: { default: "#FFFFFF", whenSelected: "#FFFFFF" } // hier können die Farben für die zukünftigen selectMenus weiterer MenüSzenen hinzugefügt werden
};

/**
 * A system that manages displaying all the menus available in the game (e. g. main menu, pause menu, ...)
 */
export class MenuSystem {
    private entityManager: EntityManager;
    private scene: Scene;
    private selectedMenuIndex: number = 0; // darf es Attribute geben? -> Problem: Attribut lässt sich in keine Komponente auslagern, auch die Deklaration in einer eigenen Methode nicht möglich, da Wert von mehreren Methoden benötigt wird (ansonsten Redundanz)
    private options: { text: Phaser.GameObjects.Text; component: MenuItemComponent }[] = []; // Phaser.GameObjects.Text wird nur benötigt, um Darstellung des Texts ändern zu können
    private selectors: { icon: Phaser.GameObjects.Image; component: IconComponent }[] = [];
    private colors: { default: string; whenSelected: string };

    /**
     * Creates an instance of the "Menu System".
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Scene} scene - The corresponding scene in which the menu is to be displayed.
     * @param { } colors - The color scheme to be used for selection menus depending on the scene.
     */
    constructor(entityManager: EntityManager, scene: Scene, sceneName: keyof typeof MenuItemColors) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.colors = MenuItemColors[sceneName];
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
        const backgroundEntity = this.entityManager.getEntitiesWithComponent(ComponentID.BGIMAGE)[0]; // braucht man die 0 überhaupt? Im MainMenu wird sowieso immer nur ein Image als Background instanziert
        const backgroundComponent = backgroundEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent;
        this.scene.add.image(this.scene.scale.width / 2, this.scene.scale.height / 2, backgroundComponent.imageKey); // das kann hart gecodet werden, weil es für jedes Hintergrundbild gleich ist, evtl. für "this.scene.scale..." eine Konstante anlegen
    }

    /**
     * Positions all text elements in the menu and differentiates static menu elements (e.g. title of the game) from 
     * functional menu elements, which are moved to an attribute for easier access when the specific functionality is added later on.
     */
    private configureTextLayout(): void {
        const textEntities = this.entityManager.getEntitiesWithComponent(ComponentID.MENUITEM);

        textEntities.forEach(entity => {
            const textComponent = this.entityManager.getComponent<MenuItemComponent>(entity.id, ComponentID.MENUITEM);

            if (!textComponent) {
                throw new Error("MenuItemComponent not found.");
            }

            const text = this.scene.add.text(
                textComponent.originX,
                textComponent.originY,
                textComponent.content, {
                fontSize: textComponent.fontSize,
                fontFamily: textComponent.fontFamily,
                color: textComponent.color
            }
            ).setOrigin(0, 0);

            if (textComponent.isSelectable === true) {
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
            if (!iconComponent) {
                throw new Error("IconComponent not found.");
            }

            const positionComponent = this.entityManager.getComponent<PositionComponent>(entity.id, ComponentID.POSITION);
            if (!positionComponent) {
                throw new Error("PositionComponent not found.");
            }

            const icon = this.scene.add.image(positionComponent.x, positionComponent.y, iconComponent.iconKey); // hier weiß ich noch nicht ob const oder nur let, alt: const (wg. Ändern der Position Ornament bei ändern Menüoption)
            icon.setDisplaySize(iconComponent.width, iconComponent.height);
            icon.setOrigin(0, 0);

            if (iconComponent.isASelector === true) {
                this.selectors.push({ icon, component: iconComponent })
            }
        });
    }

    // Bug: Input-Event (keyboard.on) funktioniert nur, wenn es in der Methode als "keyboard?" bezeichnet wird -> entweder die Verbindung zwischen MenuSystem und der jeweiligen Szene ist fehlerhaft oder die übergebene Szene (Konstruktor) ist falsch initialisiert/es gibt Konflikte bzgl. der Phaser-internen Struktur für den Ablauf von Szenen
    /**
     * Renders a select menu by by converting the previously positioned text elements into “buttons”.
     * Allows the user to switch between options within a selection menu using the keyboard.
     */
    private renderSelectMenu(): void {
        const initialOption = this.options[0];
        initialOption.text.setColor(this.colors.whenSelected);

        this.scene.input.keyboard?.on('keydown-UP', () => this.changeMenuSelection(-1));
        this.scene.input.keyboard?.on('keydown-DOWN', () => this.changeMenuSelection(1));
        this.scene.input.keyboard?.on('keydown-ENTER', () => this.selectOption());
    }

    /**
     * Selects the correct selection menu option according to the user input and highlights the current selection in color.
     */
    // ändert den aktuellen Index des selectMenu, Wrap dient dazu, dass nach Ende der Liste wieder das 1. ausgewählt wird (Nutzer kann unendlich zwischen den MenüOptionen switchen)
    private changeMenuSelection(changeDirection: number): void {
        const previousOption = this.options[this.selectedMenuIndex];
        previousOption.text.setColor(this.colors.default);

        this.selectedMenuIndex = Phaser.Math.Wrap(this.selectedMenuIndex + changeDirection, 0, this.options.length);

        const currentOption = this.options[this.selectedMenuIndex];
        currentOption.text.setColor(this.colors.whenSelected);

        this.updateSelectorPositions(currentOption.component, currentOption.text);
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
        const selectedOption = this.options[this.selectedMenuIndex].component.content;
        switch (selectedOption) {
            case "Level":
                // Levelübersicht noch zu implementieren
                break;
            case "Spiel fortsetzen":
                this.scene.scene.start("LightWorldScene");
                break;
            case "Einstellungen":
                // Einstellungsmenü noch zu implementieren
                break;
        }
    }
}

