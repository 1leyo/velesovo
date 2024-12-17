import { Game, Types } from "phaser";
import { PreloadScene } from "./scenes/PreloadScene.ts";
import { LightWorldScene } from "./scenes/LightWorldScene.ts";

const config: Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    parent: "game-container",
    backgroundColor: "#000000",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
        PreloadScene,
        LightWorldScene
    ],
    physics: {
        default: "matter",
        matter: {
            gravity: { x: 0, y: 0 },
            debug: false
        }
    }
};

export default new Game(config);
