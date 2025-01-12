import { Component } from "./Component.ts";

export class ActionPromptComponent implements Component {
    public spriteKey: string;
    public positionX: number;
    public positionY: number;
    public isVisible: boolean;
    public isDisabled: boolean;

    constructor(spriteKey: string, positionX: number, positionY: number, offset: number) {
        this.spriteKey = spriteKey;
        this.positionX = positionX;
        this.positionY = positionY-offset;
        this.isVisible = false;
        this.isDisabled = false;
    }
}