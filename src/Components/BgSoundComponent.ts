import { Component } from "./Component.ts";

/**
 * A component that stores background music as audio for a scene.
 * Implements the `Component` interface.
 */
export class BgSoundComponent implements Component {
    /**
     * The key of the audio loaded from the assets folder.
     * @type {string}
     */
    public audioKey: string;

    /**
     * The volume of the background music, ranging from 0 (mute) to 1 (full volume).
     * @type {number}
     */
    public volume: number;

    /**
     * Whether the background music should loop.
     * @type {boolean}
     */
    public loop: boolean;

    /**
     * Creates a new instance of the `SoundComponent`.
     *
     * @param {string} audioKey - The key of the audio loaded from the assets folder.
     */
    constructor(audioKey: string) {
        this.audioKey = audioKey;
        this.volume = 1;
        this.loop = true;
    }
}