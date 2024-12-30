import { Component } from "./Component.ts";

/**
 * A component that stores background music as audio for a scene.
 * Implements the `Component` interface.
 */
export class BgSoundComponent implements Component {
    public audioKey: string;
    public volume: number;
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