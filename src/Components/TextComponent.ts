import { Component } from "./Component.ts";

export class TextComponent implements Component {
    public content: string;
    public fontSize: number;
    public fontFamily: string; // Achtung die Schriftart Cardinal & ? muss ich noch separat downloaden und in CSS einbinden
    public color: string;
    public originX: number;
    public originY: number;

    constructor(content: string, fontSize: number, fontFamily: string, color: string, originX: number, originY: number){
        this.content = content;
        this.fontSize = fontSize;
        this.fontFamily = fontFamily;
        this.color = color;
        this.originX = originX;
        this.originY = originY;
    }
}