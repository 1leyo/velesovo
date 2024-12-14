import Tilemap = Phaser.Tilemaps.Tilemap;
import { Component } from "./Component.ts";

/**
 * A component that wraps a Phaser Tilemap for use in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class TilemapComponent implements Component {
    public tilemap: Tilemap;

    /**
     * Creates a new instance of the `TilemapComponent`.
     *
     * @param {Tilemap} tilemap - The Phaser Tilemap to associate with this component.
     */
    constructor(tilemap: Tilemap) {
        this.tilemap = tilemap;
    }
}