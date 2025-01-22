import { Component } from "./Component.ts";

/**
 * Represents a component that encapsulates a key for a video object.
 *
 * This component is used to associate a video key with an entity in the ECS framework.
 * It helps to store a video for a story item.
 */
export class VideoComponent implements Component {
    /**
     * The key of the video associated with the entity.
     * This key is used to load and reference the video from the assets.
     * @type {string}
     */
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