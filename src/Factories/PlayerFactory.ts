import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import Key = Phaser.Input.Keyboard.Key;

export class PlayerFactory {
    private entityManager: EntityManager;
    private scene: Scene;

    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    public createPlayer(x: number, y: number): string {
        const playerEntity = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, "mila_back");

        sprite.setBody({
            type: "fromVerts",
            verts: this.getPathString()
        });
        sprite.setScale(0.08, 0.08);
        sprite.setFixedRotation();

        this.scene.matter.world.add(sprite);

        this.entityManager.addComponent(playerEntity, "Position", new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(playerEntity, "Velocity", new VelocityComponent(0, 0));
        this.entityManager.addComponent(playerEntity, "Sprite", new SpriteComponent(sprite));

        const keys = this.scene.input.keyboard?.addKeys("W,A,S,D,E") as { [key: string]: Key };
        this.entityManager.addComponent(playerEntity, "Input", new InputComponent(keys));

        return playerEntity;
    }

    private getPathString(): string {
        const centerX = 0;
        const centerY = 0;
        const radiusX = 250;
        const radiusY = 500;

        let pathString = "M " + centerX + " " + (centerY - radiusY);
        for (let angle = 0; angle <= 360; angle += 10) {
            const rad = Phaser.Math.DegToRad(angle);
            const x = centerX + radiusX * Math.cos(rad);
            const y = centerY + radiusY * Math.sin(rad);
            pathString += ` L ${x} ${y}`;
        }
        pathString += " Z";

        return pathString;
    }
}