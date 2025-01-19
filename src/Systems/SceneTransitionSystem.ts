/**
 * A system that manages the transition between one scene and the other.
 */
export class SceneTransitionSystem {
    private scene: Phaser.Scene;
    private nextScene: string;

    /**
     * Creates an instance of the `BgSoundSystem`.
     *
     * @param {Phaser.Scene} scene - The current scene that will fade out.
     * @param {Phaser.Scene} nextScene - The upcoming scene to be played next.
     */
    constructor(scene: Phaser.Scene, nextScene: string) {
        this.scene = scene;
        this.nextScene = nextScene;
    }

    /**
     * Controls the transition by fading out the screen,
     * playing the transition sound and starting the next scene.
     */
    public create(): void {
        this.fadeToBlack(1000);
        this.playTransitionSound();

        this.startNextScene(this.nextScene, 2000);
    }

    /**
     * Controls the transition by fading out the screen.
     *
     * @param {number} duration - How many milliseconds it takes for the screen to turn black.
     */
    private fadeToBlack(duration: number): void {
        this.scene.tweens.add({
            targets: this.scene.cameras.main,
            alpha: 0,
            duration: duration,
            ease: "Linear"
        });
    }

    /**
     * Plays the transition sound.
     */
    private playTransitionSound(): void {
        const transitionSound = this.scene.sound.add("snd_Transition");
        transitionSound.play();
    }

    /**
     * Starts the next scene after a timer of 2 second.
     *
     * @param {Phaser.Scene} nextScene - The upcoming scene.
     * @param {number} duration - The delay in milliseconds before starting the next scene.
     */
    private startNextScene (nextScene: string, duration: number): void {
        setTimeout(() => {
            this.scene.scene.stop();
            this.scene.scene.start(nextScene);
        }, duration);
    }
}
