import { Component } from "./Component.ts";

export class ImageComponent implements Component {
    public assetKey: string;
    public width: number;
    public height: number;

    constructor(assetKey: string, width: number, height: number){
        this.assetKey = assetKey;
        this.width = width;
        this.height = height;
    }
}
