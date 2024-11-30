import { StaticManager } from "../Interface/StaticManager.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;
import { Constants } from "../Constants/Constants.ts";

export class IsometricMapManager implements StaticManager {
    private scene: Phaser.Scene;

    private map: Tilemap;
    private tileset: Tileset

    private housesLayer: TilemapLayer

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSETPATH);

        this.scene.load.tilemapTiledJSON('map', 'map/map.json');
        this.scene.load.image('tiles', 'map/spritesheetv6.png');
    }

    onCreate(): void {
        this.map = this.scene.make.tilemap({key: "map"});
        this.tileset = this.map.addTilesetImage("tiles", "tiles") ??
            (() => { throw new Error("Tileset could not be loaded."); })();

        this.createLayers();

        this.makeCollisions();
    }

    private createLayers(): void {
        this.addTilesetLayer("Ground");
        this.addTilesetLayer("DecorationSmall");
        this.addTilesetLayer("DecorationSign");
        this.addTilesetLayer("DecorationSheep");
        this.addTilesetLayer("BushesForest");
        this.addTilesetLayer("TreesForest");
        this.addTilesetLayer("Trees");
        this.addTilesetLayer("Bushes");
        this.addTilesetLayer("Plants");
        this.addTilesetLayer("CollectibleMushrooms");
        this.addTilesetLayer("Wheat");

        this.housesLayer = this.addTilesetLayer("Houses");
    }

    private addTilesetLayer(layerID: string): TilemapLayer {
        return this.map.createLayer(layerID, this.tileset) ??
            (() => { throw new Error("TilemapLayer could not be created."); })();
    }

    private makeCollisions() {
        this.housesLayer.forEachTile((tile) => {
            if (tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                const radius = Math.min(tileWidth, tileHeight) * 0.25;

                const centerX = tile.getCenterX();
                const centerY = tile.getCenterY() + 50;

                this.scene.matter.add.circle(centerX, centerY, radius, {
                    isStatic: true
                });
            }
        });
        this.scene.matter.world.convertTilemapLayer(this.housesLayer);
    }
}