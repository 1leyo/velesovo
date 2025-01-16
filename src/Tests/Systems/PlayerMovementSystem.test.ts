import { beforeEach, describe, expect, it, vi } from "vitest";
import { EntityManager } from "../../Entity/EntityManager.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";
import { VelocityComponent } from "../../Components/VelocityComponent.ts";
import { PlayerMovementSystem } from "../../Systems/PlayerMovementSystem.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { Component } from "../../Components/Component.ts";
import { Constants } from "../../Constants/Constants.ts";
import { SoundEvents } from "../../Constants/SoundEvents.ts";

class MockScene {
    events = {
        emit: vi.fn()
    };
}

class MockSprite {
    setFlipX = vi.fn();
    anims = {
        play: vi.fn(),
        stop: vi.fn()
    };
    texture = {
        key: "mock_key"
    };
    setVelocity = vi.fn();
}

class MockInputComponent implements Component {
    keys = {
        W: {
            isDown: false
        },
        A: {
            isDown: false
        },
        S: {
            isDown: false
        },
        D: {
            isDown: false
        },
    };
}

describe("system class PlayerMovementSystem", () => {
    let entityManager: EntityManager;
    let system: PlayerMovementSystem;
    let scene: MockScene;

    const sprite = new MockSprite();
    const spriteComponent = new SpriteComponent(sprite as never);
    let positionComponent: PositionComponent;
    let velocityComponent: VelocityComponent;
    let mockInput: MockInputComponent;

    beforeEach(() => {
        entityManager = new EntityManager();
        scene = new MockScene();
        system = new PlayerMovementSystem(entityManager, scene as never);

        positionComponent = new PositionComponent(20, 49);
        velocityComponent = new VelocityComponent(0, 0);
        mockInput = new MockInputComponent();

        const id = entityManager.addEntity();
        entityManager.addComponent(id, ComponentID.SPRITE, spriteComponent);
        entityManager.addComponent(id, ComponentID.POSITION, positionComponent);
        entityManager.addComponent(id, ComponentID.VELOCITY, velocityComponent);
        entityManager.addComponent(id, ComponentID.INPUT, mockInput);
    });

    it("Should move up when key 'W' is pressed.", () => {
        mockInput.keys.W.isDown = true;

        system.update();

        expect(velocityComponent.velocityY).toBe(-Constants.MOVEMENT_SPEED);
    });

    it("Should move down when key 'S' is pressed.", () => {
        mockInput.keys.S.isDown = true;

        system.update();

        expect(velocityComponent.velocityY).toBe(Constants.MOVEMENT_SPEED);
    });

    it("Should move right when key 'D' is pressed.", () => {
        mockInput.keys.D.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(Constants.MOVEMENT_SPEED);
    });

    it("Should move left when key 'A' is pressed.", () => {
        mockInput.keys.A.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(-Constants.MOVEMENT_SPEED);
    });

    it("Should move up-left when key 'A' and 'W' is pressed.", () => {
        mockInput.keys.A.isDown = true;
        mockInput.keys.W.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(-Constants.MOVEMENT_SPEED);
        expect(velocityComponent.velocityY).toBe(-Constants.MOVEMENT_SPEED * Constants.DIAGONAL_SLOWDOWN);
    });

    it("Should move up-right when key 'D' and 'W' is pressed.", () => {
        mockInput.keys.D.isDown = true;
        mockInput.keys.W.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(Constants.MOVEMENT_SPEED);
        expect(velocityComponent.velocityY).toBe(-Constants.MOVEMENT_SPEED * Constants.DIAGONAL_SLOWDOWN);
    });

    it("Should move down-left when key 'A' and 'S' is pressed.", () => {
        mockInput.keys.S.isDown = true;
        mockInput.keys.A.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(-Constants.MOVEMENT_SPEED);
        expect(velocityComponent.velocityY).toBe(Constants.MOVEMENT_SPEED * Constants.DIAGONAL_SLOWDOWN);
    });

    it("Should move down-right when key 'D' and 'S' is pressed.", () => {
        mockInput.keys.S.isDown = true;
        mockInput.keys.D.isDown = true;

        system.update();

        expect(velocityComponent.velocityX).toBe(Constants.MOVEMENT_SPEED);
        expect(velocityComponent.velocityY).toBe(Constants.MOVEMENT_SPEED * Constants.DIAGONAL_SLOWDOWN);
    });

    it("Should emit 'SoundEvents.STEPS' when moving.", () => {
        mockInput.keys.S.isDown = true;
        mockInput.keys.D.isDown = true;

        system.update();

        expect(scene.events.emit).toHaveBeenCalledWith(SoundEvents.STEPS);
    });

    it("Should emit 'SoundEvents.STEPS_STOP' when not moving and step sound is currently playing.", () => {
        system["isStepSoundPlaying"] = true;

        system.update();

        expect(scene.events.emit).toHaveBeenCalledWith(SoundEvents.STEPS_STOP);
    });

    it("Should synchronize velocities with the entities sprite.", () => {
        system.update();

        expect(sprite.setVelocity).toHaveBeenCalledWith(0, 0);

        system.update();

        mockInput.keys.D.isDown = true;
        expect(sprite.setVelocity).toHaveBeenCalledWith(Constants.MOVEMENT_SPEED, 0);
    });
});