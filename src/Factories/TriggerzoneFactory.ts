import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { TriggerComponent } from "../Components/TriggerComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActiveComponent } from "../Components/ActiveComponent.ts";
import { CombatEvents } from "../Constants/CombatEvents.ts";
import triggerzones from "../JSON/triggerzones.json";

/**
 * Factory class for creating trigger zone entities in the game.
 * Trigger zones are areas in the game world that can trigger certain actions when entered or activated.
 */
export class TriggerzoneFactory implements Factory {
    /**
     * The entity manager responsible for managing game entities and components.
     * @type {EntityManager}
     */
    private entityManager: EntityManager;

    /**
     * The Phaser scene where trigger zones will be created.
     * @type {Phaser.Scene}
     */
    private scene: Phaser.Scene;

    private state: Map<string, boolean>;

    /**
     * Creates an instance of the `TriggerzoneFactory`.
     *
     * @param {EntityManager} entity - The entity manager for managing game entities and components.
     * @param {Phaser.Scene} scene - The Phaser scene where trigger zone entities will be created.
     */
    constructor(entity: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entity;
        this.scene = scene;
        this.state = new Map<string, boolean>();
    }

    /**
     * Creates all trigger zone entities defined in the JSON configuration file.
     * This method iterates over predefined trigger zones and initializes each one.
     * It also registers events to dynamically activate trigger zones during the game.
     */
    public create(): void {
        this.registerEvents();
        triggerzones.triggerzones.forEach((zone) => {
            this.makeTriggerzone(
                zone.id,
                zone.position.x,
                zone.position.y,
                zone.size.width,
                zone.size.height,
                zone.active
            );
        });
    }


    /**
     * Registers event listeners for game events that can activate trigger zones.
     * Specifically, it listens for the `CombatEvents.ACTIVATE_TRIGGERZONE` event
     * and triggers zone creation based on NPC key.
     */
    private registerEvents(): void {
        this.scene.events.on(CombatEvents.ACTIVATE_TRIGGERZONE, (npcKey: string) => {
            this.makeTriggerzoneFromNPCKey(npcKey);
        });
    }

    /**
     * Creates a single trigger zone entity with position, trigger area, and active status components.
     *
     * @param {string} id - The unique identifier for the trigger zone.
     * @param {number} x - The x-coordinate of the trigger zone in the game world.
     * @param {number} y - The y-coordinate of the trigger zone in the game world.
     * @param {number} width - The width of the trigger zone.
     * @param {number} height - The height of the trigger zone.
     * @param {boolean} active - The active status of the trigger zone.
     *
     * @returns {void}
     */
    private makeTriggerzone(id: string, x: number, y: number, width: number, height: number, active: boolean): void {
        if(!active) { return; }

        const entityID = this.entityManager.addEntity();

        const idComponent = new IDComponent(id);
        this.entityManager.addComponent(entityID, ComponentID.ID, idComponent);

        const trigger = this.scene.matter.add.rectangle(x, y, width, height, {
            isSensor: true,
            isStatic: true
        });

        const triggerComponent = new TriggerComponent(trigger);
        this.entityManager.addComponent(entityID, ComponentID.TRIGGER, triggerComponent);

        const positionComponent = new PositionComponent(x, y);
        this.entityManager.addComponent(entityID, ComponentID.POSITION, positionComponent);

        const activeComponent = new ActiveComponent(active);
        this.entityManager.addComponent(entityID, ComponentID.ACTIVE, activeComponent);
    }

    /**
     * Creates a trigger zone based on the provided NPC key.
     * This function is invoked when a trigger zone needs to be activated dynamically.
     *
     * @param {string} npcKey - The identifier of the NPC that triggers the activation of a zone.
     *
     * @returns {void}
     */
    private makeTriggerzoneFromNPCKey(npcKey: string): void {
        if(this.state.has(npcKey)) {
            return;
        }

        for(const zone of triggerzones.triggerzones) {
            if(zone.id === npcKey) {
                this.makeTriggerzone(
                    zone.id,
                    zone.position.x,
                    zone.position.y,
                    zone.size.width,
                    zone.size.height,
                    true
                );

                this.state.set(npcKey, true);
                return;
            }
        }
    }
}