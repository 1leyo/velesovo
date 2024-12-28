import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;

/**
 * A system that handles the rendering of a tilemap with its associated tileset.
 * This system manages creating layers from the tilemap and applying the appropriate depth.
 */
export class TilemapRenderSystem {
    private entityManager: EntityManager;

    private tilemap: Tilemap;
    private tileset: Tileset;

    /**
     * Creates an instance of the `TilemapRenderSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Initializes the tilemap render system by retrieving the tilemap and tileset components
     * from the entity manager, and creating the layers for the tilemap.
     *
     * @throws {Error} If the `TilemapComponent` or `TilesetComponent` is not found in the entity.
     */
    public create(): void {
        const mapEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.TILEMAP,
            ComponentID.TILESET
        ])[0];

        const tilemapComponent = mapEntity.components.get(ComponentID.TILEMAP) as TilemapComponent | undefined;
        const tilesetComponent = mapEntity.components.get(ComponentID.TILESET) as TilesetComponent | undefined;

        if(!tilesetComponent) { throw new Error("TilesetComponent not found."); }
        if(!tilemapComponent) { throw new Error("TilemapComponent not found."); }

        this.tilemap = tilemapComponent.tilemap;
        this.tileset = tilesetComponent.tileset;

        this.createLayers();
    }

    /**
     * Adds a tileset layer to the tilemap by creating a layer for the given `layerID` using the tileset.
     *
     * @param {string} layerID - The ID of the layer to add.
     * @returns {TilemapLayer} The created tilemap layer.
     *
     * @throws {Error} If the layer could not be created.
     */
    private addTilesetLayer(layerID: string): TilemapLayer {
        const result = this.tilemap.createLayer(layerID, this.tileset);

        if(!result) { throw new Error(`Layer ${layerID} could not be created.`); }

        return result;
    }

    /**
     * Creates the layers for the tilemap by adding them with the corresponding `depth` values.
     * This method calls `addTilesetLayer` for each layer in the predefined list.
     */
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
}