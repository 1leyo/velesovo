import { SoundEvents } from "../Constants/SoundEvents.ts";

/**
 * A Manager that manages at what event which sound is played.
 */
export class FxSoundSystem {
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public create(): void {
        this.scene.events.on(SoundEvents.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 1
            });
        });

        const stepsSound: Phaser.Sound.BaseSound = this.scene.sound.add("snd_Steps", {
            volume: 1,
            loop: true,
            rate: 1.5
        });

        this.scene.events.on(SoundEvents.STEPS, () => {
            stepsSound.play();
        });

        this.scene.events.on(SoundEvents.STEPS_STOP, () => {
            stepsSound.stop();
        });

        this.scene.events.on(SoundEvents.COLLECT_COLLECTIBLE, () => {
            this.scene.sound.play("snd_Collectible", {
                volume: 1
            });
        });

        this.scene.events.on(SoundEvents.OPEN_DIALOGUE, () => {
            this.scene.sound.play("snd_Dialogue", {
                volume: 1
            });
        })
    }
}
