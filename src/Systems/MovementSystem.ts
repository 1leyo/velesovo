import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";

export class MovementSystem {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents(["Position", "Velocity", "Input"]);

        for(const entity of validEntities) {
            const position = entity.components.get("Position") as PositionComponent;
            const velocity = entity.components.get("Velocity") as VelocityComponent;
            const input = entity.components.get("Input") as InputComponent;

            const speed = 4;

            velocity.velocityX = 0;
            velocity.velocityY = 0;

            if(input.keys.W.isDown) {
                velocity.velocityY = -speed;
            }

            if (input.keys.S.isDown) {
                velocity.velocityY = speed;
            }

            if (input.keys.A.isDown) {
                velocity.velocityX = -speed;
            }

            if (input.keys.D.isDown) {
                velocity.velocityX = speed;
            }

            position.x += velocity.velocityX;
            position.y += velocity.velocityY;
        }
    }
}