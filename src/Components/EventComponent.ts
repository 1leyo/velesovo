import { Component } from "./Component.ts";

/**
 * A component that emits an event.
 * Extends Phaser.Events.EventEmitter
 * Implements the `Component` interface.
 */
export class EventComponent extends Phaser.Events.EventEmitter implements Component {
    constructor() {
        super();
    }
}