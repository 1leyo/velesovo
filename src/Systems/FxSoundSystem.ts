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
        this.scene.events.off(SoundEvents.CHANGE_SELECTION);
        this.scene.events.on(SoundEvents.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 0.5
            });
        });

        this.scene.events.off(SoundEvents.STEPS);
        this.scene.events.on(SoundEvents.STEPS, () => {
            if(!this.scene.sound.get("snd_Steps")) {
                const stepsSound = this.scene.sound.add("snd_Steps", {
                    volume: 1,
                    loop: true,
                    rate: 1.5
                });
                stepsSound.play();
            }
        });

        this.scene.events.off(SoundEvents.STEPS_STOP);
        this.scene.events.on(SoundEvents.STEPS_STOP, () => {
            const sound = this.scene.sound.get("snd_Steps");
            sound.stop();
            sound.destroy();
        });

        this.scene.events.off(SoundEvents.COLLECT_COLLECTIBLE);
        this.scene.events.on(SoundEvents.COLLECT_COLLECTIBLE, () => {
            this.scene.sound.play("snd_Collectible", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.DIALOGUE);
        this.scene.events.on(SoundEvents.DIALOGUE, () => {
            this.scene.sound.play("snd_Dialogue", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.INVENTORY);
        this.scene.events.on(SoundEvents.INVENTORY, () => {
            this.scene.sound.play("snd_Inventory", {
                volume: 0.3
            });
        });
    }
}
