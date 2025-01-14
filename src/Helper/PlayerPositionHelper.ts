import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";

export class PlayerPositionHelper {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public getCurrentPlayerPosition(): { x: number; y: number } {
        const player = this.getPlayerEntity();
        const positionComponent = player.getComponent<PositionComponent>(ComponentID.POSITION);

        return { x: positionComponent.x, y: positionComponent.y };
    }

    private getPlayerEntity(): Entity {
        const playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION
        ])[0];

        if(!playerEntity) {
            throw new Error("Player entity not found.");
        }

        return playerEntity;
    }
}