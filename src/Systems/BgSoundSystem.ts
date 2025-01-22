import { EntityManager } from "../Entity/EntityManager.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";

/**
 * A system that manages the background music played in the scene.
 */
export class BgSoundSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private audioKey: string;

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

    public create(): void {
        this.initializeBgSound();

        this.scene.events.on(SoundEvents.BG_PLAY, () => {
            this.playSound();
        });

        this.scene.events.on(SoundEvents.BG_STOP, () => {
            this.stopSound();
        });
    }

    /**
     * Initializes the background music for the scene.
     * The background music is determined by the first entity with a 'BgSound' component.
     */
    private initializeBgSound(): void {
        const bgSoundEntity = this.entityManager.getEntitiesWithComponents([ComponentID.BG_SOUND])[0];
        const bgSoundComponent = bgSoundEntity.components.get(ComponentID.BG_SOUND) as BgSoundComponent | undefined;

        if(!bgSoundComponent) {
            throw new Error("BgSoundComponent not found.");
        }

        this.audioKey = bgSoundComponent.audioKey;
    }

    /**
     * Plays the background music when the event is fired.
     */
    private playSound(): void {
        if(!this.scene.sound.get(this.audioKey)) {
            const sound = this.scene.sound.add(this.audioKey, {
                loop: true,
                volume: 1,
            });
            sound.play();
        }
    }

    /**
     * Stops the background music when the event is fired.
     */
    private stopSound(): void {
        let sound;
        if(!this.scene.sound.get(this.audioKey)) {
             sound = this.scene.sound.add(this.audioKey, {
                loop: true,
                volume: 1,
            });
        } else { sound = this.scene.sound.get(this.audioKey); }
        sound.stop();
        sound.destroy();
        this.cleanUpOldBgSoundEntities();
    }

    private cleanUpOldBgSoundEntities(): void {
        const bgSoundEntities = this.entityManager.getEntitiesWithComponents([ComponentID.BG_SOUND]);
        bgSoundEntities.forEach((entity) => {
            this.entityManager.removeEntityByID(entity.id);
        });
    }
}