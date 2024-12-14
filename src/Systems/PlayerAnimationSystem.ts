import { EntityManager } from "../Entity/EntityManager.ts";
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
            const velocity = entity.components.get("Velocity") as VelocityComponent | undefined;
            const sprite = entity.components.get("Sprite") as SpriteComponent | undefined;

            if(velocity && sprite) {
                this.updateAnimation(sprite, velocity)
            }
        });
    }

    private updateAnimation(spriteComponent: SpriteComponent, velocity: VelocityComponent): void {
        const sprite = spriteComponent.sprite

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