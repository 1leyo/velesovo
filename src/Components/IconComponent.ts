import { Component } from "./Component.ts";

export class IconComponent implements Component {
    public iconKey: string;
    public width: number;
    public height: number;
    public isASelector: boolean;

    constructor(iconKey: string, width: number, height: number, isASelector: boolean) {
        this.iconKey = iconKey;
        this.width = width;
        this.height = height;
        this.isASelector = isASelector;
    }
}