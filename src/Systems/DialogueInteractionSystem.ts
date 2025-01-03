import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { DialogueInteractionComponent } from "../Components/DialogueInteractionComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";
import { Entity } from "../Entity/Entity.ts";

export class DialogueInteractionSystem {
    private entityManager: EntityManager;
    private isDialogueInteractionActive: boolean;

    private npcEntities: Entity[];
    private playerEntity: Entity;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
        this.isDialogueInteractionActive = false;
        this.initializeEntityReferences();
    }

    public update(): void {
        const playerSpriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!playerSpriteComponent) { throw new Error("Player sprite does not exist!"); }

        const playerInputComponent = this.playerEntity.components.get(ComponentID.INPUT) as InputComponent | undefined;
        if(!playerInputComponent) { throw new Error("Player input component does not exist!"); }

        const eKey = playerInputComponent.keys["E"];
        if(!eKey) { throw new Error("Player input not properly initialized"); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        for(const entity of this.npcEntities) {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            const dialogueComponent = entity.components.get(ComponentID.DIALOGUE) as DialogueInteractionComponent | undefined;

            if(!spriteComponent) { throw new Error("Sprite component not found"); }
            if(!dialogueComponent) { throw new Error("Dialogue component not found"); }

            if(this.isClose(spriteComponent, playerSpriteComponent) && !this.isDialogueInteractionActive) {
                //TODO: Interaktion behandeln

                this.showDialogueContent(dialogueComponent.dialogueInteractions);
            } else if(this.isClose(spriteComponent, playerSpriteComponent) && this.isDialogueInteractionActive) {
                //TODO: Interface wegschalten
                console.log("TODO...")

                this.isDialogueInteractionCompleted(dialogueComponent.dialogueInteractions);

                this.isDialogueInteractionActive = false;
            }
        }
    }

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
            ComponentID.DIALOGUE
        ]);
    }

    private isClose(sprite1: SpriteComponent, sprite2: SpriteComponent): boolean {
        const distance = Phaser.Math.Distance.Between(sprite1.sprite.x, sprite1.sprite.y, sprite2.sprite.x, sprite2.sprite.y);

        return distance < Constants.INTERACTION_DISTANCE;
    }

    private isDialogueInteractionCompleted(dialogueInteractions: DialogueInteraction[]): void {
        for(const dialogue of dialogueInteractions) {
            if(!dialogue.isCompleted) {
                dialogue.isCompleted = true;
                return;
            }
        }
    }

    private showDialogueContent(dialogueInteractions: DialogueInteraction[]): void {
        for(const dialogue of dialogueInteractions) {
            if(!dialogue.isCompleted) {
                console.log("Dialogue start...");
                console.log(dialogue.content);
                this.isDialogueInteractionActive = true;
                return;
            }
        }
    }

    public npcNearby(): boolean {
        const playerSpriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!playerSpriteComponent) { throw new Error("Player SpriteComponent not found!"); }

        for(const entity of this.npcEntities) {
            const npcSpriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            if(!npcSpriteComponent) { throw new Error("NPC SpriteComponent not found!"); }

            if(this.isClose(playerSpriteComponent, npcSpriteComponent)) { return true; }
        }

        return false;
    }
}

