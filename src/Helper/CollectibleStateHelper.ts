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

export class CollectibleStateHelper {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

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

    private makeCollectibleStateData(entity: Entity): CollectibleStateData {
        const positionComponent = entity.getComponent<PositionComponent>(ComponentID.POSITION);
        const x = positionComponent.x;
        const y = positionComponent.y;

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