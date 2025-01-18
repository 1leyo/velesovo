import { EntityManager } from "../../Entity/EntityManager.ts";
import { Entity } from "../../Entity/Entity.ts";
import { ComponentID } from "../../Constants/ComponentID.ts";
import { SpriteComponent } from "../../Components/SpriteComponent.ts";
import { Constants } from "../../Constants/Constants.ts";
//import Sprite = Phaser.GameObjects.Sprite;
import {PositionComponent} from "../../Components/PositionComponent.ts";

export class PlayerRenderSystem {
    private entityManager: EntityManager;
    private scene: Phaser.Scene;

    private playerEntity: Entity;
    //private playerSprite: Sprite;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public create(): void {
        this.playerEntity = this.findPlayerEntity();
        this.renderPlayer();
    }

    private findPlayerEntity(): Entity {
        const entity = this.entityManager.getEntitiesWithComponents([ComponentID.INPUT])[0];
        if(!entity) { throw new Error("PlayerEntity could not be found."); }

        return entity;
    }

    private renderPlayer(): void {
        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if(!spriteComponent) { throw new Error("SpriteComponent could not be found."); }

        // 2) Если в компоненте уже есть спрайт (из светлого мира),
        //    и вы хотите его "убрать", можно сделать, например:
        if(spriteComponent.sprite) {
            // Скрыть
            spriteComponent.sprite.setVisible(false);
            // Или уничтожить, если он вам точно не нужен:
            // spriteComponent.sprite.destroy();
        }

        // 3) Создаём новый спрайт для "тёмного" мира
        const newTextureKey = "mila_startPosition"; // или любой другой
        const newSprite = this.scene.add.sprite(
            Constants.DARK_WORLD_PLAYER_COORDINATES.X,
            Constants.DARK_WORLD_PLAYER_COORDINATES.Y,
            newTextureKey
        );

        // Можно задать scale, depth, любую другую логику
        newSprite.setDepth(3);

        // 4) Записываем его в компонент
        spriteComponent.sprite = newSprite;

        const positionComponent = this.playerEntity.components
            .get(ComponentID.POSITION) as PositionComponent | undefined;
        if(positionComponent) {
            positionComponent.x = Constants.DARK_WORLD_PLAYER_COORDINATES.X;
            positionComponent.y = Constants.DARK_WORLD_PLAYER_COORDINATES.Y;
        } else {
            console.warn("PositionComponent not found. Unable to update position.");
        }
    }
}