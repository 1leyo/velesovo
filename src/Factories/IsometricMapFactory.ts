import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

export class IsometricMapFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.makeIsometricMapEntity();
    }

    private makeIsometricMapEntity(): string {
        const entityID = this.entityManager.addEntity();

        const tilemap = this.scene.make.tilemap({ key: "map" });
        const tileset = tilemap.addTilesetImage("tiles", "tiles");

        this.entityManager.addComponent(entityID, ComponentID.TILEMAP, new TilemapComponent(tilemap));

        if(tileset) {
            this.entityManager.addComponent(entityID, ComponentID.TILESET, new TilesetComponent(tileset));
        }

        return entityID;
    }
}