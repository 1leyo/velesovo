import {Component} from "./Component.ts";

/**
 * Represents a component that tracks the visibility status of an entity.
 */
export class StatusComponent implements Component {
    public isHidden: boolean;

    constructor() {
        this.isHidden = false;
    }
}