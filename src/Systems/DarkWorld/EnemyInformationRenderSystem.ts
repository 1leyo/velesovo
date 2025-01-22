import { EntityManager } from "../../Entity/EntityManager.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";

/**
 * The `EnemyInformationRenderSystem` is responsible for initializing and managing the rendering
 * of information related to enemy entities in the game. It ensures that all necessary components
 * (e.g., sprite, health, ID, position) are present for valid enemy entities and prepares them for rendering.
 */
export class EnemyInformationRenderSystem {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public create(): void {
        this.initializeEnemyEntities();
    }

    /**
     * Identifies and validates enemy entities based on their required components.
     * Only entities with the specified components (`SPRITE`, `HEALTH`, `ID`, `POSITION`)
     * are considered valid for rendering. If no valid entities are found, an error is thrown.
     */
    private initializeEnemyEntities(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.HEALTH,
            ComponentID.ID,
            ComponentID.POSITION
        ]);

        if(validEntities.length <= 0) { throw new Error("No enemy entities found."); }
    }
}