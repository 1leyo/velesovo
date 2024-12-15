import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";

/**
 * A system that handles player movement based on input and updates the entity's position and velocity.
 * The movement is controlled by the player's keyboard input (W, A, S, D keys).
 */
export class PlayerMovementSystem {
    private entityManager: EntityManager;

    /**
     * Creates an instance of the `PlayerMovementSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     */
    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Updates the movement of all valid entities.
     * A valid entity must have 'Position', 'Velocity', 'Input', and 'Sprite' components.
     * The entity's velocity is updated based on input keys, and its position is updated accordingly.
     */
    update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents(["Position", "Velocity", "Input", "Sprite"]);

        for (const entity of validEntities) {
            const positionComponent = entity.components.get("Position") as PositionComponent;
            const velocityComponent = entity.components.get("Velocity") as VelocityComponent;
            const inputComponent = entity.components.get("Input") as InputComponent;
            const spriteComponent = entity.components.get("Sprite") as SpriteComponent;

            const speed = 5;
            let isMoving = false;

            if (inputComponent.keys.W.isDown && inputComponent.keys.A.isDown) {
                this.handleMovementLeftUp(velocityComponent, speed);
                isMoving = true;
            } else if (inputComponent.keys.W.isDown && inputComponent.keys.D.isDown) {
                this.handleMovementRightUp(velocityComponent, speed);
                isMoving = true;
            } else if (inputComponent.keys.S.isDown && inputComponent.keys.A.isDown) {
                this.handleMovementLeftDown(velocityComponent, speed);
                isMoving = true;
            } else if (inputComponent.keys.S.isDown && inputComponent.keys.D.isDown) {
                this.handleMovementRightDown(velocityComponent, speed);
                isMoving = true;
            } else {
                if (inputComponent.keys.A.isDown) {
                    this.handleMovementLeft(velocityComponent, speed);
                    isMoving = true;
                } else if (inputComponent.keys.D.isDown) {
                    this.handleMovementRight(velocityComponent, speed);
                    isMoving = true;
                } else {
                    velocityComponent.velocityX = 0;
                }

                if (inputComponent.keys.W.isDown) {
                    this.handleMovementUp(velocityComponent, speed);
                    isMoving = true;
                } else if (inputComponent.keys.S.isDown) {
                    this.handleMovementDown(velocityComponent, speed);
                    isMoving = true;
                } else {
                    velocityComponent.velocityY = 0;
                }
            }

            if (!isMoving) {
                spriteComponent.sprite.anims.stop();
            }

            const sprite = spriteComponent.sprite;
            sprite.setVelocity(velocityComponent.velocityX, velocityComponent.velocityY);

            positionComponent.x += velocityComponent.velocityX;
            positionComponent.y += velocityComponent.velocityY;
        }
    }

    /**
     * Helper methods for specific movement directions
     */
    private handleMovementLeftUp(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = -speed;
        velocity.velocityY = -speed * 0.5;
    }

    private handleMovementRightUp(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = speed;
        velocity.velocityY = -speed * 0.5;
    }

    private handleMovementLeftDown(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = -speed ;
        velocity.velocityY = speed * 0.5;
    }

    private handleMovementRightDown(velocity: VelocityComponent, speed: number): void {
        velocity.velocityX = speed;
        velocity.velocityY = speed * 0.5;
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