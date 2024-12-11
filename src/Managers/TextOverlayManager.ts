import { DynamicManager } from "../Interface/DynamicManager.ts";
import { Scene } from "phaser";

export class TextOverlayManager implements DynamicManager {
    private scene: Scene;
    private temporaryText?: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
    }

    onCreate(): void {
        this.scene.events.on("quest:accepted", this.showTempMessage, this);
        this.scene.events.on("quest:wool_collected", this.showTempMessage, this);
        this.scene.events.on("quest:success", this.showTempMessage, this);
    }

    onUpdate(): void {
        const camera = this.scene.cameras.main
        this.temporaryText?.setPosition(
            camera.midPoint.x,
            camera.midPoint.y + 250
        )
    }

    private showTempMessage(text: string): void {
        const camera = this.scene.cameras.main

        this.temporaryText = this.scene.add.text(
            camera.midPoint.x,
            camera.midPoint.y + 250,
            text,
            {
                fontSize: "22px",
                color: "#ffffff",
            }
        );

        this.temporaryText.setOrigin(0.5, 0.5);

        this.scene.time.delayedCall(1500, () => {
            if(this.temporaryText) {
                this.temporaryText.destroy();
                this.temporaryText = undefined;
            }
        });
    }
}