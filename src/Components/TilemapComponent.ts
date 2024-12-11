import Tilemap = Phaser.Tilemaps.Tilemap;
import { Component } from "./Component.ts";

export class TilemapComponent implements Component {
    public tilemap: Tilemap;

    constructor(tilemap: Tilemap) {
        this.tilemap = tilemap;
    }
}