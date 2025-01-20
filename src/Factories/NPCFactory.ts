import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { DialogueInteractionComponent } from "../Components/DialogueInteractionComponent.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";
import npcPositions from "../JSON/npc_positions.json";
import npcDialogueInteractions from "../JSON/npc_DialogueInteractions.json";
import npcQuests from "../JSON/npc_quests.json";
import { DialogueInteractionCondition } from "../Data/DialogueInteractionCondition.ts";
import { DialogueInteractionReward } from "../Data/DialogueInteractionReward.ts";
import { ImageComponent } from "../Components/ImageComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { Factory } from "./Factory.ts";
import { Quest } from "../Data/Quest.ts";
import { CollectibleData } from "../Data/CollectibleData.ts";
import Image = Phaser.GameObjects.Image;
import { QuestComponent } from "../Components/QuestComponent.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";

/**
 * Factory class for creating NPC entities in the game.
 * This class handles the instantiation of NPC entities and their associated components.
 */
export class NPCFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Scene;

    /**
     * Creates an instance of the NPCFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where NPC entities will be created.
     */
    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Creates all NPC entities defined in the JSON configuration file.
     * This method iterates over the predefined NPC positions and initializes them in the game.
     */
    public create(): void {
        npcPositions.npcs.forEach(npc => {
            this.makeNPC(npc.x, npc.y, npc.type, npc.closeup);
        });
    }

    /**
     * Creates a single NPC entity with a sprite and associated components.
     *
     * @param {number} x - The x-coordinate of the NPC.
     * @param {number} y - The y-coordinate of the NPC.
     * @param {string} assetKey - The key of the sprite asset for the NPC.
     * @param {string} closeUpAssetKey - The key of the closeup image used when interacting.
     * @returns {string} - The unique ID of the created NPC entity.
     */
    private makeNPC(x: number, y: number, assetKey: string, closeUpAssetKey: string): string {
        const entityID = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);
        const interactions: DialogueInteraction[] = this.makeInteractions(assetKey);
        const image = this.makeCloseUpImage(closeUpAssetKey);
        const quests = this.makeQuests(assetKey);

        if(!quests) { throw new Error("Quests not found."); }

        if(assetKey == "npc_milas_mother") {
            sprite.setScale(0.08, 0.08);
            sprite.setAlpha(0);
        } else {
            sprite.setScale(0.05, 0.05);
        }
        sprite.setFixedRotation();
        sprite.setStatic(true);

        this.entityManager.addComponent(entityID, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(entityID, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(entityID, ComponentID.DIALOGUE, new DialogueInteractionComponent(interactions));
        this.entityManager.addComponent(entityID, ComponentID.IMAGE, new ImageComponent(image));
        this.entityManager.addComponent(entityID, ComponentID.QUEST, new QuestComponent(quests));
        this.entityManager.addComponent(entityID, ComponentID.ACTION_PROMPT, new ActionPromptComponent("actionPrompt", sprite.x, sprite.y, 60));

        return entityID;
    }

    /**
     * Creates dialogue interactions for a given NPC type based on the JSON configuration.
     *
     * @param {string} assetKey - The asset key identifying the NPC type.
     * @returns {DialogueInteraction[]} - An array of DialogueInteraction objects for the NPC.
     */
    private makeInteractions(assetKey: string): DialogueInteraction[] {
        const interactions: DialogueInteraction[] = [];

        npcDialogueInteractions.npcs.forEach((npc) => {
            if(npc.type === assetKey) {
                npc.interactions.forEach((interaction) => {
                    const interactionContent = interaction.content;
                    const interactionIsCompleted = interaction.isCompleted;
                    let interactionCondition: DialogueInteractionCondition | null;
                    let interactionReward: DialogueInteractionReward | null;

                    if(interaction.condition) {
                        const key = interaction.condition.collectibleKey;
                        const amount = interaction.condition.amountNeeded;
                        const rejectionMessage = interaction.condition.rejectionMessage;

                        interactionCondition = new DialogueInteractionCondition(key, amount, rejectionMessage);
                    } else {
                        interactionCondition = null;
                    }

                    if(interaction.reward) {
                        const key = interaction.reward.rewardKey;
                        const amount = interaction.reward.amount;

                        interactionReward = new DialogueInteractionReward(key, amount);
                    } else {
                        interactionReward = null;
                    }

                    const newInteraction = new DialogueInteraction(
                        interactionContent,
                        interactionIsCompleted,
                        interactionCondition,
                        interactionReward
                    );

                    interactions.push(newInteraction);
                });
            }
        });

        return interactions;
    }

    /**
     * Creates a close-up image for an NPC interaction.
     * The image is hidden by default.
     *
     * @param {string} closeUpAssetKey - The asset key of the close-up image.
     * @returns {Image} - A Phaser image object for the close-up.
     */
    private makeCloseUpImage(closeUpAssetKey: string): Image {
        const image = this.scene.add.image(
            Constants.SPAWN_COORDINATES.X,
            Constants.SPAWN_COORDINATES.Y,
            closeUpAssetKey
        );

        image.setVisible(false);
        image.setOrigin(0.5, 0.5);

        return image;
    }

    /**
     * Retrieves quest-data from JSON and returns it as a proper quest-object
     * based on the specified key.
     *
     * @param {string} assetKey - The key used to identify the NPC
     */
    private makeQuests(assetKey: string): Quest | undefined {
        let quest: Quest | undefined = undefined;

        npcQuests.npcs.forEach(npc => {
            if(npc.type === assetKey) {
                const requiredItems: CollectibleData[] = [];
                const rewardItems: CollectibleData[] = [];

                npc.collectiblesRequired.forEach(collectible => {
                    const itemKey = collectible.itemKey;
                    const amount = collectible.amount;

                    requiredItems.push(new CollectibleData(itemKey, amount));
                });

                npc.reward.forEach((reward) => {
                    const itemKey = reward.itemKey;
                    const amount = reward.amount;

                    rewardItems.push(new CollectibleData(itemKey, amount));
                });

                quest = new Quest(requiredItems, rewardItems);
            }
        });

        return quest;
    }
}