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

    // Храним координаты и текстуру светлого мира
    private lastBrightWorldCoordinates: { x: number; y: number };
    private brightWorldSpriteKey: string;

    private playerEntity: Entity;
    //private playerSprite: Sprite;

    constructor(entityManager: EntityManager, scene: Phaser.Scene) {
        this.entityManager = entityManager;
        this.scene = scene;

        this.lastBrightWorldCoordinates = { x: Constants.SPAWN_COORDINATES.X, y: Constants.SPAWN_COORDINATES.Y };
        this.brightWorldSpriteKey = "default_bright_sprite"; // Значение по умолчанию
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

        // Лог всех компонентов игрока
        console.log("All Components of Player Entity:", this.playerEntity.components);

        // Получаем SpriteComponent
        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if (!spriteComponent) {
            throw new Error("SpriteComponent could not be found.");
        }

        const sprite = spriteComponent.sprite;
        console.log("Sprite:", sprite);

        // Получаем PositionComponent
        const positionComponent = this.playerEntity.components
            .get(ComponentID.POSITION) as PositionComponent | undefined;
        if (!positionComponent) {
            throw new Error("PositionComponent could not be found.");
        }
        console.log("PositionComponent:", positionComponent);

        // Сохраняем координаты и фиксированный ключ для светлого мира
        this.lastBrightWorldCoordinates = { x: positionComponent.x, y: positionComponent.y };
        this.brightWorldSpriteKey = "mila_front"; // Ключ для светлого мира фиксирован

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

    public renderPlayerInBrightWorld(): void {
        const spriteComponent = this.playerEntity.components.get(ComponentID.SPRITE) as SpriteComponent | undefined;
        if (!spriteComponent) {
            throw new Error("SpriteComponent not found for player.");
        }

        // Убираем спрайт тёмного мира
        if (spriteComponent.sprite) {
            spriteComponent.sprite.setVisible(false);
        }

        // Восстанавливаем спрайт для светлого мира
        const newSprite = this.scene.add.sprite(
            this.lastBrightWorldCoordinates.x,
            this.lastBrightWorldCoordinates.y,
            this.brightWorldSpriteKey
        );

        // Устанавливаем параметры спрайта
        newSprite.setDepth(1);
        spriteComponent.sprite = newSprite;

        // Обновляем PositionComponent для светлого мира
        const positionComponent = this.playerEntity.components.get(ComponentID.POSITION) as PositionComponent | undefined;
        if (!positionComponent) {
            throw new Error("PositionComponent not found for player.");
        }

        positionComponent.x = this.lastBrightWorldCoordinates.x;
        positionComponent.y = this.lastBrightWorldCoordinates.y;
    }
}