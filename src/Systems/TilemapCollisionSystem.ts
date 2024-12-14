import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { Scene } from "phaser";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tile = Phaser.Tilemaps.Tile;

export class TilemapCollisionSystem {
    private entityManager: EntityManager;

    private scene: Scene;
    private tilemap: Tilemap;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    create(): void {
        const mapEntity = this.entityManager.getEntitiesWithComponent("Tilemap")[0];
        const tilemapComponent = mapEntity.components.get("Tilemap") as TilemapComponent | undefined;

        if(!tilemapComponent) { throw new Error("TilemapComponent not found."); }

        this.tilemap = tilemapComponent.tilemap;
        this.scene = this.tilemap.scene;

        this.makeCollisions();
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