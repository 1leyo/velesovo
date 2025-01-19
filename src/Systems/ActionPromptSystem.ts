import { Entity } from "../Entity/Entity.ts";
import { EntityManager } from "../Entity/EntityManager.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { ActionPromptComponent } from "../Components/ActionPromptComponent.ts";
import { GUIEvents } from "../Constants/GUIEvents.ts";

/**
 * A system that manages the action prompts displayed in the scene.
 */
export class ActionPromptSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    /**
     * Creates an instance of the `ActionPromptSystem`.
     *
     * @param {EntityManager} entityManager - The entity manager that manages game entities and their components.
     * @param {Phaser.Scene} scene - The scene in which the action prompt gets displayed.
     */
    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Shows, hides or deletes the action prompt in a scene, according to emitted events
     * The action prompt is determined by an entity with an 'Action_Prompt' component.
     */
    public create(): void {
        const actionPromptEntities = this.entityManager.getEntitiesWithComponent(ComponentID.ACTION_PROMPT);

        actionPromptEntities.forEach((entity: Entity) => {
            const actionPromptComponent = entity.components.get(
                ComponentID.ACTION_PROMPT
            ) as ActionPromptComponent | undefined;

            if(!actionPromptComponent) { throw new Error("ActionPrompt component does not exist."); }

            const prompt = this.scene.add.sprite(
                actionPromptComponent.positionX,
                actionPromptComponent.positionY,
                actionPromptComponent.spriteKey
            );
            prompt.setDepth(10); // Über anderen Elementen anzeigen
            prompt.setVisible(false);
            prompt.setScale(0.2);

            this.scene.events.on(GUIEvents.PROMPT_ON, (entityId: string) => {
                if(entity.id === entityId && !actionPromptComponent.isDisabled) {
                    actionPromptComponent.isVisible = true;
                    prompt.setVisible(true);
                }
            });

            this.scene.events.on(GUIEvents.PROMPT_OFF, (entityId: string) => {
                if(entity.id === entityId) {
                    actionPromptComponent.isVisible = false;
                    prompt.setVisible(false);
                }
            });

            this.scene.events.on(GUIEvents.PROMPT_DELETE, (entityId: string) => {
                if(entity.id === entityId) {
                    actionPromptComponent.isDisabled = true;
                    prompt.destroy();
                    entity.components.delete(ComponentID.ACTION_PROMPT);
                }
            });
        });
    }
}