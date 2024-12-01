import { Prototype as PrototypeScene } from "./scenes/Prototype";
import { Prototype_DarkWorld as PrototypeDarkWorldScene} from "./scenes/Prototype_DarkWorld.ts";

import { Game, Types } from "phaser";

//  Find out more information about the Game Config at:
//  https://newdocs.phaser.io/docs/3.70.0/Phaser.Types.Core.GameConfig
const config: Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    parent: "game-container",
    backgroundColor: '#028af8',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
        PrototypeDarkWorldScene,
        PrototypeScene
    ],
    physics: {
        default: "matter",
        matter: {
            gravity: { x: 0, y: 0 },
            debug: true // → Set to true for visible hitboxes
        }
    }
};

export default new Game(config);
