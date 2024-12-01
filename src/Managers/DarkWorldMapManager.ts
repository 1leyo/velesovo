import {StaticManager} from "../Interface/StaticManager.ts";
import {Scene} from "phaser";
import {Constants} from "../Constants/Constants.ts";

export class DarkWorldMapManager implements StaticManager {
    private scene: Scene

    constructor(scene: Scene) {
        this.scene = scene
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSET_PATH);
        this.scene.load.image("background", "assets2D/background.png");
    }

    onCreate(): void {
        this.scene.add.image(0, 0, "background").setOrigin(0,0);
    }
}