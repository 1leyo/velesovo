import { Game, Types } from "phaser";
import { PreloadScene } from "./Scenes/PreloadScene.ts";
import { LightWorldScene } from "./Scenes/LightWorldScene.ts";
import { StartScreenScene } from "./Scenes/StartScreenScene.ts";
import { MainMenuScene } from "./Scenes/MainMenuScene.ts";
import { PauseMenuLW } from "./Scenes/PauseMenuLW.ts";
import { PauseMenuDW } from "./Scenes/PauseMenuDW.ts";
import { DarkWorldScene } from "./Scenes/DarkWorldScene.ts";
import { LevelMenuScene } from "./Scenes/LevelMenuScene.ts";
import { SettingsMenuLW } from "./Scenes/SettingsMenuLW.ts";
import { SettingsMenuDW } from "./Scenes/SettingsMenuDW.ts";
import { SettingsMenuMain } from "./Scenes/SettingsMenuMain.ts";
import { EndScene } from "./Scenes/EndScene.ts";

const config: Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    parent: "game-container",
    backgroundColor: "#236263",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
        PreloadScene,
        StartScreenScene,
        LevelMenuScene,
        LightWorldScene,
        MainMenuScene,
        PauseMenuLW,
        PauseMenuDW,
        DarkWorldScene,
        SettingsMenuLW,
        SettingsMenuDW,
        SettingsMenuMain,
        EndScene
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
