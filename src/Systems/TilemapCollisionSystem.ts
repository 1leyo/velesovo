import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { Scene } from "phaser";
import { ComponentID } from "../Constants/ComponentID.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tile = Phaser.Tilemaps.Tile;

/**
 * A system that handles collisions for tiles in a tilemap.
 * It converts specific layers of the tilemap into collision objects using Matter.js.
 */
export class TilemapCollisionSystem {
    private entityManager: EntityManager;

    private scene: Scene;
    private tilemap: Tilemap;

    /**
     * Creates an instance of the `TilemapCollisionSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Initializes the tilemap collision system by retrieving the tilemap from the entity manager
     * and setting up the collisions for specific tilemap layers.
     *
     * @throws {Error} If the `TilemapComponent` is not found in the entity.
     */
    public create(): void {
        const mapEntity = this.entityManager.getEntitiesWithComponent(ComponentID.TILEMAP)[0];
        const tilemapComponent = mapEntity.components.get(ComponentID.TILEMAP) as TilemapComponent | undefined;

        if(!tilemapComponent) { throw new Error("TilemapComponent not found."); }

        this.tilemap = tilemapComponent.tilemap;
        this.scene = this.tilemap.scene;

        this.makeCollisions();
    }

    /**
     * Creates collisions for various layers of the tilemap.
     * This method calls specific methods to set up collisions for each layer.
     */
    private makeCollisions(): void {
        this.makeCircleLayerCollisions("Houses", 0, 50, 0.25);
        this.makeCircleLayerCollisions("DecorationWell", 0, 125, 0.08);
        this.makeCircleLayerCollisions("DecorationScarecrow", 45, 60, 0.065);
        this.makeCircleLayerCollisions("DecorationSheep", 65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -65, 120, 0.15);
        this.makeCircleLayerCollisions("DecorationSheep", -15, 50, 0.07);
        this.makeRectangleLayerCollisions("DecorationSign", 15, 8, 0.08, 0.18);
    }

    /**
     * Creates rectangle-shaped collisions for the specified tilemap layer.
     * Each tile in the layer is converted to a rectangle with specified scaling and offset.
     *
     * @param {string} layerID - The ID of the layer to process.
     * @param {number} offsetX - The horizontal offset applied to the tile's center position.
     * @param {number} offsetY - The vertical offset applied to the tile's center position.
     * @param {number} widthScale - The scale factor for the tile's width.
     * @param {number} heightScale - The scale factor for the tile's height.
     *
     * @throws {Error} If the layer with the given `layerID` is not found.
     */
    private makeRectangleLayerCollisions(
        layerID: string,
        offsetX: number,
        offsetY: number,
        widthScale: number,
        heightScale: number
    ): void {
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

    /**
     * Creates circle-shaped collisions for the specified tilemap layer.
     * Each tile in the layer is converted to a circle with specified scaling and offset.
     *
     * @param {string} layerID - The ID of the layer to process.
     * @param {number} offsetX - The horizontal offset applied to the tile's center position.
     * @param {number} offsetY - The vertical offset applied to the tile's center position.
     * @param {number} scale - The scale factor for the radius of the circle.
     *
     * @throws {Error} If the layer with the given `layerID` is not found.
     */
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