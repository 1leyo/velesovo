import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { Entity } from "../Entity/Entity.ts";
import { TriggerComponent } from "../Components/TriggerComponent.ts";
import { CombatStartEventData } from "../Data/CombatStartEventData.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { SceneTransitionSystem } from "./SceneTransitionSystem.ts";
import { CombatEvents } from "../Constants/CombatEvents.ts";

/**
 * The `TriggerzoneSystem` is responsible for managing trigger zones in the game.
 * It detects collisions between trigger zones and other entities, then emits events to handle game logic.
 */
export class TriggerzoneSystem {
    private readonly scene: Phaser.Scene;
    private readonly entityManager: EntityManager;

    private triggers: Map<number, Entity>;

    private sceneTransitionSystem: SceneTransitionSystem;

    /**
     * Creates an instance of `TriggerzoneSystem`.
     * @param {EntityManager} entityManager - The entity manager responsible for managing entities and components.
     * @param {Phaser.Scene} scene - The Phaser scene in which the trigger system operates.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.scene = scene;
        this.entityManager = entityManager;
        this.triggers = new Map();
    }

    /**
     * Initializes the trigger system by registering trigger entities and setting up collision event listeners.
     */
    public create(): void {
        this.scene.events.on(CombatEvents.ACTIVATE_TRIGGERZONE, () => {
           this.registerTriggerEntities();
        });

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

    /**
     * Registers all entities with the `TriggerComponent` in the trigger system.
     * Entities are stored in a map for quick lookup during collision events.
     * @private
     */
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

    /**
     * Handles the logic for when a collision starts with a registered trigger entity.
     * Emits a `COMBAT_START` event with the appropriate event data.
     * @param {Entity} entity - The entity associated with the trigger that was collided with.
     * @private
     */
    private handleCollisionStart(entity: Entity): void {
        const data = new CombatStartEventData(entity, this.entityManager);
        this.deactivateTriggerZone(entity);

        this.scene.events.emit(SoundEvents.BG_STOP);
        this.sceneTransitionSystem = new SceneTransitionSystem(this.scene, "DarkWorldScene", data);
        this.sceneTransitionSystem.create();
    }

    /**
     * Deactivates a triggerzone, by removing its collision body from the world.
     *
     * @param {Entity} triggerEntity - The triggerzone entity to be deactivated.
     * @private
     */
    private deactivateTriggerZone(triggerEntity: Entity): void {
        const triggerComponent = triggerEntity.getComponent<TriggerComponent>(ComponentID.TRIGGER);
        const trigger = triggerComponent.trigger;

        if(trigger) {
            this.scene.matter.world.remove(trigger);
        }
    }
}