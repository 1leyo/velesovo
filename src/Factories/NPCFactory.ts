import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import npcPositions from "../JSON/npc_positions.json";
import { DialogueInteractionComponent } from "../Components/DialogueInteractionComponent.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";

/**
 * Factory class for creating NPC entities in the game.
 * This class handles the instantiation of NPC entities and their associated components.
 */
export class NPCFactory {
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
            this.createNPC(npc.x, npc.y, npc.type);
        });
    }

    /**
     * Creates a single NPC entity with a sprite and associated components.
     *
     * @param {number} x - The x-coordinate of the NPC.
     * @param {number} y - The y-coordinate of the NPC.
     * @param {string} assetKey - The key of the sprite asset for the NPC.
     * @returns {string} - The unique ID of the created NPC entity.
     */
    private createNPC(x: number, y: number, assetKey: string): string {
        const npcEntity = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);
        const interactions: DialogueInteraction[] = this.makeInteractions();

        sprite.setScale(0.05, 0.05);
        sprite.setFixedRotation();
        sprite.setStatic(true);

        this.entityManager.addComponent(npcEntity, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(npcEntity, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(npcEntity, ComponentID.DIALOGUE, new DialogueInteractionComponent(interactions))

        return npcEntity;
    }

    private makeInteractions(): DialogueInteraction[] {
        //TODO: Interaktionen befüllen?
        return [];
    }
}