import { Component } from "./Component.ts";

export class MagicComponent implements Component {
    public hasMagic: boolean;
    public maxMagic: number;
    public currentMagic: number;

    /**
     * Creates a new instance of the MagicComponent.
     *
     * @param {boolean} hasMagic - Determines if the entity has magic capabilities.
     * @param {number} [maxMagic=0] - The maximum magic capacity. Defaults to 0 if not specified.
     * @param {number} [currentMagic] - The current magic level. Defaults to `maxMagic` if not provided.
     */
    constructor(hasMagic: boolean, maxMagic: number = 0, currentMagic?: number) {
        this.hasMagic = hasMagic;
        this.maxMagic = maxMagic;
        this.currentMagic = currentMagic ?? maxMagic;
    }
}