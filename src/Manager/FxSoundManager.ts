import { EventComponent } from "../Components/EventComponent.ts";
import { Events } from "../Constants/Events.ts";

/**
 * A Manager that manages at what event which sound is played.
 */
export class FxSoundManager {
    private scene: Phaser.Scene;
    private eventComponent: EventComponent;

    constructor(scene: Phaser.Scene, eventComponent: EventComponent) {
        this.scene = scene;
        this.eventComponent = eventComponent;

        this.eventComponent.on(Events.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 1
            });
        });

        const stepsSound: Phaser.Sound.BaseSound = this.scene.sound.add("snd_Steps", {
            volume: 1,
            loop: true,
            rate: 1.5
        });

        this.eventComponent.on(Events.STEPS, () => {
            stepsSound.play();
        });

        this.eventComponent.on(Events.STEPS_STOP, () => {
            stepsSound.stop();
        });
    }
}
