import { Component } from "./Component.ts";

export class MenuItemComponent implements Component {
    public content: string;
    public fontSize: number;
    public fontFamily: string;
    public color: string;
    public originX: number;
    public originY: number;
    public isSelectable: boolean;

    constructor(
        content: string,
        fontSize: number,
        fontFamily: string,
        color: string,
        originX: number,
        originY: number,
        isSelectable: boolean
    ) {
        this.content = content;
        this.fontSize = fontSize;
        this.fontFamily = fontFamily;
        this.color = color;
        this.originX = originX;
        this.originY = originY;
        this.isSelectable = isSelectable;
    }
}