import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;

export class TilemapRenderSystem {
    private entityManager: EntityManager;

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

        this.createLayers();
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
}