import { EntityManager } from "../Entity/EntityManager.ts";
import { Constants } from "../Constants/Constants.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Text = Phaser.GameObjects.Text;
import { PositionComponent } from "../Components/PositionComponent.ts";

export class DialogueGUISystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;
    private text: Text;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
        this.initializePlayerEntity();
    }

    public create(): void {
        this.makeTextBox();
    }

    public update(): void {
        this.updateTextPosition();
    }

    private makeTextBox(): void {
        const content = "Hello. Example Text LOL";
        this.text = this.scene.add.text(Constants.SPAWN_COORDINATES.X, Constants.SPAWN_COORDINATES.Y, content);
    }

    private initializePlayerEntity(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.INVENTORY,
            ComponentID.VELOCITY,
            ComponentID.SPRITE
        ])[0];

        if(!this.playerEntity) { throw new Error("PlayerEntity cannot be found."); }
    }

    private updateTextPosition(): void {
        const playerPositionComponent = this.playerEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!playerPositionComponent) { throw new Error("PositionComponent cannot be found."); }

        this.text.setPosition(playerPositionComponent.x, playerPositionComponent.y);
    }
}