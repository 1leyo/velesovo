import { EntityManager } from "../Entity/EntityManager.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import {ComponentID} from "../Constants/ComponentID.ts";

/**
 * A system that manages the background music played in the scene.
 */
export class BgSoundSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    /**
     * Creates an instance of the `BgSoundSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The scene in which the music gets played.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Plays the background music as soon as the scene starts.
     * The background music is determined by the first entity with a 'BgSound' component.
     */
    public create(): void {
        const bgSoundEntity = this.entityManager.getEntitiesWithComponents([ComponentID.BG_SOUND])[0];
        const bgSoundComponent = bgSoundEntity.components.get(ComponentID.BG_SOUND) as BgSoundComponent | undefined;

        if (!bgSoundComponent) {
            throw new Error("BgSoundComponent not found.");
        }

        this.playSound(bgSoundComponent);
    }

    /**
     * Stops the background music.
     * Primarily used when changing scenes.
     */
    public update(): void {
        this.stopSound();
    }

    /**
     * Plays the background music.
     *
     * @param {BgSoundComponent} bgSoundComponent - The component that contains the audio.
     */
    private playSound(bgSoundComponent: BgSoundComponent): void {
        this.scene.sound.play(bgSoundComponent.audioKey, {
            loop: true,
            volume: 1,
        });
    }

    /**
     * Stops the background music.
     */
    private stopSound(): void {
        this.scene.sound.pauseAll();
    }
}