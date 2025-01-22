import { SoundEvents } from "../Constants/SoundEvents.ts";

/**
 * The `FxSoundSystem` is responsible for managing sound effects in response to specific game events.
 * It listens for various sound-related events and plays, loops, or stops sounds as needed.
 */
export class FxSoundSystem {
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    /**
     * Initializes the sound system by setting up event listeners for different sound-related events.
     * This method ensures appropriate sounds are played, looped, or stopped based on the triggered events.
     */
    public create(): void {
        this.scene.events.off(SoundEvents.CHANGE_SELECTION);
        this.scene.events.on(SoundEvents.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 1
            });
        });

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
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.QUEST_DONE);
        this.scene.events.on(SoundEvents.QUEST_DONE, () => {
            this.scene.sound.play("snd_QuestDone", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.TRANSITION);
        this.scene.events.on(SoundEvents.TRANSITION, () => {
            this.scene.sound.play("snd_Transition", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.SELECTION_DISABLED);
        this.scene.events.on(SoundEvents.SELECTION_DISABLED, () => {
            this.scene.sound.play("snd_SelectionDisabled", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.POTION);
        this.scene.events.on(SoundEvents.POTION, () => {
            this.scene.sound.play("snd_Potion", {
                volume: 1
            });
        });

        this.scene.events.off(SoundEvents.COMBAT);
        this.scene.events.on(SoundEvents.COMBAT, (animationKey: string) => {
            switch (animationKey) {
                case "mila_attack":
                    setTimeout(() => {
                        this.scene.sound.play("snd_MilaAttack", {
                            volume: 1
                        });
                        this.scene.sound.play("snd_UmrunDamage", {
                            volume: 1
                        });
                    }, 500);
                    break;
                case "mila_protection":
                    this.scene.sound.play("snd_MilaProtection", {
                        volume: 1
                    });
                    break;
                case "umrun_attack":
                    this.scene.sound.play("snd_UmrunAttack", {
                        volume: 1
                    });
                    this.scene.sound.play("snd_UmrunDamage", {
                        volume: 0.5
                    });
                    break;
                case "leshy_attack":
                    this.scene.sound.play("snd_LeshyAttack", {
                        volume: 1
                    });
                    break;
                case "mila_root_attack":
                    this.scene.sound.play("snd_roots", {
                        volume: 1
                    });
                    break;
                case "mila_walkcycle_battle":
                    this.scene.events.emit(SoundEvents.STEPS);
                    setTimeout(() => {
                        this.scene.events.emit(SoundEvents.STEPS_STOP);
                    }, 2000);
                    break;
                default:
                    console.warn("No sound found for key:", animationKey);
            }
        });

    }
}
