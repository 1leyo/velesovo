import { Component } from "./Component.ts";

export class IconComponent implements Component {
    public iconKey: string;
    public width: number;
    public height: number;

    constructor(iconKey: string, width: number, height: number) {
        this.iconKey = iconKey;
        this.width = width;
        this.height = height;
    }
}