import { beforeEach, describe, expect, it, vi } from "vitest";
import { PositionComponent } from "../../Components/PositionComponent.ts";
import { VelocityComponent } from "../../Components/VelocityComponent.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { PlayerAnimationSystem } from "../../Systems/PlayerAnimationSystem.ts";

class MockSprite {
    setFlipX = vi.fn();
    anims = {
        play: vi.fn(),
        stop: vi.fn()
    };
    texture = {
        key: "mock_key"
    };
}

describe("Testing: system class PlayerAnimationSystem", () => {
    let entityManager: EntityManager;
    let system: PlayerAnimationSystem;
    const sprite = new MockSprite();
    const spriteComponent = new SpriteComponent(sprite as never);
    const positionComponent = new PositionComponent(20, 49);
    const velocityComponent = new VelocityComponent(0, 0);


    beforeEach(() => {
        entityManager = new EntityManager();
        system = new PlayerAnimationSystem(entityManager);
        const playerID = entityManager.addEntity();

        entityManager.addComponent(playerID, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(playerID, ComponentID.POSITION, positionComponent);
        entityManager.addComponent(playerID, ComponentID.VELOCITY, velocityComponent);
    });

    it("Should stop playing animations when velocities are 0.", () => {
        const sprite = spriteComponent.sprite;

        velocityComponent.velocityX = 0;
        velocityComponent.velocityY = 0;

        system.update();

        expect(sprite.anims.stop).toHaveBeenCalled();
    });

    it("Should play correct animation when provided with positive X velocity.", () => {
        const sprite = spriteComponent.sprite;

        velocityComponent.velocityX = 50;
        velocityComponent.velocityY = 0;

        system.update();

        expect(sprite.anims.play).toHaveBeenCalledWith("side", true);
        expect(sprite.setFlipX).toHaveBeenCalledWith(false);
    });

    it("Should play correct animation when provided with negative X velocity.", () => {
        const sprite = spriteComponent.sprite;

        velocityComponent.velocityX = -50;
        velocityComponent.velocityY = 0;

        system.update();

        expect(sprite.anims.play).toHaveBeenCalledWith("side", true);
        expect(sprite.setFlipX).toHaveBeenCalledWith(true);
    });

    it("Should play correct animation when provided with positive Y velocity.", () => {
        const sprite = spriteComponent.sprite;

        velocityComponent.velocityX = 0;
        velocityComponent.velocityY = 50;

        system.update();

        expect(sprite.anims.play).toHaveBeenCalledWith("front", true);
        expect(sprite.setFlipX).toHaveBeenCalledWith(false);
    });

    it("Should play correct animation when provided with negative Y velocity.", () => {
        const sprite = spriteComponent.sprite;

        velocityComponent.velocityX = 0;
        velocityComponent.velocityY = -50;

        system.update();

        expect(sprite.anims.play).toHaveBeenCalledWith("back", true);
        expect(sprite.setFlipX).toHaveBeenCalledWith(false);
    });
});