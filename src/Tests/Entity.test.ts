import { beforeEach, describe, expect, it } from "vitest";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { IDComponent } from "../Components/IDComponent.ts";
import { Entity } from "../Entity/Entity.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { ImageComponent } from "../Components/ImageComponent.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

const mockPosX = 450;
const mockPosY = 450;

const mockID = "test_id";

const positionComponent = new PositionComponent(mockPosX, mockPosY);
const idComponent = new IDComponent(mockID);

let entity: Entity;
const mockEntityID = "test_entity_id";

describe("Testing: class Entity", () => {
    beforeEach(() => {
        entity = new Entity(mockEntityID);

        entity.components.set(ComponentID.ID, idComponent);
        entity.components.set(ComponentID.POSITION, positionComponent);
    });

    it("Retrieved components should contain correct values.", () => {
        const retrievedPositionComponent = entity.getComponent<PositionComponent>(ComponentID.POSITION);
        const retrievedIDComponent = entity.getComponent<IDComponent>(ComponentID.ID);

        expect(retrievedIDComponent.id).toBe(mockID);
        expect(retrievedPositionComponent.x).toBe(mockPosX);
        expect(retrievedPositionComponent.y).toBe(mockPosY);
    });

    it("Retrieved components should be correctly typed.", () => {
        const retrievedPositionComponent = entity.getComponent<PositionComponent>(ComponentID.POSITION);
        const retrievedIDComponent = entity.getComponent<IDComponent>(ComponentID.ID);

        expect(retrievedIDComponent).toBeInstanceOf(IDComponent);
        expect(retrievedPositionComponent).toBeInstanceOf(PositionComponent);
    });

    it("Should throw error when trying to retrieve unavailable component.", () => {
        expect(() => {
            entity.getComponent<SpriteComponent>(ComponentID.SPRITE);
        }).toThrowError(ErrorMessage.GENERIC_COMPONENT_NOT_AVAILABLE);

        expect(() => {
            entity.getComponent<InputComponent>(ComponentID.INPUT);
        }).toThrowError(ErrorMessage.GENERIC_COMPONENT_NOT_AVAILABLE);

        expect(() => {
            entity.getComponent<ImageComponent>(ComponentID.IMAGE);
        }).toThrowError(ErrorMessage.GENERIC_COMPONENT_NOT_AVAILABLE);
    });
});
