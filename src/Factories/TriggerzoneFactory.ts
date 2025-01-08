import { Factory } from "./Factory.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import triggerzones from "../JSON/triggerzones.json";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { TriggerComponent } from "../Components/TriggerComponent.ts";

export class TriggerzoneFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    constructor(entity: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entity;
        this.scene = scene;
    }

    public create(): void {
        triggerzones.triggerzones.forEach((zone) => {
            this.makeTriggerzone(zone.position.x, zone.position.y, zone.size.width, zone.size.height);
        });
    }

    private makeTriggerzone(x: number, y: number, width: number, height: number): void {
        const id = this.entityManager.addEntity();

        const trigger = this.scene.matter.add.rectangle(x, y, width, height, {
            isSensor: true,
            isStatic: true
        });

        const triggerComponent = new TriggerComponent(trigger);
        this.entityManager.addComponent(id, ComponentID.TRIGGER, triggerComponent);

        const positionComponent = new PositionComponent(x, y);
        this.entityManager.addComponent(id, ComponentID.POSITION, positionComponent);
    }
}