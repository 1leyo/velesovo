import { Component } from "./Component.ts";

export class VelocityComponent implements Component {
    velocityX: number;
    velocityY: number;

    constructor(velocityX: number, velocityY: number) {
        this.velocityX = velocityX;
        this.velocityY = velocityY;
    }
}