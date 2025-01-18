import { CombatEvents } from "../Constants/CombatEvents.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";

export class SceneSwitchSystem {
    private readonly lightWorldScene: Phaser.Scene;

    constructor(lightWorldScene: Phaser.Scene) {
        this.lightWorldScene = lightWorldScene;
    }

    public create(): void {
        this.lightWorldScene.events.on(CombatEvents.COMBAT_START, (data: CombatStartEventData) => {
            this.stopSound();
            this.lightWorldScene.scene.stop();
            this.lightWorldScene.scene.start("DarkWorldScene", data);
        });
    }

    private stopSound(): void {
        this.lightWorldScene.sound.stopAll();
    }
}