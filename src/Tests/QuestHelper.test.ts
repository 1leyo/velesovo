import { beforeEach, describe, expect, vi, it } from "vitest";
import { EntityManager } from "../Entity/EntityManager.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import Phaser from "phaser";
import Sprite = Phaser.Physics.Matter.Sprite;
import { Quest } from "../Data/Quest.ts";
import { CollectibleData } from "../Data/CollectibleData.ts";
import { QuestComponent } from "../Components/QuestComponent.ts";
import { QuestHelper } from "../Helper/QuestHelper.ts";

vi.mock("phaser", () => {
    class MockSprite {
        texture = { key: VALID_NPC_KEY };
    }

    return {
        default: {
            Physics: {
                Matter: {
                    Sprite: MockSprite,
                },
            },
        }
    };
});

let entityManager: EntityManager;
let questHelper: QuestHelper;

const VALID_NPC_KEY = "npc_fisher";

function makeMockNPCEntity(): string {
    const entityID = entityManager.addEntity();

    // @ts-expect-error("Constructor structure")
    const sprite = new Sprite();
    const spriteComponent = new SpriteComponent(sprite);

    const requiredItems = [new CollectibleData("collectible_waterbucket", 1)];
    const rewardItems = [new CollectibleData("collectible_skull", 1)];

    const quest = new Quest(requiredItems, rewardItems);
    const questComponent = new QuestComponent(quest);

    entityManager.addComponent(entityID, ComponentID.SPRITE, spriteComponent);
    entityManager.addComponent(entityID, ComponentID.QUEST, questComponent);

    return entityID;
}

describe("Testing: class QuestHelper", () => {
    beforeEach(() => {
        entityManager = new EntityManager();
        questHelper = new QuestHelper(entityManager);
    });

    it("Should return a valid quest-object for a specified key", () => {
        makeMockNPCEntity();

        const quest = questHelper.getQuestData(VALID_NPC_KEY);

        expect(quest).toBeDefined();
    });
});