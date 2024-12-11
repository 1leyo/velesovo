import { Constants } from "../Constants/Constants.ts";

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: "PreloadScene" });
    }

    preload(): void {
        this.make.text({
            text: "Preload"
        });

        this.load.setPath(Constants.ASSET_PATH);
        this.load.tilemapTiledJSON("map", "map/map.json");
        this.load.image("tiles", "map/spritesheetv6.png");
    }

    create(): void {
        this.scene.start("LightWorldScene");
    }
}