import { Scene } from "phaser";
import {DarkWorldMapManager} from "../Managers/DarkWorldMapManager.ts";

export class Prototype_DarkWorld extends Scene {
    constructor() {
        super("Prototype_DarkWorld");
    }

    private mapManager: DarkWorldMapManager

    preload(): void {
        this.mapManager = new DarkWorldMapManager(this);
        this.mapManager.onPreload();
    }

    create(): void {
        this.mapManager.onCreate();

        const height: number = <number>this.sys.game.config.height;
        const width: number = <number>this.sys.game.config.width;

        const button = this.add.text(width / 2, height - 100, "Back", {
            font: "48px Arial",
            backgroundColor: "#000"
        }).setOrigin(0.5, 0.5);

        button.setInteractive();

        button.on("pointerdown", () => {
           this.scene.stop();
           this.scene.resume("Prototype_LightWorld");
        });
    }

    update(): void {

    }
}