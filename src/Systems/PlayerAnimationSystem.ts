import { EntityManager } from "../Entity/EntityManager.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";

export class PlayerAnimationSystem {
    private entityManager: EntityManager;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
    }

    public update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents(["Position", "Velocity", "Sprite"]);

        validEntities.forEach((entity) => {
            const position = entity.components.get("Position") as PositionComponent | undefined;
            const velocity = entity.components.get("Velocity") as VelocityComponent | undefined;
            const sprite = entity.components.get("Sprite") as SpriteComponent | undefined;

            if(position && velocity && sprite) {
                this.updateAnimation(sprite.sprite, velocity, position)
            }
        });
    }

    private updateAnimation(sprite: Phaser.Physics.Matter.Sprite, velocity: VelocityComponent, position: PositionComponent): void {
        sprite.setPosition(position.x, position.y);

        if (velocity.velocityX > 0) {
            sprite.anims.play("side", true);
            sprite.setFlipX(false);
        } else if (velocity.velocityX < 0) {
            sprite.anims.play("side", true);
            sprite.setFlipX(true);
        } else if (velocity.velocityY > 0) {
            sprite.anims.play("front", true);
            sprite.setFlipX(false);
        } else if (velocity.velocityY < 0) {
            sprite.anims.play("back", true);
            sprite.setFlipX(false);
        } else {
            sprite.anims.stop();
        }
    }
}