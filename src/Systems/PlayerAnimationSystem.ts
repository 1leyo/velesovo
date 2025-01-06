import { EntityManager } from "../Entity/EntityManager.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

/**
 * System that handles player animations based on their velocity.
 * Updates the player's animation state based on the velocity and sprite components.
 */
export class PlayerAnimationSystem {
    private entityManager: EntityManager;

    /**
     * Creates an instance of PlayerAnimationSystem
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities
     * and their components.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Updates the animations of all valid entities.
     * A valid entity must have 'Position', 'Velocity', and 'Sprite' components.
     */
    public update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.POSITION,
            ComponentID.VELOCITY,
            ComponentID.SPRITE
        ]);

        validEntities.forEach((entity) => {
            const velocity = entity.components.get(ComponentID.VELOCITY) as VelocityComponent | undefined;
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;

            if(!velocity) { throw new Error("VelocityComponent not found."); }
            if(!spriteComponent) { throw new Error("SpriteComponent not found."); }

            this.updateAnimation(spriteComponent, velocity);
        });
    }

    /**
     * Updates the animation of the sprite based on the entity's velocity.
     * The sprite's animation will change depending on the movement direction.
     *
     * @param {SpriteComponent} spriteComponent - The sprite component associated with the entity.
     * @param {VelocityComponent} velocityComponent - The velocity component of the entity.
     */
    private updateAnimation(spriteComponent: SpriteComponent, velocityComponent: VelocityComponent): void {
        const sprite = spriteComponent.sprite;

        if (velocityComponent.velocityX > 0) {
            sprite.anims.play("side", true);
            sprite.setFlipX(false);
        } else if (velocityComponent.velocityX < 0) {
            sprite.anims.play("side", true);
            sprite.setFlipX(true);
        } else if (velocityComponent.velocityY > 0) {
            sprite.anims.play("front", true);
            sprite.setFlipX(false);
        } else if (velocityComponent.velocityY < 0) {
            sprite.anims.play("back", true);
            sprite.setFlipX(false);
        } else {
            sprite.anims.stop();
        }
    }
}