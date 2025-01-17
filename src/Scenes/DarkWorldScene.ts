import { CombatStartEventData } from "../Data/CombatStartEventData.ts";
import { Entity } from "../Entity/Entity.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { EnemyFactory } from "../Factories/EnemyFactory.ts";
import { PlayerRenderSystem } from "../Systems/DarkWorld/PlayerRenderSystem.ts";
import { EnemyInformationRenderSystem } from "../Systems/DarkWorld/EnemyInformationRenderSystem.ts";
import { CombatSystem } from "../Systems/DarkWorld/CombatSystem.ts";
import { ActiveComponent } from "../Components/ActiveComponent.ts";


export class DarkWorldScene extends Phaser.Scene {
    private entityManager: EntityManager;
    private triggerZoneEntity: Entity;
    private levelID: string;

    private combatSystem: CombatSystem;

    constructor() { super({ key: "DarkWorldScene" }); }

    public init(data: CombatStartEventData): void {
        this.entityManager = data.entityManager;
        this.triggerZoneEntity = data.triggerEntity;
        this.levelID = this.initLevelID();

        this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
            const activeComponent = this.triggerZoneEntity.getComponent<ActiveComponent>(ComponentID.ACTIVE);
            activeComponent.active = false;
        });
    }

    public create(): void {
        this.add.image(960, 540, "InterfaceBattle").setOrigin(0.5, 0.5).setDisplaySize(1920, 1080);
        //this.make.text({ text: `Dark World - Level ${this.levelID}` });

        const enemyFactory = new EnemyFactory(this.entityManager, this);
        enemyFactory.create();

        const playerRenderSystem = new PlayerRenderSystem(this.entityManager, this);
        playerRenderSystem.create();

        const enemyInformationRenderSystem = new EnemyInformationRenderSystem(this.entityManager, this);
        enemyInformationRenderSystem.create();

        this.combatSystem = new CombatSystem(this.entityManager, this);
        this.combatSystem.create();
    }

    public update(): void {
        this.combatSystem.update();
    }

    private initLevelID(): string {
        const idComponent = this.triggerZoneEntity.components.get(ComponentID.ID) as IDComponent | undefined;
        if(!idComponent) { throw new Error("IDComponent not found!"); }

        return idComponent.id;
    }

    public getLevelID(): string {
        return this.levelID;
    }
}