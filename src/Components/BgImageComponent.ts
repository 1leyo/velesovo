import { Component } from "./Component.ts";

export class BgImageComponent implements Component {
    public imageKey: string;

    constructor(imageKey: string) {
        this.imageKey = imageKey;
    }
}
