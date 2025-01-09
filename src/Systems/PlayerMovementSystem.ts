import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";

/**
 * A system that handles player movement based on input and updates the entity's position and velocity.
 * The movement is controlled by the player's keyboard input (W, A, S, D keys).
 */
export class PlayerMovementSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private isStepSoundPlaying: boolean = false;

    /**
     * Creates an instance of the `PlayerMovementSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The scene to which the steps sound will be added
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Updates the movement of all valid entities.
     * A valid entity must have 'Position', 'Velocity', 'Input', and 'Sprite' components.
     * The entity's velocity is updated based on input keys, and its position is updated accordingly.
     */
    public update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.POSITION,
            ComponentID.VELOCITY,
            ComponentID.INPUT,
            ComponentID.SPRITE
        ]);

        for (const entity of validEntities) {
            const positionComponent = entity.components.get(ComponentID.POSITION) as PositionComponent;
            const velocityComponent = entity.components.get(ComponentID.VELOCITY) as VelocityComponent;
            const inputComponent = entity.components.get(ComponentID.INPUT) as InputComponent;
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent;

            let isMoving = false;

            if (inputComponent.keys.W.isDown && inputComponent.keys.A.isDown) {
                this.handleMovementLeftUp(velocityComponent, Constants.MOVEMENT_SPEED);
                isMoving = true;
            } else if (inputComponent.keys.W.isDown && inputComponent.keys.D.isDown) {
                this.handleMovementRightUp(velocityComponent, Constants.MOVEMENT_SPEED);
                isMoving = true;
            } else if (inputComponent.keys.S.isDown && inputComponent.keys.A.isDown) {
                this.handleMovementLeftDown(velocityComponent, Constants.MOVEMENT_SPEED);
                isMoving = true;
            } else if (inputComponent.keys.S.isDown && inputComponent.keys.D.isDown) {
                this.handleMovementRightDown(velocityComponent, Constants.MOVEMENT_SPEED);
                isMoving = true;
            } else {
                if (inputComponent.keys.A.isDown) {
                    this.handleMovementLeft(velocityComponent, Constants.MOVEMENT_SPEED);
                    isMoving = true;
                } else if (inputComponent.keys.D.isDown) {
                    this.handleMovementRight(velocityComponent, Constants.MOVEMENT_SPEED);
                    isMoving = true;
                } else {
                    velocityComponent.velocityX = 0;
                }

                if (inputComponent.keys.W.isDown) {
                    this.handleMovementUp(velocityComponent, Constants.MOVEMENT_SPEED);
                    isMoving = true;
                } else if (inputComponent.keys.S.isDown) {
                    this.handleMovementDown(velocityComponent, Constants.MOVEMENT_SPEED);
                    isMoving = true;
                } else {
                    velocityComponent.velocityY = 0;
                }
            }

            if (!isMoving) {
                spriteComponent.sprite.anims.stop();
            }


            if (isMoving && !this.isStepSoundPlaying) {
                this.isStepSoundPlaying = true;
                this.scene.events.emit(SoundEvents.STEPS);
            } else if (!isMoving && this.isStepSoundPlaying) {
                this.isStepSoundPlaying = false;
                this.scene.events.emit(SoundEvents.STEPS_STOP);
            }

            const sprite = spriteComponent.sprite;
            sprite.setVelocity(velocityComponent.velocityX, velocityComponent.velocityY);

            positionComponent.x = sprite.x;
            positionComponent.y = sprite.y;
        }
    }

    /**
     * Helper methods for specific movement directions
     */
    private handleMovementLeftUp(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = -speed;
        velocity.velocityY = -speed * Constants.DIAGONAL_SLOWDOWN;
    }

    private handleMovementRightUp(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = speed;
        velocity.velocityY = -speed * Constants.DIAGONAL_SLOWDOWN;
    }

    private handleMovementLeftDown(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = -speed ;
        velocity.velocityY = speed * Constants.DIAGONAL_SLOWDOWN;
    }

    private handleMovementRightDown(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = speed;
        velocity.velocityY = speed * Constants.DIAGONAL_SLOWDOWN;
    }

    private handleMovementLeft(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = -speed;
    }

    private handleMovementRight(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = speed;
    }

    private handleMovementUp(velocity: VelocityComponent, speed: number): void {
        velocity.velocityY = -speed;
    }

    private handleMovementDown(velocity: VelocityComponent, speed: number): void {
        velocity.velocityY = speed;
    }
}