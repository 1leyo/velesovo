import { EntityManager } from "../Entity/EntityManager.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { TilemapRenderSystem } from "../Systems/TilemapRenderSystem.ts";
import { TilemapCollisionSystem } from "../Systems/TilemapCollisionSystem.ts";

export class LightWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;

    private tilemapRenderSystem: TilemapRenderSystem;
    private tilemapCollisionSystem: TilemapCollisionSystem;

    private mapEntity: string

    constructor() {
        super({ key: "LightWorldScene" });
    }

    create(): void {
        this.make.text({
            text: "LightWorldScene"
        });

        this.entityManager = new EntityManager();

        this.mapEntity = this.entityManager.addEntity();

        const tilemap = this.make.tilemap({ key: "map" });
        const tileset = tilemap.addTilesetImage("tiles", "tiles");

        this.entityManager.addComponent(this.mapEntity, "Tilemap", new TilemapComponent(tilemap));

        if(tileset) {
            this.entityManager.addComponent(this.mapEntity, "Tileset", new TilesetComponent(tileset));
        }

        this.tilemapRenderSystem = new TilemapRenderSystem(this.entityManager);
        this.tilemapRenderSystem.create();

        this.tilemapCollisionSystem = new TilemapCollisionSystem(this.entityManager);
        this.tilemapCollisionSystem.create();
    }

    update(): void {

    }
}