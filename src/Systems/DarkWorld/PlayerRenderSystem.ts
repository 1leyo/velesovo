import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { Constants } from "../../Constants/Constants.ts";
import Sprite = Phaser.GameObjects.Sprite;

export class PlayerRenderSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private playerEntity: Entity;
    private playerSprite: Sprite;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.playerEntity = this.findPlayerEntity();
        this.renderPlayer();
    }

    private findPlayerEntity(): Entity {
        const entity = this.entityManager.getEntitiesWithComponents([ComponentID.INPUT])[0];
        if(!entity) { throw new Error("PlayerEntity could not be found."); }

        return entity;
    }

    private renderPlayer(): void {
        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("SpriteComponent could not be found."); }

        const key = spriteComponent.spriteKey;

        this.playerSprite = this.scene.add.sprite(
            Constants.DARK_WORLD_PLAYER_COORDINATES.X,
            Constants.DARK_WORLD_PLAYER_COORDINATES.Y,
            key
        );

        this.playerSprite.setScale(0.5);
    }
}