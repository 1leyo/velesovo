import {StaticManager} from "../Interface/StaticManager.ts";
import Tilemap = Phaser.Tilemaps.Tilemap;
import Tileset = Phaser.Tilemaps.Tileset;
import TilemapLayer = Phaser.Tilemaps.TilemapLayer;
import {Constants} from "../Constants/Constants.ts";
import {IsometricNPCManager} from "./IsometricNPCManager.ts";

export class IsometricMapManager implements StaticManager {
    private scene: Phaser.Scene;

    private npcManager: IsometricNPCManager;

    private map: Tilemap;
    private tileset: Tileset;

    private triggerActive: boolean = true;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.npcManager = new IsometricNPCManager(this.scene);
        this.npcManager.onPreload();

        this.scene.load.setPath(Constants.ASSET_PATH);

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
        this.makeTriggers();

        this.npcManager.onCreate();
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

        layers.forEach(({id, depth}) => {
                const layer = this.addTilesetLayer(id);
                layer.setDepth(depth);
        });
    }

    private addTilesetLayer(layerID: string): TilemapLayer {
        return this.map.createLayer(layerID, this.tileset) ??
            (() => {
                throw new Error("TilemapLayer could not be created.");
            })();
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

    private makeTriggers(): void {
        this.makeRectangleLayerTrigger("DecorationSheep", 0, 120, 0.6, 0.4, true, () => {
            if (this.triggerActive) {
                console.log("Sheep Trigger started...");
                this.scene.scene.pause();
                this.scene.scene.launch("Prototype_DarkWorld");
                this.triggerActive = false;
            } else {
                console.log("Sheep Trigger started...");
                console.log("Fight Over No Scene Switch Necessary");
                this.scene.events.emit("interaction:sheep");
            }
        });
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

                const width = tileWidth * widthScale;
                const height = tileHeight * heightScale;
                const x = tile.getCenterX() + offsetX;
                const y = tile.getCenterY() + offsetY;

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

                const radius = Math.min(tileWidth, tileHeight) * scale;
                const x = tile.getCenterX() + offsetX;
                const y = tile.getCenterY() + offsetY;

                this.scene.matter.add.circle(x, y, radius, {isStatic: true});
            }
        });

        this.scene.matter.world.convertTilemapLayer(layer);
    }

    private makeRectangleLayerTrigger(layerID: string, offsetX: number, offsetY: number, widthScale: number, heightScale: number, canCollide: boolean, onTrigger: () => void): void {
        const layer = this.map.getLayer(layerID)?.tilemapLayer;
        if (!layer) {
            throw new Error(`Layer ${layerID} not found`);
        }

        layer.forEachTile((tile) => {
            if (tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                const width = tileWidth * widthScale;
                const height = tileHeight * heightScale;
                const x = tile.getCenterX() + offsetX;
                const y = tile.getCenterY() + offsetY;

                const sensor = this.scene.matter.add.rectangle(x, y, width, height, {
                    isStatic: canCollide,
                    isSensor: true
                });

                this.scene.matter.world.on("collisionstart", (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
                    event.pairs.forEach((pair: Phaser.Types.Physics.Matter.MatterCollisionPair) => {
                        if (pair.bodyA === sensor || pair.bodyB === sensor) {
                            onTrigger();
                        }
                    });
                });
            }
        });
    }
}