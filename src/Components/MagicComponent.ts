import { Component } from "./Component.ts";

export class MagicComponent implements Component {
    public hasMagic: boolean;
    public maxMagic: number;
    public currentMagic: number;

    constructor(hasMagic: boolean, maxMagic: number = 0, currentMagic?: number) {
        this.hasMagic = hasMagic;
        this.maxMagic = maxMagic;
        this.currentMagic = currentMagic ?? maxMagic;
    }
}