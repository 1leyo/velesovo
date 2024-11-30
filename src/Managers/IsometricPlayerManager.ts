import {DynamicManager} from "../Interface/DynamicManager.ts";
import {Constants} from "../Constants/Constants.ts";
import Key = Phaser.Input.Keyboard.Key;
import Sprite = Phaser.Physics.Matter.Sprite

export class IsometricPlayerManager implements DynamicManager {
    private scene: Phaser.Scene;

    private player: Sprite;
    private keyObjects: { [key: string]: Key };

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSETPATH);
        this.scene.load.image("player", "prototype_player.png");
    }

    onCreate(): void {
        this.player = this.scene.matter.add.sprite(-2295, 4495, "player");

        this.player.setCircle(500);
        this.player.setScale(0.08, 0.08);
        this.player.setFixedRotation();

        this.initControls();
    }

    onUpdate(): void {
        this.handleMovement();
    }

    private initControls(): void {
        if (this.scene.input.keyboard) {
            this.keyObjects = this.scene.input.keyboard.addKeys("W,A,S,D") as { [key: string]: Key };
        } else {
            throw new Error("Keyboard input unavailable.");
        }
    }

    private handleMovement(): void {
        const speed = 10;

        if (this.keyObjects.A.isDown) {
            this.player.setVelocityX(-speed);
        } else if (this.keyObjects.D.isDown) {
            this.player.setVelocityX(speed);
        } else {
            this.player.setVelocityX(0);
        }

        if (this.keyObjects.W.isDown) {
            this.player.setVelocityY(-speed);
        } else if (this.keyObjects.S.isDown) {
            this.player.setVelocityY(speed);
        } else {
            this.player.setVelocityY(0);
        }

        this.scene.events.emit("player:moved", this.player);
    }
}