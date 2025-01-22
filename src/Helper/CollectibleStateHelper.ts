import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { CollectibleStateData } from "../StateStorage/CollectibleState/CollectibleStateData.ts";
import { CollectibleState } from "../StateStorage/CollectibleState/CollectibleState.ts";
import { Entity } from "../Entity/Entity.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { CollectibleTypeComponent } from "../Components/CollectibleTypeComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";

/**
 * A helper class responsible for creating the collectible state
 * based on entities managed by the EntityManager. This makes storing
 * collectible state easier accessible.
 */
export class CollectibleStateHelper {
    private entityManager: EntityManager;

    /**
     * Constructs a new instance of `CollectibleStateHelper`.
     * @param {EntityManager} entityManager - The entity manager used to retrieve entities.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Creates a collectible state by iterating through all entities
     * with the required components and converting them into state data.
     * @returns {CollectibleState} The current collectible state.
     */
    public makeCollectibleState(): CollectibleState {
        const states: CollectibleStateData[] = [];

        const entities = this.entityManager.getEntitiesWithComponents([
            ComponentID.COLLECTIBLE,
            ComponentID.COLLECTIBLE_TYPE,
            ComponentID.VISIBILITY
        ]);

        entities.forEach((entity) => {
            const data = this.makeCollectibleStateData(entity);
            states.push(data);
        });

        return new CollectibleState(states);
    }

    /**
     * Converts a single entity into a CollectibleStateData instance,
     * extracting all relevant components and their data.
     * @param {Entity} entity - The entity to convert into state data.
     * @returns {CollectibleStateData} The state data for the given entity.
     * @private
     */
    private makeCollectibleStateData(entity: Entity): CollectibleStateData {
        let positionComponent: PositionComponent;
        let x: number;
        let y: number;
        try {
            positionComponent = entity.getComponent<PositionComponent>(ComponentID.POSITION);
            x = positionComponent.x;
            y = positionComponent.y;
        } catch (e) {
            void e; // This error is explicitly ignored,
                    // since it is not needed and TypeScript does not properly support ignoring errors using '_'.

            positionComponent = new PositionComponent(0, 0);
            x = positionComponent.x;
            y = positionComponent.y;
        }


        const spriteComponent = entity.getComponent<SpriteComponent>(ComponentID.SPRITE);
        const sprite = spriteComponent.sprite;
        const scale = sprite.scale;
        const assetKey = spriteComponent.spriteKey;

        const typeComponent = entity.getComponent<CollectibleTypeComponent>(ComponentID.COLLECTIBLE_TYPE);
        const typeString = typeComponent.type.toString();

        const visibilityComponent = entity.getComponent<VisibilityComponent>(ComponentID.VISIBILITY);
        const isVisible = visibilityComponent.isVisible;

        const collectibleComponent = entity.getComponent<CollectibleComponent>(ComponentID.COLLECTIBLE);
        const isPickedUp = collectibleComponent.isPickedUp;

        return new CollectibleStateData(x, y, scale, assetKey, typeString, isVisible, isPickedUp);
    }
}