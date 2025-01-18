import { beforeEach, describe, expect, it } from "vitest";
import { EntityManager } from "../Entity/EntityManager.ts";
import { Entity } from "../Entity/Entity.ts";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Key = Phaser.Input.Keyboard.Key;
import { PlayerHelper } from "../Helper/PlayerHelper.ts";

let entityManager: EntityManager;
let player: Entity;
let helper: PlayerHelper;

const INPUT_KEYS_MOCK = "mock" as unknown as { [p: string] :Key};

function makePlayerEntity(): Entity {
    const playerID = entityManager.addEntity();

    const positionComponent = new PositionComponent(520, 238);
    const inputComponent = new InputComponent(INPUT_KEYS_MOCK);

    entityManager.addComponent(playerID, ComponentID.POSITION, positionComponent);
    entityManager.addComponent(playerID, ComponentID.INPUT, inputComponent);

    return entityManager.getEntity(playerID)!;
}

describe("Testing: class PlayerHelper", () => {
    beforeEach(() => {
        entityManager = new EntityManager();
        player = makePlayerEntity();
        helper = new PlayerHelper(entityManager);
    });

    it("Should return the players correct position.", () => {
        const position = helper.getCurrentPlayerPosition();

        expect(position.x).toBe(520);
        expect(position.y).toBe(238);
    });

    it("Should return the correct player entity.", () => {
        const playerRetrieved = helper.getPlayerEntity();

        expect(playerRetrieved).toStrictEqual(player);
    });
});