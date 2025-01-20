import { EntityManager } from "../Entity/EntityManager.ts";
import { Scene } from "phaser";
import { PositionComponent } from "../Components/PositionComponent.ts";
import { VelocityComponent } from "../Components/VelocityComponent.ts";
import { SpriteComponent } from "../Components/SpriteComponent.ts";
import { InputComponent } from "../Components/InputComponent.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
import { InventoryComponent } from "../Components/InventoryComponent.ts";
import { Factory } from "./Factory.ts";
import { HealthComponent } from "../Components/HealthComponent.ts";
import { Combat } from "../Constants/Combat.ts";
import { AttackDamageComponent } from "../Components/AttackDamageComponent.ts";
import Key = Phaser.Input.Keyboard.Key;
import { StateManager } from "../StateStorage/StateManager.ts";
import {NameComponent} from "../Components/NameComponent.ts";
import {MagicComponent} from "../Components/MagicComponent.ts";
import { StateManager } from "../StateStorage/StateManager.ts";
import { ErrorMessage } from "../Constants/ErrorMessage.ts";

/**
 * Factory class for creating player entities in the game.
 * This class handles the instantiation of a player entity and its associated components.
 */
export class PlayerFactory implements Factory {
    private entityManager: EntityManager;
    private scene: Scene;

    /**
     * Creates an instance of the PlayerFactory.
     *
     * @param {EntityManager} entityManager - The entity manager responsible for managing game entities and components.
     * @param {Scene} scene - The Phaser scene where the player entity will be created.
     */
    constructor(entityManager: EntityManager, scene: Scene) {
        this.entityManager = entityManager;
        this.scene = scene;
    }

    /**
     * Creates a player entity and adds it to the game world.
     * This method initializes the player at the default spawn coordinates
     * and sets up all necessary components for the entity.
     *
     * The player is instantiated using a predefined sprite and spawn location.
     */
    public create(): void {
        const position = StateManager.getInstance().loadPlayerPosition();
        this.createPlayer("mila_back", position.x, position.y);
    }

    /**
     * Creates a new player entity with a sprite and all required components.
     *
     * @param assetKey {string} - The asset-key used to create the players visible sprite.
     * @param {number} x - The initial x-coordinate of the player.
     * @param {number} y - The initial y-coordinate of the player.
     * @returns {string} - The unique ID of the created player entity.
     */
    private createPlayer(assetKey: string, x: number, y: number): string {
        const playerEntity = this.entityManager.addEntity();
        const sprite = this.scene.matter.add.sprite(x, y, assetKey);
        sprite.setDepth(1);

        sprite.setBody({
            type: "fromVerts",
            verts: this.getPathString()
        });
        sprite.setScale(0.08, 0.08);
        sprite.setFixedRotation();

        const healthComponent = new HealthComponent(Combat.PLAYER_MAX_HEALTH);
        const attackDamageComponent = new AttackDamageComponent(Combat.PLAYER_ATTACK_DAMAGE);

        this.entityManager.addComponent(playerEntity, ComponentID.TYPE, "player");
        this.entityManager.addComponent(playerEntity, ComponentID.POSITION, new PositionComponent(sprite.x, sprite.y));
        this.entityManager.addComponent(playerEntity, ComponentID.VELOCITY, new VelocityComponent(0, 0));
        this.entityManager.addComponent(playerEntity, ComponentID.SPRITE, new SpriteComponent(sprite));
        this.entityManager.addComponent(playerEntity, ComponentID.INVENTORY, new InventoryComponent());
        this.entityManager.addComponent(playerEntity, ComponentID.HEALTH, healthComponent);
        this.entityManager.addComponent(playerEntity, ComponentID.ATTACK_DAMAGE, attackDamageComponent);

        this.entityManager.addComponent(playerEntity, ComponentID.NAME,
            new NameComponent(Combat.PLAYER_NAME));
        this.entityManager.addComponent(playerEntity, ComponentID.MAGIC,
            new MagicComponent(Combat.PLAYER_HAS_MAGIC, Combat.PLAYER_MAX_MANA));

        if(!this.scene.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }
        const keys = this.scene.input.keyboard.addKeys("W,A,S,D,E") as { [key: string]: Key };
        this.entityManager.addComponent(playerEntity, ComponentID.INPUT, new InputComponent(keys));

        return playerEntity;
    }

    /**
     * Generates a path string representing a custom player hitbox.
     * The hitbox is elliptical, defined by its center coordinates and radii.
     *
     * @returns {string} - A path string in SVG format representing the hitbox.
     */
    private getPathString(): string {
        const centerX = 0;
        const centerY = 0;
        const radiusX = 250;
        const radiusY = 500;

        let pathString = "M " + centerX + " " + (centerY - radiusY);
        for(let angle = 0; angle <= 360; angle += 10) {
            const rad = Phaser.Math.DegToRad(angle);
            const x = centerX + radiusX * Math.cos(rad);
            const y = centerY + radiusY * Math.sin(rad);
            pathString += ` L ${x} ${y}`;
        }
        pathString += " Z";

        return pathString;
    }
}