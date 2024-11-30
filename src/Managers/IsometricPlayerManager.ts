import {DynamicManager} from "../Interface/DynamicManager.ts";
import {Constants} from "../Constants/Constants.ts";

export class IsometricPlayerManager implements DynamicManager {
    private scene: Phaser.Scene;

    private player: Phaser.Physics.Matter.Sprite;
    private cursors: Phaser.Types.Input.Keyboard.CursorKeys;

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

        if (this.scene.input.keyboard) {
            this.cursors = this.scene.input.keyboard.createCursorKeys();
        } else {
            throw new Error("Keyboard input unavailable.");
        }
    }

    onUpdate(): void {
        this.handleMovement();
    }

    private handleMovement(): void {
        const speed = 10;

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-speed);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(speed);
        } else {
            this.player.setVelocityX(0);
        }

        if (this.cursors.up.isDown) {
            this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
            this.player.setVelocityY(speed);
        } else {
            this.player.setVelocityY(0);
        }

        this.scene.events.emit("player:moved", this.player)
    }
}