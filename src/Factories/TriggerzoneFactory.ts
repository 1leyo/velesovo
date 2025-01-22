import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import triggerzones from "../JSON/triggerzones.json";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { TriggerComponent } from "../Components/TriggerComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { ActiveComponent } from "../Components/ActiveComponent.ts";
import { CombatEvents } from "../Constants/CombatEvents.ts";

export class TriggerzoneFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entity: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entity;
        this.scene = scene;
    }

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

    private registerEvents(): void {
        this.scene.events.on(CombatEvents.ACTIVATE_TRIGGERZONE, (npcKey: string) => {
            console.log("Starting activation of triggerzone for npc ", npcKey);
            this.makeTriggerzoneFromNPCKey(npcKey);
        });
    }

    //TODO: anderes handling bei nicht active!!!
    private makeTriggerzone(id: string, x: number, y: number, width: number, height: number, active: boolean): void {
        if(!active) { return; }

        console.log("Triggerzone " + id);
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

    private makeTriggerzoneFromNPCKey(npcKey: string): void {
        for(const zone of triggerzones.triggerzones) {
            console.log("Checking Triggerzone " + zone.id);
            if(zone.id === npcKey) {
                console.log("Found Triggerzone " + zone.id);
                this.makeTriggerzone(
                    zone.id,
                    zone.position.x,
                    zone.position.y,
                    zone.size.width,
                    zone.size.height,
                    true
                );

                return;
            }
        }
    }
}