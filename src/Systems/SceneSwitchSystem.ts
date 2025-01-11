import { CombatEvents } from "../Constants/CombatEvents.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";
import { LightWorldScene } from "../Scenes/LightWorldScene.ts";
import { SceneState } from "../StateStorage/SceneState.ts";

export class SceneSwitchSystem {
    private lightWorldScene: Phaser.Scene;

    constructor(lightWorldScene: Phaser.Scene) {
        this.lightWorldScene = lightWorldScene;
    }

    public create(): void {
        this.lightWorldScene.events.on(CombatEvents.COMBAT_START, (data: CombatStartEventData) => {
            this.saveLightWorldSceneState();
            this.lightWorldScene.scene.stop();

            this.lightWorldScene.scene.start("DarkWorldScene", data);
        });
    }

    private saveLightWorldSceneState(): void {
        const scene = this.lightWorldScene as LightWorldScene;
        const playerState = scene.getPlayerState();

        const sceneState = new SceneState(playerState);

        localStorage.setItem("State_LightWorldScene", JSON.stringify(sceneState));
    }
}