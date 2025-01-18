import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

/**
 * A helper class for managing and retrieving player-related data and functionality.
 */
export class PlayerHelper {
    private entityManager: EntityManager;

    /**
     * Constructs a new instance of `PlayerHelper`.
     * @param {EntityManager} entityManager - The entity manager used to retrieve the player entity.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Retrieves the current position of the player.
     * @returns {{ x: number, y: number }} An object containing the player's x and y coordinates.
     * @throws Will throw an error if the player entity does not have a position component.
     */
    public getCurrentPlayerPosition(): { x: number; y: number } {
        const player = this.getPlayerEntity();
        const positionComponent = player.getComponent<PositionComponent>(ComponentID.POSITION);

        return { x: positionComponent.x, y: positionComponent.y };
    }

    /**
     * Retrieves the entity representing the player.
     * @returns {Entity} The player entity.
     * @throws Throws an error if no player entity is found.
     */
    public getPlayerEntity(): Entity {
        const playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION
        ])[0];

        if(!playerEntity) {
            throw new Error(ErrorMessage.PLAYER_ENTITY_NOT_FOUND);
        }

        return playerEntity;
    }
}