import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { Scene } from "phaser";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;
import Tile = Phaser.Tilemaps.Tile;

export class TilemapRenderSystem {
    private entityManager: EntityManager;
    private scene: Scene;

    private tilemap: Tilemap;
    private tileset: Tileset;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    create(): void {
        const mapEntity = this.entityManager.getEntitiesWithComponents(["Tilemap", "Tileset"])[0];
        const tilemapComponent = mapEntity.components.get("Tilemap") as TilemapComponent | undefined;
        const tilesetComponent = mapEntity.components.get("Tileset") as TilesetComponent | undefined;

        if(!(tilesetComponent && tilemapComponent)) {
            throw new Error("Tilemap or Tileset not working.");
        }

        this.tilemap = tilemapComponent.tilemap;
        this.tileset = tilesetComponent.tileset;
        this.scene = this.tilemap.scene;

        this.createLayers();

        this.makeCollisions();
    }

    private addTilesetLayer(layerID: string): TilemapLayer {
        return this.tilemap.createLayer(layerID, this.tileset) ??
            (() => {
                throw new Error("TilemapLayer could not be created.");
            })();
    }

    private createLayers(): void {
        const layers = [
            { id: "Ground", depth: -2 },
            { id: "DecorationWell", depth: 0 },
            { id: "DecorationScarecrow", depth: 0 },
            { id: "DecorationSign", depth: 0 },
            { id: "DecorationSheep", depth: 0 },
            { id: "BushesForest", depth: -1 },
            { id: "TreesForest", depth: 1 },
            { id: "Trees", depth: 1 },
            { id: "Bushes", depth: 1 },
            { id: "Plants", depth: 0 },
            { id: "CollectibleMushrooms", depth: 0 },
            { id: "Wheat", depth: 1 },
            { id: "Houses", depth: 1 }
        ];

        layers.forEach(({ id, depth }) => {
            const layer = this.addTilesetLayer(id);
            layer.setDepth(depth);
        });
    }

    private makeCollisions(): void {
        this.makeCircleLayerCollisions("Houses", 0, 50, 0.25);
        this.makeCircleLayerCollisions("DecorationWell", 0, 125, 0.08);
        this.makeCircleLayerCollisions("DecorationScarecrow", 45, 60, 0.065);
        this.makeCircleLayerCollisions("DecorationSheep", 65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -15, 50, 0.07);
        this.makeRectangleLayerCollisions("DecorationSign", 15, 8, 0.08, 0.18);
    }

    private makeRectangleLayerCollisions(layerID: string, offsetX: number, offsetY: number, widthScale: number, heightScale: number): void {
        const layer = this.tilemap.getLayer(layerID)?.tilemapLayer;
        if(!layer) {
            throw new Error(`Layer ${layerID} not found`);
        }

        layer.forEachTile((tile: Tile) => {
            if(tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                const width = tileWidth * widthScale;
                const height = tileHeight * heightScale;
                const x = tile.getCenterX() + offsetX;
                const y = tile.getCenterY() + offsetY;

                this.scene.matter.add.rectangle(x, y, width, height, { isStatic: true });
            }
        });

        this.scene.matter.world.convertTilemapLayer(layer);
    }

    private makeCircleLayerCollisions(layerID: string, offsetX: number, offsetY: number, scale: number = 1): void {
        const layer = this.tilemap.getLayer(layerID)?.tilemapLayer;

        if(!layer) {
            throw new Error(`Layer ${layerID} not found`);
        }

        layer.forEachTile((tile: Tile) => {
            if(tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                const radius = Math.min(tileWidth, tileHeight) * scale;
                const x = tile.getCenterX() + offsetX;
                const y = tile.getCenterY() + offsetY;

                this.scene.matter.add.circle(x, y, radius, { isStatic: true });
            }
        });

        this.scene.matter.world.convertTilemapLayer(layer);
    }
}