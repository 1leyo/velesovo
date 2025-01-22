import { CombatStartEventData } from "../Data/CombatStartEventData.ts";

/**
 * The `SceneTransitionSystem` handles transitioning between scenes in response to specific game events,
 * such as the start of combat.
 */
export class SceneTransitionSystem {
    private readonly scene: Phaser.Scene;
    private readonly nextSceneKey: string;

    private readonly data: CombatStartEventData | undefined;

    /**
     * Creates an instance of `SceneTransitionSystem`.
     * @param {Phaser.Scene} scene - The active scene that this system operates within.
     * @param {string} nextSceneKey - The key of the upcoming scene.
     * @param {CombatStartEventData | undefined} data - The data for the next scene (only for DarkWorldScene relevant).
     */
    constructor(scene: Phaser.Scene, nextSceneKey: string, data: CombatStartEventData | undefined) {
        this.scene = scene;
        this.nextSceneKey = nextSceneKey;
        this.data = data;
    }

    /**
     * Initializes the system by setting up an event listener for the `COMBAT_START` event.
     * When the event occurs, the system switches to the "DarkWorldScene".
     */
    public create(): void {
        this.fadeToBlack(1000);
        this.playTransitionSound();
        this.startNextScene(this.nextSceneKey, 2000, this.data);
    }

    /**
     * Controls the transition by fading out the screen.
     *
     * @param {number} duration - How many milliseconds it takes for the screen to turn black.
     */
    private fadeToBlack(duration: number): void {
        const fadeOverlay = this.scene.add.rectangle(0, 0, this.scene.scale.width, this.scene.scale.height, 0x000000);
        fadeOverlay.setOrigin(0, 0);
        fadeOverlay.setAlpha(0);
        fadeOverlay.setDepth(100);
        fadeOverlay.setScrollFactor(0, 0);

        this.scene.tweens.add({
            targets: fadeOverlay,
            alpha: 1,
            duration: duration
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
     * @param {string} nextSceneKey - The key of the upcoming scene.
     * @param {number} duration - The delay in milliseconds before starting the next scene.
     * @param {CombatStartEventData | undefined} data - The data for the next scene (only for DarkWorldScene relevant).
     */
    private startNextScene (nextSceneKey: string, duration: number, data: CombatStartEventData | undefined): void {
        setTimeout(() => {
            this.scene.scene.stop();
            this.scene.scene.start(nextSceneKey, data);
        }, duration);
    }
}