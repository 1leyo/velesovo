import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { Constants } from "../../Constants/Constants.ts";
import { PositionComponent } from "../../Components/PositionComponent.ts";

/**
 * The `PlayerRenderSystem` class handles rendering and updating the player's sprite in the game.
 * It ensures the player's entity is properly identified, and its visual representation is updated
 * based on the game's requirements.
 */
export class PlayerRenderSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;
    private playerEntity: Entity;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.renderPlayer();
    }

    /**
     * Finds the player entity by searching for an entity with the `TYPE` component
     * set to `"player"`.
     *
     * @private
     * @returns {Entity} The player entity if found.
     * @throws Will throw an error if no entity with the `TYPE` set to `"player"` is found.
     */
    private findPlayerEntity(): Entity {
        const entity = this.entityManager
            .getEntitiesWithComponents([ComponentID.TYPE])
            .find(entity => this.entityManager.getComponent<string>(entity.id, ComponentID.TYPE) === "player");

        if(!entity) { throw new Error("Player entity with type 'player' could not be found."); }
        return entity;
    }

    /**
     * Renders the player's sprite at a predefined position in the Dark World and updates the sprite texture.
     *
     * This method performs the following:
     * 1. Updates the `SpriteComponent` of the player entity with a new sprite created using the
     * `"mila_startPosition"` texture.
     * 2. Sets the player's position to the predefined coordinates for the Dark World
     * (`Constants.DARK_WORLD_PLAYER_COORDINATES`).
     * 3. Hides the previous sprite (if it exists) and sets the new sprite's depth to ensure proper rendering order.
     *
     * @private
     */
    private renderPlayer(): void {
        this.playerEntity = this.findPlayerEntity();

        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("SpriteComponent could not be found."); }
        const sprite = spriteComponent.sprite;

        const positionComponent = this.playerEntity.components
            .get(ComponentID.POSITION) as PositionComponent | undefined;
        if(!positionComponent) { throw new Error("PositionComponent could not be found."); }

        if(sprite) { sprite.setVisible(false); }

        const newTextureKey = "mila_startPosition";
        const newSprite = this.scene.add.sprite(
            Constants.DARK_WORLD_PLAYER_COORDINATES.X,
            Constants.DARK_WORLD_PLAYER_COORDINATES.Y,
            newTextureKey
        );

        newSprite.setDepth(3);
        spriteComponent.sprite = newSprite;
        positionComponent.x = Constants.DARK_WORLD_PLAYER_COORDINATES.X;
        positionComponent.y = Constants.DARK_WORLD_PLAYER_COORDINATES.Y;
    }
}