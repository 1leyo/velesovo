import { DynamicManager } from "../Interface/DynamicManager.ts";

export class QuestOverlayManager implements DynamicManager {
    private scene: Phaser.Scene;

    private text: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {

    }

    onCreate(): void {
        this.text = this.scene.add.text(
            0,
            0,
            "Besuche den Fischer um eine Aufgabe zu erhalten."
        ).setDepth(500);

        this.scene.events.on("quest:accepted", () => {
            this.text.text = "Sammle Wolle bei den Schafen ein."
        });

        this.scene.events.on("quest:wool_collected", () => {
            this.text.text = "Bring die Wolle zum Fischer."
        });

        this.scene.events.on("quest:success", () => {
            this.text.text = "Alle Aufgaben erledigt."
        });
    }

    onUpdate(): void {
        const camera = this.scene.cameras.main;
        this.text.setPosition(
            camera.midPoint.x - 450,
            camera.midPoint.y - 350
        );
    }
}