import { EntityManager } from "../Entity/EntityManager.ts";
import { Quest } from "../Data/Quest.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Entity } from "../Entity/Entity.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { QuestComponent } from "../Components/QuestComponent.ts";

export class QuestHelper {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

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

    private getNPCEntity(validEntities: Entity[], npcKey: string): Entity | undefined {
        validEntities.forEach((entity: Entity) => {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

            if(!spriteComponent) { throw new Error(`${npcKey} not found`); }

            if(spriteComponent.spriteKey === npcKey) {
                return entity;
            }
        });

        return undefined;
    }
}