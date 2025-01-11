import { EntityManager } from "../../Entity/EntityManager.ts";
import { PlayerState } from "../PlayerState.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";

export class PlayerStateRestoreHelper {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public restore(playerState: PlayerState): void {
        const player = this.getPlayerEntity();

        const positionComponent = player.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent is not defined."); }

        const spriteComponent = player.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("SpriteComponent is not defined."); }
        const sprite = spriteComponent.sprite;

        const posX = playerState.position.x;
        const posY = playerState.position.y;

        sprite.setPosition(posX, posY);

        positionComponent.x = sprite.x;
        positionComponent.y = sprite.y;
    }

    private getPlayerEntity(): Entity {
        const entities = this.entityManager.getEntitiesWithComponents([
            ComponentID.INPUT,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.VELOCITY
        ]);

        if(entities.length !== 1) { throw new Error("Player not initialized or too many."); }

        return entities[0];
    }
}