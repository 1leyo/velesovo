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
        this.scene.load.setPath(Constants.ASSET_PATH);
        this.scene.load.image("player", "prototype_player.png");
    }

    onCreate(): void {
        this.player = this.scene.matter.add.sprite(-2295, 4495, "player");



        //this.player.setCircle(500);
        this.player.setBody({
            type: "fromVerts",
            verts: this.getPathString()
        });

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