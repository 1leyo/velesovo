import { EntityManager } from "../Entity/EntityManager.ts";
import { Quest } from "../Data/Quest.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Entity } from "../Entity/Entity.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { QuestComponent } from "../Components/QuestComponent.ts";

/**
 * This class improves handling quests, by making quest related data easier accessible.
 */
export class QuestHelper {
    private entityManager: EntityManager;

    /**
     * Creates an instance of `QuestHelper`.
     *
     * @param {EntityManager} entityManager - The instance of EntityManager to be used for entity operations.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Retrieves quest data from a specific NPC, identified by its SpriteKey / AssetKey.
     *
     * @param {string} npcKey - The key of the NPC to get the quest from.
     * @returns {Quest} The quest data associated with the specified NPC.
     * @throws {Error} If the NPC entity or its quest component cannot be found.
     */
    public getQuestData(npcKey: string): Quest {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.QUEST,
            ComponentID.SPRITE
        ]);

        const npcEntity = this.getNPCEntity(validEntities, npcKey);
        if (!npcEntity) { throw new Error("Entity not found."); }

        const questComponent = npcEntity.components.get(ComponentID.QUEST) as QuestComponent | undefined;
        if (!questComponent) { throw new Error("Quest component not found."); }

        return questComponent.quest;
    }

    /**
     * Searches for an NPC entity within a list of entities based on the provided NPC key.
     *
     * @param {Entity[]} validEntities - A list of entities that have the required components.
     * @param {string} npcKey - The key identifying the NPC.
     * @returns {Entity | undefined} The NPC entity if found; otherwise, undefined.
     * @throws {Error} If the sprite component is missing for an entity.
     */
    private getNPCEntity(validEntities: Entity[], npcKey: string): Entity | undefined {
        let npcEntity: Entity | undefined = undefined;

        validEntities.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

            if(!spriteComponent) { throw new Error(`${npcKey} not found`); }

            if(spriteComponent.spriteKey === npcKey) {
                npcEntity = entity;
            }
        });

        return npcEntity;
    }
}