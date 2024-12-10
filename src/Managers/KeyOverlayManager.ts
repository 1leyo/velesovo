import {DynamicManager} from "../Interface/DynamicManager.ts";
import {Constants} from "../Constants/Constants.ts";

export class KeyOverlayManager implements DynamicManager{
    private scene: Phaser.Scene;
    private image: Phaser.GameObjects.Image;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSET_PATH);
        this.scene.load.image("icon_e", "e_icon.png");
    }

    onCreate(): void {
        this.image = this.scene.add.image(
            -2160,
            4364,
            "icon_e"
        );

        this.image.setScale(0.06);
        this.image.setDepth(500);
        this.image.setAlpha(0);
    }

    onUpdate(): void {
        const posX = this.scene.cameras.main.midPoint.x;
        const posY = this.scene.cameras.main.midPoint.y + 250;

        this.image.setPosition(posX, posY);

        this.scene.events.on("overlay:hide", () => {
            this.image.setAlpha(0);
        });

        this.scene.events.on("overlay:show", () => {
            this.image.setAlpha(1);
        });
    }
}