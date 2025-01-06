import { EventComponent } from "../Components/EventComponent.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

/**
 * A Manager that manages at what event which sound is played.
 */
export class FxSoundManager {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private eventComponent: EventComponent;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.eventComponent = this.initializeEventComponent();

        this.eventComponent.on(SoundEvents.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 1
            });
        });

        const stepsSound: Phaser.Sound.BaseSound = this.scene.sound.add("snd_Steps", {
            volume: 1,
            loop: true,
            rate: 1.5
        });

        this.eventComponent.on(SoundEvents.STEPS, () => {
            stepsSound.play();
        });

        this.eventComponent.on(SoundEvents.STEPS_STOP, () => {
            stepsSound.stop();
        });
    }

    private initializeEventComponent(): EventComponent {
        const entity = this.entityManager.getEntitiesWithComponent(ComponentID.EVENT)[0];

        const eventComponent = entity.components.get(ComponentID.EVENT) as EventComponent | undefined;
        if(!eventComponent) { throw new Error("No event component found."); }

        return eventComponent;
    }
}
