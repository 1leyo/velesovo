import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Entity } from "../Entity/Entity.ts";
import { TriggerComponent } from "../Components/TriggerComponent.ts";
import { CombatEvents } from "../Constants/CombatEvents.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";

export class TriggerzoneSystem {
    private scene: Phaser.Scene;
    private entityManager: EntityManager;

    private triggers: Map<number, Entity>;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.scene = scene;
        this.entityManager = entityManager;
        this.triggers = new Map();
    }

    public create(): void {
        this.registerTriggerEntities();

        this.scene.matter.world.on("collisionstart", (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
            event.pairs.forEach((pair) => {
                const entityA = this.triggers.get(pair.bodyA.id);
                const entityB = this.triggers.get(pair.bodyB.id);

                if(entityA) {
                    this.handleCollisionStart(entityA);
                } else if(entityB) {
                    this.handleCollisionStart(entityB);
                }
            });
        });
    }

    private registerTriggerEntities(): void {
        const possibleEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.TRIGGER
        ]);

        possibleEntities.forEach((entity) => {
            const triggerComponent = this.entityManager.getComponent<TriggerComponent>(entity.id, ComponentID.TRIGGER);
            if(!triggerComponent) { throw new Error("TriggerComponent not found."); }

            const bodyKey = triggerComponent.trigger.id;

            this.triggers.set(bodyKey, entity);
        });
    }

    private handleCollisionStart(entity: Entity): void {
        const data = new CombatStartEventData(entity, this.entityManager);

        this.scene.events.emit(CombatEvents.COMBAT_START, data);

        //TODO: Entfernen
        console.log("Event emitted.", data);
    }
}