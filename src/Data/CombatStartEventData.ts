import { Entity } from "../Entity/Entity.ts";
import { EntityManager } from "../Entity/EntityManager.ts";

export class CombatStartEventData {
    public readonly triggerEntity: Entity;
    public readonly entityManager: EntityManager;

    constructor(triggerEntity: Entity, entityManager: EntityManager) {
        this.triggerEntity = triggerEntity;
        this.entityManager = entityManager;
    }
}