import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { DialogueInteractionComponent } from "../Components/DialogueInteractionComponent.ts";
import { Constants } from "../Constants/Constants.ts";
import { DialogueInteraction } from "../Data/DialogueInteraction.ts";

export class DialogueInteractionSystem {
    private entityManager: EntityManager;
    private isDialogueInteractionActive: boolean;

    constructor(entityManager: EntityManager) {
        this.entityManager = entityManager;
        this.isDialogueInteractionActive = false;
    }

    public update(): void {
        const validEntities = this.entityManager.getEntitiesWithComponents([
            ComponentID.SPRITE,
            ComponentID.DIALOGUE
        ]);

        const playerEntity = this.entityManager.getEntitiesWithComponents([
            ComponentID.VELOCITY,
            ComponentID.POSITION,
            ComponentID.SPRITE,
            ComponentID.INPUT
        ])[0];

        if(!playerEntity) { throw new Error("Player entity does not exist!"); }

        const playerSpriteComponent = playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!playerSpriteComponent) { throw new Error("Player sprite does not exist!"); }

        const playerInputComponent = playerEntity.components.get(ComponentID.INPUT) as InputComponent | undefined;
        if(!playerInputComponent) { throw new Error("Player input component does not exist!"); }

        const eKey = playerInputComponent.keys["E"];
        if(!eKey) { throw new Error("Player input not properly initialized"); }
        if(!Phaser.Input.Keyboard.JustDown(eKey)) { return; }

        for(const entity of validEntities) {
            const spriteComponent = entity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
            const dialogueComponent = entity.components.get(ComponentID.DIALOGUE) as DialogueInteractionComponent | undefined;

            if(!spriteComponent) { throw new Error("Sprite component not found"); }
            if(!dialogueComponent) { throw new Error("Dialogue component not found"); }

            if(this.isClose(spriteComponent, playerSpriteComponent) && !this.isDialogueInteractionActive) {
                //TODO: Interaktion behandeln

                this.showDialogueContent(dialogueComponent.dialogueInteractions);
            } else if(this.isClose(spriteComponent, playerSpriteComponent) && this.isDialogueInteractionActive) {
                //TODO: Interface weiterschalten
                console.log("TODO...")

                this.isDialogueInteractionCompleted(dialogueComponent.dialogueInteractions);

                this.isDialogueInteractionActive = false;
            }
        }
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
}

