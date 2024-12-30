import { EventComponent } from "../Components/EventComponent.ts";
import { Events } from "../Constants/Events.ts";

/**
 * A Manager that manages at what event which sound is played.
 */
export class SoundManager {
    private scene: Phaser.Scene;
    private eventComponent: EventComponent;

    constructor(scene: Phaser.Scene, eventComponent: EventComponent) {
        this.scene = scene;
        this.eventComponent = eventComponent;

        // listen for change selection events
        this.eventComponent.on(Events.CHANGE_SELECTION, () => {
            this.scene.sound.play("snd_Selection", {
                volume: 1
            });
        });
    }
}
