import { EntityManager } from "../Entity/EntityManager.ts";
import { ImageComponent } from "../Components/ImageComponent.ts";
import { TextComponent } from "../Components/TextComponent.ts"
import { ComponentID } from "../Constants/ComponentID.ts";
import { Scene } from "phaser";

// Das MenuSystem soll fürs Rendern des gesamten Menüs zuständig sein und die Interaktivität hinzufügen
export class MenuSystem {
    private entityManager: EntityManager;
    private scene: Scene;

    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        // benötigt man diese überhaupt? Siehe Notizen iPad
        this.renderTextComponents();
    }

    public update(): void {
        //this.renderTextComponents();
    }

    // hier alle Hilfsfunktionen, die fürs rendern zuständig sein sollen
    private renderTextComponents(): void {
        const textEntities = this.entityManager.getEntitiesWithComponent(ComponentID.TEXT);

        textEntities.forEach(entity => {
            const textComponent = this.entityManager.getComponent<TextComponent>(entity.id, ComponentID.TEXT);

            if (textComponent) {
                this.scene.add.text(
                    textComponent.originX,
                    textComponent.originY,
                    textComponent.content,
                    {
                        fontSize: textComponent.fontSize,
                        fontFamily: textComponent.fontFamily,
                        color: textComponent.color,
                    }
                ).setInteractive().on('pointerdown', () => {

                    this.scene.scene.start("LightWorldScene");
                    /*  this.scene.add.text(
                         400,
                         600,
                         "Pressed MenuItem",
                         {
                             fontSize: 90,
                             fontFamily: "Arial",
                             color: "#ff0000",
                         }) */
                }).on('pointerover', () => {

                    this.scene.add.text(
                        400,
                        600,
                        "Hover MenuItem",
                        {
                            fontSize: 90,
                            fontFamily: "Arial",
                            color: "#ff0000",
                        })
                });
            }
        });
    }
}

