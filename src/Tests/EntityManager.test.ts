import { describe, it, expect, beforeEach } from "vitest";
import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { Component } from "../Components/Component.ts";
import { ComponentID } from "../Constants/ComponentID.ts";

class MockComponent implements Component {
    public value: number;

    constructor(value: number) {
        this.value = value;
    }
}

const MOCK_COMPONENT_ID = "MockComponent" as ComponentID;

describe("Testing: class EntityManager", () => {
    let entityManager: EntityManager;

    beforeEach(() => {
        entityManager = new EntityManager();
    });

    it("Should create a new entity and return its ID", () => {
        const id = entityManager.addEntity();
        const entity = entityManager.getEntity(id);

        expect(id).toBeDefined();
        expect(entity).toBeInstanceOf(Entity);
    });

    it("Should add a component to an existing entity", () => {
        const entityID = entityManager.addEntity();
        const mockComponent = new MockComponent(42);

        entityManager.addComponent(entityID, MOCK_COMPONENT_ID, mockComponent);

        const retrievedComponent = entityManager.getComponent<MockComponent>(entityID, MOCK_COMPONENT_ID);
        expect(retrievedComponent).toBeInstanceOf(MockComponent);
        expect(retrievedComponent?.value).toBe(42);
    });

    it("Should return undefined for a non-existent component", () => {
        const entityID = entityManager.addEntity();
        const retrievedComponent = entityManager.getComponent<MockComponent>(entityID, MOCK_COMPONENT_ID);

        expect(retrievedComponent).toBeUndefined();
    });

    it("Should retrieve an entity by its ID", () => {
        const entityID = entityManager.addEntity();
        const retrievedEntity = entityManager.getEntity(entityID);

        expect(retrievedEntity).toBeInstanceOf(Entity);
        expect(retrievedEntity?.id).toBe(entityID);
    });

    it("Should find entities containing a specific component", () => {
        const entityID1 = entityManager.addEntity();
        entityManager.addEntity();
        const mockComponent = new MockComponent(27);

        entityManager.addComponent(entityID1, MOCK_COMPONENT_ID, mockComponent);

        const entitiesWithComponent = entityManager.getEntitiesWithComponent(MOCK_COMPONENT_ID);
        expect(entitiesWithComponent).toHaveLength(1);
        expect(entitiesWithComponent[0].id).toBe(entityID1);
    });

    it("Should find entities containing all specific components", () => {
       const entityID1 = entityManager.addEntity();
       entityManager.addEntity();

       const MOCK_2_COMPONENT = "Mock2" as ComponentID;
       const mockComponent1 = new MockComponent(45);
       const mockComponent2 = new MockComponent(86);

       entityManager.addComponent(entityID1, MOCK_COMPONENT_ID, mockComponent1);
       entityManager.addComponent(entityID1, MOCK_2_COMPONENT, mockComponent2);

       const entitiesWithComponents = entityManager.getEntitiesWithComponents([
           MOCK_COMPONENT_ID,
           MOCK_2_COMPONENT
       ]);

        expect(entitiesWithComponents).toHaveLength(1);
        expect(entitiesWithComponents[0].id).toBe(entityID1);
    });

    it("Should return an empty array if no entities have specified components", () => {
        const MOCK_ID = "NonExistingComponent" as ComponentID;
        const entitiesWithComponents = entityManager.getEntitiesWithComponents([MOCK_ID]);

        expect(entitiesWithComponents).toHaveLength(0);
    });
});