import Tileset = Phaser.Tilemaps.Tileset;
import { Component } from "./Component.ts";

/**
 * A component that wraps a Phaser Tileset for use in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class TilesetComponent implements Component {
    public tileset: Tileset;

    /**
     * Creates a new instance of the `TilesetComponent`.
     *
     * @param {Tileset} tileset - The Phaser Tileset to associate with this component.
     */
    constructor(tileset: Tileset) {
        this.tileset = tileset;
    }
}