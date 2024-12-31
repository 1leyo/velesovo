import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts"; // evtl. wieder entfernen, wird nur für Hilfsfunktion checkRequiredComponents benötigt
import { BgImageComponent } from "../Components/BgImageComponent.ts";
import { MenuItemComponent } from "../Components/MenuItemComponent.ts";
import { IconComponent } from "../Components/IconComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Scene } from "phaser";

// evtl. in separate Datei auslagern, ähnlich zu Constants
const MenuItemColors = {
    MainMenuScene: { default: "#FFFFFF", whenSelected: "#E36063" } // hier können die Farben für die zukünftigen selectMenus weiterer MenüSzenen hinzugefügt werden
};

// Das MenuSystem soll fürs Rendern des gesamten Menüs zuständig sein und die Interaktivität hinzufügen
export class MenuSystem {
    private entityManager: EntityManager;
    private scene: Scene;
    private selectedMenuIndex: number = 0; // darf es Attribute geben? -> Problem: Attribut lässt sich in keine Komponente auslagern, auch die Deklaration in einer eigenen Methode nicht möglich, da Wert von mehreren Methoden benötigt wird
    private options: { text: Phaser.GameObjects.Text; component: MenuItemComponent }[] = []; // Phaser.GameObjects.Text wird nur benötigt, um Darstellung des Texts ändern zu können
    private colors: { default: string; whenSelected: string };

    constructor(entityManager: EntityManager, scene: Scene, sceneName: keyof typeof MenuItemColors) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.colors = MenuItemColors[sceneName];
    }

    public create(): void {
        this.setBackground();
        this.configureTextLayout();
        this.positionIcons();
        this.renderSelectMenu();
    }

    // hier alle Hilfsfunktionen, die fürs Rendern des gesamten Menüs zuständig sein sollen
    private setBackground(): void {
        const backgroundEntity = this.entityManager.getEntitiesWithComponent(ComponentID.BGIMAGE)[0]; // braucht man die 0 überhaupt? Im MainMenu wird sowieso immer nur ein Image als Background instanziert
        const backgroundComponent = backgroundEntity.components.get(ComponentID.BGIMAGE) as BgImageComponent;
        this.scene.add.image(this.scene.scale.width / 2, this.scene.scale.height / 2, backgroundComponent.imageKey); // das kann hart gecodet werden, weil es für jedes Hintergrundbild gleich ist, evtl. für "this.scene.scale..."" eine Konstante anlegen
    }

    // funktioniert, aber kürzen -> alles was mit Components prüfen zutun hat auslagern in eine generische Hilfsfunktion "checkRequiredComponents")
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
            if (textComponent.isSelectable == true) {
                this.options.push({ text, component: textComponent });
            }
        });
    }

    private positionIcons(): void {
        const iconEntities = this.entityManager.getEntitiesWithComponents([ComponentID.ICON, ComponentID.POSITION]);

        iconEntities.forEach(entity => { // evtl. ne generische  Hilfsfunktion die sagt, ob alle Komponenten die da sein müssen da sind: checkRequiredComponents
            const iconComponent = this.entityManager.getComponent<IconComponent>(entity.id, ComponentID.ICON);
            if (!iconComponent) {
                throw new Error("IconComponent not found.");
            }

            const positionComponent = this.entityManager.getComponent<PositionComponent>(entity.id, ComponentID.POSITION);
            if (!positionComponent) {
                throw new Error("PositionComponent not found.");
            }

            const icon = this.scene.add.image(positionComponent.x, positionComponent.y, iconComponent.iconKey);
            icon.setDisplaySize(iconComponent.width, iconComponent.height);
            icon.setOrigin(0, 0);
        });
    }

    // zum Code sauber machen, muss noch geändert werden
    /* private checkRequiredComponents(requiredComponents: ComponentID, entities: Entity[]): void {
        const numOfRequiredComponents = requiredComponents.length;
        let requiredComponent = 
        
        entities.forEach(entity => {
            requiredComponent = this.entityManager.getComponent<
            if (!requiredComponent) {
                throw new Error("$ $ not found.");
            }
        })
    } */

    // Bug: Input-Event (keyboard.on) funktioniert nur, wenn es in der Methode als "keyboard?" bezeichnet wird -> entweder die Verbindung zwischen MenuSystem und der jeweiligen Szene ist fehlerhaft oder die übergebene Szene (Konstruktor) ist falsch initialisiert/es gibt Konflikte bzgl. der Phaser-internen Struktur für den Ablauf von Szenen
    private renderSelectMenu(): void {
        const initialOption = this.options[0];
        initialOption.text.setColor(this.colors.whenSelected);
        this.scene.input.keyboard?.on('keydown-UP', () => this.changeMenuSelection(-1));
        this.scene.input.keyboard?.on('keydown-DOWN', () => this.changeMenuSelection(1));

        // noch zu implementieren: Methode für Verschieben des Selector-Icons:
        // noch zu implementieren: Methode für Ausführen der jeweiligen Optionen bei Auswahl --> this.scene.input.keyboard?.on('keydown-ENTER', () => this.selectOption());
    }

    // ändert den aktuellen Index des selectMenu, Wrap dient dazu, dass nach Ende der Liste wieder das 1. ausgewählt wird (Nutzer kann unendlich zwischen den MenüOptionen switchen)
    private changeMenuSelection(changeDirection: number) {
        const previousOption = this.options[this.selectedMenuIndex];
        previousOption.text.setColor(this.colors.default);

        this.selectedMenuIndex = Phaser.Math.Wrap(this.selectedMenuIndex + changeDirection, 0, this.options.length);

        const currentOption = this.options[this.selectedMenuIndex];
        currentOption.text.setColor(this.colors.whenSelected);
    }
}

