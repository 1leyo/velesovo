import Tileset = Phaser.Tilemaps.Tileset;
import { Component } from "./Component.ts";

export class TilesetComponent implements Component {
    public tileset: Tileset;

    constructor(tileset: Tileset) {
        this.tileset = tileset;
    }
}