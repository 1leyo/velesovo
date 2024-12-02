import { Prototype_LightWorld as PrototypeLightWorldScene } from "./scenes/Prototype_LightWorld.ts";
import { Prototype_DarkWorld as PrototypeDarkWorldScene} from "./scenes/Prototype_DarkWorld.ts";

import { Game, Types } from "phaser";

const config: Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    parent: "game-container",
    backgroundColor: "#028af8",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
        PrototypeLightWorldScene,
        PrototypeDarkWorldScene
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
