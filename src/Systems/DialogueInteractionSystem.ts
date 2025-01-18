import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { DialogueInteractionComponent } from "../Components/DialogueInteractionComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";
import { Entity } from "../Entity/Entity.ts";
import { DialogueInteractionCondition } from "../Data/DialogueInteractionCondition.ts";
import { InventoryHelper } from "../Helper/InventoryHelper.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { DialogueInteractionReward } from "../Data/DialogueInteractionReward.ts";
import { CollectibleComponent } from "../Components/CollectibleComponent.ts";
import { VisibilityComponent } from "../Components/VisibilityComponent.ts";
import { CollectibleTypeComponent } from "../Components/CollectibleTypeComponent.ts";
import { CollectibleType } from "../Constants/CollectibleType.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";
import { ImageComponent } from "../Components/ImageComponent.ts";
import { SoundEvents } from "../Constants/SoundEvents.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { ActionPromptSystem } from "./ActionPromptSystem.ts";
import Image = Phaser.GameObjects.Image;

/**
 * A system that handles dialogue interactions between the player and NPCs.
 * This includes managing interaction conditions, rewards, and the display of dialogue.
 */
export class DialogueInteractionSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private isDialogueInteractionActive: boolean;

    private npcEntities: Entity[];
    private playerEntity: Entity;

    private inventoryHelper: InventoryHelper;

    private actionPromptSystem: ActionPromptSystem;

    /**
     * Creates an instance of the `DialogueInteractionSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The Phaser scene where dialogue interactions will occur.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.isDialogueInteractionActive = false;
        this.scene = scene;
    }

    public create(): void {
        this.initializeEntityReferences();
        this.initializeInventoryHelper();
        this.initializeActionPrompt();
    }

    /**
     * Updates dialogue interactions, allowing the player to interact with NPCs nearby.
     * If an interaction is initiated, it checks conditions, applies rewards, and updates the dialogue state.
     */
    public update(): void {
        const playerSpriteComponent = this.playerEntity.components.get(
            ComponentID.SPRITE
        ) as SpriteComponent | undefined;
        if(!playerSpriteComponent) { throw new Error("Player sprite does not exist!"); }

        const playerInputComponent = this.playerEntity.components.get(ComponentID.INPUT) as InputComponent | undefined;
        if(!playerInputComponent) { throw new Error("Player input component does not exist!"); }

        const eKey = playerInputComponent.keys["E"];
        if(!eKey) { throw new Error("Player input not properly initialized"); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        for(const entity of this.npcEntities) {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            const dialogueComponent = entity.components.get(
                ComponentID.DIALOGUE
            ) as DialogueInteractionComponent | undefined;

            const imageComponent = entity.components.get(ComponentID.IMAGE) as ImageComponent | undefined;

            if(!spriteComponent) { throw new Error("Sprite component not found"); }
            if(!dialogueComponent) { throw new Error("Dialogue component not found"); }
            if(!imageComponent) { throw new Error("Image component not found"); }

            if(this.isClose(spriteComponent, playerSpriteComponent) && !this.isDialogueInteractionActive) {
                this.showDialogue(
                    dialogueComponent.dialogueInteractions,
                    imageComponent.image,
                    spriteComponent.spriteKey
                );
            } else if(this.isClose(spriteComponent, playerSpriteComponent) && this.isDialogueInteractionActive) {
                const currentInteraction = this.getCurrentInteraction(dialogueComponent.dialogueInteractions);
                if(!currentInteraction) { throw new Error("No interaction found."); }

                const metCondition = this.checkCondition(currentInteraction.condition);

                if(metCondition &&  currentInteraction.reward == null) {
                    this.setDialogueInteractionCompleted(dialogueComponent.dialogueInteractions);
                }

                if(metCondition && currentInteraction.condition) {
                    this.scene.events.emit(GUIEvents.RESET_QUESTDISPLAY);
                    this.scene.events.emit(GUIEvents.PROMPT_OFF, entity.id);
                    this.scene.events.emit(GUIEvents.PROMPT_DELETE, entity.id);
                    this.removeConditionItemsFromInventory(currentInteraction.condition);
                }

                if(metCondition && currentInteraction.reward) {
                    this.moveRewardToInventory(currentInteraction.reward);
                    this.scene.events.emit(GUIEvents.RESET_QUESTDISPLAY);
                    this.scene.events.emit(GUIEvents.PROMPT_OFF, entity.id);
                    this.scene.events.emit(GUIEvents.PROMPT_DELETE, entity.id);
                    this.setDialogueInteractionCompleted(dialogueComponent.dialogueInteractions);
                }

                this.isDialogueInteractionActive = false;

                this.scene.events.emit(GUIEvents.HIDE_TEXT);
                this.scene.events.emit(SoundEvents.DIALOGUE);
            }
        }
    }

    /**
     * Checks if the given condition for a dialogue interaction is met.
     *
     * @param {DialogueInteractionCondition | null} condition - The condition to be checked.
     * @returns {boolean} - `true` if the condition is met or if no condition exists, `false` otherwise.
     */
    private checkCondition(condition: DialogueInteractionCondition | null): boolean {
        if(condition === null) { return true; }
        const collectibleKey = condition.collectibleKey;
        const amountNeeded = condition.amountNeeded;

        const amountInInventory = this.inventoryHelper.getCollectibleCountByKey(collectibleKey);

        return amountInInventory >= amountNeeded;
    }

    /**
     * Initializes the inventory helper for the player.
     *
     * @throws {Error} - If the player's inventory component is not found.
     */
    private initializeInventoryHelper(): void {
        const inventoryComponent = this.playerEntity.components.get(
            ComponentID.INVENTORY
        ) as InventoryComponent | undefined;
        if(!inventoryComponent) { throw new Error("InventoryComponent not found"); }

        this.inventoryHelper = new InventoryHelper(inventoryComponent);
    }

    /**
     * Removes the items specified by the dialogue condition from the player's inventory.
     *
     * @param {DialogueInteractionCondition} condition - The condition defining which items to remove.
     */
    private removeConditionItemsFromInventory(condition: DialogueInteractionCondition): void {
        const amount = condition.amountNeeded;
        const type = condition.collectibleKey;

        this.inventoryHelper.removeEntitiesOfType(type, amount);
        this.scene.events.emit(GUIEvents.UPDATE_INVENTORY, type);
        this.scene.events.emit(GUIEvents.UPDATE_STATE_OF_QUESTS, type);
    }

    /**
     * Adds the reward specified by the dialogue interaction to the player's inventory.
     *
     * @param {DialogueInteractionReward} reward - The reward to be added to the player's inventory.
     * @throws {Error} - If the player's inventory component is not found.
     */
    private moveRewardToInventory(reward: DialogueInteractionReward): void {
        const inventoryComponent = this.playerEntity.components.get(
            ComponentID.INVENTORY
        ) as InventoryComponent | undefined;
        if(!inventoryComponent) { throw new Error("InventoryComponent not found"); }

        for(let i = 0; i < reward.amount; i++) {
            const rewardEntityID = this.entityManager.addEntity();
            const entity = this.entityManager.getEntity(rewardEntityID)!;

            const sprite = this.scene.matter.add.sprite(0, 0, reward.rewardKey);
            const spriteComponent = new SpriteComponent(sprite);
            this.scene.matter.world.remove(sprite);

            const collectibleComponent = new CollectibleComponent(true);
            const visibilityComponent = new VisibilityComponent(false);
            const typeComponent = new CollectibleTypeComponent(CollectibleType.POTION);

            this.entityManager.addComponent(rewardEntityID, ComponentID.COLLECTIBLE_TYPE, typeComponent);
            this.entityManager.addComponent(rewardEntityID, ComponentID.COLLECTIBLE, collectibleComponent);
            this.entityManager.addComponent(rewardEntityID, ComponentID.SPRITE, spriteComponent);
            this.entityManager.addComponent(rewardEntityID, ComponentID.VISIBILITY, visibilityComponent);

            inventoryComponent.inventory.set(rewardEntityID, entity);

            this.scene.events.emit(GUIEvents.ADD_REWARD_TO_INVENTORY, spriteComponent.spriteKey);
        }
    }

    /**
     * Initializes references to the player and NPC entities required for dialogue interactions.
     *
     * @throws {Error} - If the player entity does not exist or required components are missing.
     */
    private initializeEntityReferences(): void {
        this.playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.VELOCITY,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.INPUT
        ])[0];

        if(!this.playerEntity) { throw new Error("Player entity does not exist!"); }

        this.npcEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.DIALOGUE,
            ComponentID.ACTION_PROMPT
        ]);
    }

    /**
     * Initializes action prompt for NPC interactions.
     *
     * @throws {Error} - If the action prompt entity does not exist or required components are missing.
     */
    private initializeActionPrompt(): void {
        const actionPromptEntities = this.entityManager.getEntitiesWithComponent(ComponentID.ACTION_PROMPT);

        actionPromptEntities.forEach((entity: Entity) => {
            const actionPromptComponent = entity.components.get(
                ComponentID.ACTION_PROMPT
            ) as ActionPromptComponent | undefined;
            if(!actionPromptComponent) { throw new Error("ActionPrompt component does not exist."); }
        });

        this.actionPromptSystem = new ActionPromptSystem(this.entityManager, this.scene);
        this.actionPromptSystem.create();
    }

    /**
     * Checks if two entities are within a certain distance, indicating that interaction is possible.
     *
     * @param {SpriteComponent} sprite1 - The first entity's sprite component.
     * @param {SpriteComponent} sprite2 - The second entity's sprite component.
     * @returns {boolean} - `true` if the sprites are close enough to interact, `false` otherwise.
     *
     */
    private isClose(sprite1: SpriteComponent, sprite2: SpriteComponent): boolean {
        const x1 = sprite1.sprite.x;
        const y1 = sprite1.sprite.y;
        const x2 = sprite2.sprite.x;
        const y2 = sprite2.sprite.y;
        const distance = Phaser.Math.Distance.Between(x1, y1, x2, y2);

        return distance < Constants.INTERACTION_DISTANCE;
    }

    /**
     * Marks the current dialogue interaction as completed and progresses to the next one.
     *
     * @param {DialogueInteraction[]} dialogueInteractions - The list of dialogue interactions for an NPC.
     */
    private setDialogueInteractionCompleted (dialogueInteractions: DialogueInteraction[]): void {
        for(const dialogue of dialogueInteractions) {
            if(!dialogue.isCompleted) {
                dialogue.isCompleted = true;
                return;
            }
        }
    }

    /**
     * Displays the dialogue for the current interaction.
     * Emit sound when opened.
     * If the interaction's condition is not met, a rejection message is shown instead.
     *
     * @param {DialogueInteraction[]} dialogueInteractions - The list of dialogue interactions.
     * @param {Phaser.GameObjects.Image} closeUpImage - The image to display during the dialogue.
     * @param {string} spriteKey - The key of the sprite to display
     */
    private showDialogue(dialogueInteractions: DialogueInteraction[], closeUpImage: Image, spriteKey: string): void {
        for(const interaction of dialogueInteractions) {
            if(!interaction.isCompleted) {
                this.scene.events.emit(GUIEvents.SHOW_TEXT);
                this.scene.events.emit(GUIEvents.UPDATE_CLOSEUP, closeUpImage);

                const metCondition = this.checkCondition(interaction.condition);

                if(metCondition) {
                    this.scene.events.emit(GUIEvents.DISPLAY_TEXT, interaction.content);
                    this.scene.events.emit(GUIEvents.SET_QUESTDISPLAY, spriteKey);
                } else {
                    this.scene.events.emit(GUIEvents.DISPLAY_TEXT, interaction.condition?.rejectionMessage);
                }

                this.scene.events.emit(SoundEvents.DIALOGUE);

                this.isDialogueInteractionActive = true;
                return;
            }
        }
    }

    /**
     * Checks if any NPC is within interaction range of the player.
     *
     * @returns {boolean} - `true` if an NPC is nearby, `false` otherwise.
     * @throws {Error} - If the player's sprite component or any NPC's sprite component is not found.
     */
    public npcNearby(): boolean {
        const playerSpriteComponent = this.playerEntity.components.get(
            ComponentID.SPRITE
        ) as SpriteComponent | undefined;
        if(!playerSpriteComponent) { throw new Error("Player SpriteComponent not found!"); }

        for(const entity of this.npcEntities) {
            const npcSpriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!npcSpriteComponent) { throw new Error("NPC SpriteComponent not found!"); }

            if(this.isClose(playerSpriteComponent, npcSpriteComponent)) {
                this.scene.events.emit(GUIEvents.PROMPT_ON, (entity.id));
                return true;
            }
            this.scene.events.emit(GUIEvents.PROMPT_OFF, (entity.id));
        }
        return false;
    }

    /**
     * Retrieves the current dialogue interaction from the list.
     *
     * @param {DialogueInteraction[]} dialogueInteractions - The list of dialogue interactions.
     * @returns {DialogueInteraction | undefined} - The first incomplete interaction,
     * or `undefined` if all are completed.
     */
    private getCurrentInteraction(dialogueInteractions: DialogueInteraction[]): DialogueInteraction  | undefined {
        for(const dialogue of dialogueInteractions) {
            if(!dialogue.isCompleted) {
                return dialogue;
            }
        }
    }
}