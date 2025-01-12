import { Game, Types } from "phaser";
import { PreloadScene } from "./Scenes/PreloadScene.ts";
import { LightWorldScene } from "./Scenes/LightWorldScene.ts";
import { StartScreenScene } from "./Scenes/StartScreenScene.ts";
import { MainMenuTestScene } from "./Scenes/MainMenuTestScene.ts";
import { MainMenuScene } from "./Scenes/MainMenuScene.ts";
import { PauseMenuLW } from "./Scenes/PauseMenuLW.ts";
import { PauseMenuDW } from "./Scenes/PauseMenuDW.ts";
import {LevelMenuScene} from "./Scenes/LevelMenuScene.ts";
import { InventoryScene } from "./Scenes/InventoryScene.ts";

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
        StartScreenScene,
        MainMenuTestScene,
        LevelMenuScene,
        LightWorldScene,
        MainMenuScene,
        PauseMenuLW,
        PauseMenuDW,
        InventoryScene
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
