import {StaticManager} from "../Interface/StaticManager.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;
import {Constants} from "../Constants/Constants.ts";

export class IsometricMapManager implements StaticManager {
    private scene: Phaser.Scene;

    private map: Tilemap;
    private tileset: Tileset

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
            (() => {
                throw new Error("Tileset could not be loaded.");
            })();

        this.createLayers();

        this.makeCollisions();
    }

    private createLayers(): void {
        const layerIDs = [
            "Ground",
            "DecorationWell",
            "DecorationScarecrow",
            "DecorationSign",
            "DecorationSheep",
            "BushesForest",
            "TreesForest",
            "Trees",
            "Bushes",
            "Plants",
            "CollectibleMushrooms",
            "Wheat",
            "Houses"
        ];

        layerIDs.forEach((id) => {
                this.addTilesetLayer(id);
        });
    }

    private addTilesetLayer(layerID: string): TilemapLayer {
        return this.map.createLayer(layerID, this.tileset) ??
            (() => {
                throw new Error("TilemapLayer could not be created.");
            })();
    }

    private makeCollisions() {
        this.makeCircleLayerCollisions("Houses", 0, 50, 0.25);
        this.makeCircleLayerCollisions("DecorationWell", 0, 125, 0.08);
        this.makeCircleLayerCollisions("DecorationScarecrow", 45, 60, 0.065);
        this.makeCircleLayerCollisions("DecorationSheep", 65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -15, 50, 0.07);

        this.makeRectangleLayerCollisions("DecorationSign", 15, 8, 0.08, 0.18);
    }

    private makeRectangleLayerCollisions(layerID: string, offsetX: number, offsetY: number, widthScale: number, heightScale: number): void {
        const layer = this.map.getLayer(layerID)?.tilemapLayer;
        if (!layer) {
            throw new Error(`Layer ${layerID} not found`);
        }

        layer.forEachTile((tile) => {
            if (tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                let width;
                let height;
                let x;
                let y;

                width = tileWidth * widthScale;
                height = tileHeight * heightScale;
                x = tile.getCenterX() + offsetX;
                y = tile.getCenterY() + offsetY;
                this.scene.matter.add.rectangle(x, y, width, height, {isStatic: true});
            }
        });

        this.scene.matter.world.convertTilemapLayer(layer);
    }

    private makeCircleLayerCollisions(layerID: string, offsetX: number, offsetY: number, scale: number = 1): void {
        const layer = this.map.getLayer(layerID)?.tilemapLayer;

        if (!layer) {
            throw new Error(`Layer ${layerID} not found`);
        }

        layer.forEachTile((tile) => {
            if (tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                let radius;

                let x;
                let y;

                radius = Math.min(tileWidth, tileHeight) * scale;
                x = tile.getCenterX() + offsetX;
                y = tile.getCenterY() + offsetY;
                this.scene.matter.add.circle(x, y, radius, {isStatic: true});
            }
        });

        this.scene.matter.world.convertTilemapLayer(layer);
    }
}