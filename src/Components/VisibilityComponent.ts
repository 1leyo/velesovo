import { Component } from "./Component.ts";

export class VisibilityComponent implements Component {
    isVisible: boolean;

    constructor(visible: boolean) {
        this.isVisible = visible;
    }
}