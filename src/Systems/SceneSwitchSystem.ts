import { CombatEvents } from "../Constants/CombatEvents.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";

export class SceneSwitchSystem {
    private lightWorldScene: Phaser.Scene;

    constructor(lightWorldScene: Phaser.Scene) {
        this.lightWorldScene = lightWorldScene;
    }

    public create(): void {
        this.lightWorldScene.events.on(CombatEvents.COMBAT_START, (data: CombatStartEventData) => {
            console.log("CombatStartEventData", data);

            this.lightWorldScene.scene.pause();

            this.lightWorldScene.scene.start("DarkWorldScene", data);
        });
    }
}