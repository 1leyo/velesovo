import { Constants } from "../Constants/Constants.ts";

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: "PreloadScene" });
    }

    public preload(): void {
        this.make.text({
            text: "Preload"
        });

        this.load.setPath(Constants.ASSET_PATH);
        this.load.tilemapTiledJSON("map", "map/map.json");
        this.load.image("tiles", "map/spritesheetv6.png");

        this.load.image("npc_witch", "npc/npc_witch.png");
        this.load.image("npc_fisher", "npc/npc_fisher.png");
        this.load.image("npc_villager", "npc/npc_villager.png");

        this.load.spritesheet("mila_back", "mila_walkcycle_back.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.spritesheet("mila_front", "mila_walkcycle_front.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.spritesheet("mila_side", "mila_walkcycle_side.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.on("complete", () => {
            this.makeAnimations();
        });
    }

    public create(): void {
        this.scene.start("LightWorldScene");
    }

    private makeAnimations(): void {
        this.anims.create({
            key: "back",
            frames: this.anims.generateFrameNumbers("mila_back", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: "front",
            frames: this.anims.generateFrameNumbers("mila_front", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: "side",
            frames: this.anims.generateFrameNumbers("mila_side", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });
    }
}