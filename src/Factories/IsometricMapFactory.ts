import { Factory } from "./Factory.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { TilemapComponent } from "../Components/TilemapComponent.ts";
import { TilesetComponent } from "../Components/TilesetComponent.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

/**
 * A factory class responsible for creating an isometric map entity. It integrates
 * the tilemap and tileset components and ensures they are properly associated with
 * the entity created by the `EntityManager`.
 *
 * @class IsometricMapFactory
 * @implements Factory
 */
export class IsometricMapFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    /**
     * Constructs a new instance of the IsometricMapFactory.
     *
     * @param entityManager - The entity manager responsible for handling entities.
     * @param scene - The Phaser scene where the map and its components will be created.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Initiates the creation of the isometric map entity.
     * This method serves as the entry point for the factory.
     */
    public create(): void {
        this.makeIsometricMapEntity();
    }

    /**
     * Creates an entity representing the isometric map and adds the relevant components
     * (tilemap and tileset) to it.
     *
     * @returns {string} The unique ID of the created entity.
     */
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