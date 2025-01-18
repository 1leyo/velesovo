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
        //this.playerEntity = this.findPlayerEntity();
        this.renderPlayer();
    }

    private findPlayerEntity(): Entity {
        const entity = this.entityManager.getEntitiesWithComponents([ComponentID.INPUT])[0];
        if(!entity) { throw new Error("PlayerEntity could not be found."); }

        return entity;
    }

    private renderPlayer(): void {
        this.playerEntity = this.findPlayerEntity();

        // Получаем SpriteComponent
        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if (!spriteComponent) {
            throw new Error("SpriteComponent could not be found.");
        }

        const sprite = spriteComponent.sprite;

        // Получаем PositionComponent
        const positionComponent = this.playerEntity.components
            .get(ComponentID.POSITION) as PositionComponent | undefined;
        if (!positionComponent) {
            throw new Error("PositionComponent could not be found.");
        }

        if (sprite) {
            sprite.setVisible(false); // Скрыть спрайт светлого мира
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

        // Обновляем PositionComponent для тёмного мира
        positionComponent.x = Constants.DARK_WORLD_PLAYER_COORDINATES.X;
        positionComponent.y = Constants.DARK_WORLD_PLAYER_COORDINATES.Y;

    }

}