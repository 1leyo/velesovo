import { Component } from "./Component.ts";
import Video = Phaser.GameObjects.Video;

/**
 * Represents a component that encapsulates a Phaser video object.
 *
 * This component is used to associate a Phaser.Device.Video instance with an entity in the ECS framework.
 * It allows storing a video for a story item.
 */
export class VideoComponent implements Component {

    public videoKey: string;

    /**
     * Creates a new instance of the `VideoComponent`.
     *
     * @param {string} videoKey - The key of the video to associate with this component.
     */
    constructor(videoKey: string) {
        this.videoKey = videoKey;
    }
}