import { CombatEvents } from "../Constants/CombatEvents.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";

/**
 * The `SceneSwitchSystem` handles transitioning between scenes in response to specific game events,
 * such as the start of combat.
 */
export class SceneSwitchSystem {
    private readonly lightWorldScene: Phaser.Scene;

    /**
     * Creates an instance of `SceneSwitchSystem`.
     * @param {Phaser.Scene} lightWorldScene - The active scene (LightWorldScene) that this system operates within.
     */
    constructor(lightWorldScene: Phaser.Scene) {
        this.lightWorldScene = lightWorldScene;
    }

    /**
     * Initializes the system by setting up an event listener for the `COMBAT_START` event.
     * When the event occurs, the system switches to the "DarkWorldScene".
     */
    public create(): void {
        this.lightWorldScene.events.on(CombatEvents.COMBAT_START, (data: CombatStartEventData) => {
            this.stopSound();
            this.lightWorldScene.scene.stop();
            this.lightWorldScene.scene.start("DarkWorldScene", data);
        });
    }

    /**
     * Stops all currently playing sounds in the LightWorldScene.
     * @private
     */
    private stopSound(): void {
        this.lightWorldScene.events.emit(SoundEvents.BG_STOP);
        this.lightWorldScene.events.emit(SoundEvents.STEPS_STOP);
    }
}