import {DynamicManager} from "../Interface/DynamicManager.ts";
import {Constants} from "../Constants/Constants.ts";
import Key = Phaser.Input.Keyboard.Key;
import Sprite = Phaser.Physics.Matter.Sprite
import { InventoryOverlayManager } from "./InventoryOverlayManager.ts";

export class IsometricPlayerManager implements DynamicManager {
    private scene: Phaser.Scene;

    private player: Sprite;
    private keyObjects: { [key: string]: Key };

    private canInteractWithSheep: boolean = false;
    private canInteractWithFisher: boolean = false;

    private hasQuest: boolean = false;
    private questIsDone: boolean = false;
    private inventory: string[] = [];

    private inventoryOverlayManager: InventoryOverlayManager;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSET_PATH);

        this.scene.load.spritesheet("mila_back", "mila_walkcycle_back.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.scene.load.spritesheet("mila_front", "mila_walkcycle_front.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.scene.load.spritesheet("mila_side", "mila_walkcycle_side.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.inventoryOverlayManager = new InventoryOverlayManager(this.scene, this);
    }

    onCreate(): void {
        this.player = this.scene.matter.add.sprite(-2295, 4495, "mila_back");

        this.makeAnimations();

        this.player.setBody({
            type: "fromVerts",
            verts: this.getPathString()
        });

        this.player.setScale(0.08, 0.08);
        this.player.setFixedRotation();

        this.initControls();

        this.inventoryOverlayManager.onCreate();
    }

    onUpdate(): void {
        this.handleMovement();
        this.handleInteraction();
        this.inventoryOverlayManager.onUpdate();
    }

    private initControls(): void {
        if (this.scene.input.keyboard) {
            this.keyObjects = this.scene.input.keyboard.addKeys("W,A,S,D,E,K") as { [key: string]: Key };
        } else {
            throw new Error("Keyboard input unavailable.");
        }
    }

    private handleInteraction(): void {
        let interactionKeyPressed = this.keyObjects.E.isDown;

        this.scene.events.on("interaction:sheep", () => {
            this.scene.events.emit("overlay:show");
            this.canInteractWithSheep = true;
        });

        this.scene.events.on("interaction:fishernpc", () => {
            console.log("Fisher interaction available.");
            if(!this.questIsDone) {
                this.scene.events.emit("overlay:show");
            }
            this.canInteractWithFisher = true;
        });

        if (this.canInteractWithSheep && interactionKeyPressed) {
            console.log("Wool collected.");
            this.scene.events.emit("quest:wool_collected", "Wool collected!");

            this.inventory.push("wool");
            this.canInteractWithSheep = false;
            this.canInteractWithFisher = false;
            this.scene.events.emit("overlay:hide");
        }

        if (!this.questIsDone && !this.hasQuest && this.canInteractWithFisher && interactionKeyPressed) {
            console.log("Quest accepted.");
            this.scene.events.emit("overlay:hide");
            this.scene.events.emit("quest:accepted", "Quest accepted!");
            this.hasQuest = true;
        }

        if (!this.questIsDone && this.hasQuest && this.canInteractWithFisher && interactionKeyPressed) {
            if (this.inventory.includes("wool")) {
                const index = this.inventory.indexOf("wool");

                if (index > -1) {
                    this.inventory.splice(index, 1);
                }

                this.canInteractWithFisher = false;
                this.hasQuest = false;

                console.log("Gave wool to fisher. Quest is done!");
                this.scene.events.emit("quest:success", "Quest successfully done!");

                this.questIsDone = true;

                this.scene.events.emit("overlay:hide");
            }
        }

        if(this.keyObjects.K.isDown) {
            console.log("x: " + this.player.x + " - y: " + this.player.y);
        }
    }

    private handleMovement(): void {
        const speed = 8;
        let isMoving = false;

        if (this.keyObjects.W.isDown && this.keyObjects.A.isDown) {
            this.handleMovementLeftUp(speed);
            isMoving = true;
        } else if (this.keyObjects.W.isDown && this.keyObjects.D.isDown) {
            this.handleMovementRightUp(speed);
            isMoving = true;
        } else if (this.keyObjects.S.isDown && this.keyObjects.A.isDown) {
            this.handleMovementLeftDown(speed);
            isMoving = true;
        } else if (this.keyObjects.S.isDown && this.keyObjects.D.isDown) {
            this.handleMovementRightDown(speed);
            isMoving = true;
        } else {
            if (this.keyObjects.A.isDown) {
                this.handleMovementLeft(speed);
                isMoving = true;
            } else if (this.keyObjects.D.isDown) {
                this.handleMovementRight(speed);
                isMoving = true;
            } else {
                this.player.setVelocityX(0);
            }

            if (this.keyObjects.W.isDown) {
                this.handleMovementUp(speed);
                isMoving = true;
            } else if (this.keyObjects.S.isDown) {
                this.handleMovementDown(speed);
                isMoving = true;
            } else {
                this.player.setVelocityY(0);
            }
        }

        if (!isMoving) {
            this.player.anims.stop();
        }

        this.scene.events.emit("player:moved", this.player);
    }

    private handleMovementRight(speed: number): void {
        this.player.setVelocityX(speed);
        this.player.anims.play("side", true);
        this.player.setFlipX(false);
    }

    private handleMovementLeft(speed: number): void {
        this.player.setVelocityX(-speed);
        this.player.anims.play("side", true);
        this.player.setFlipX(true);
    }

    private handleMovementUp(speed: number): void {
        this.player.setVelocityY(-speed);
        this.player.anims.play("back", true);
    }

    private handleMovementDown(speed: number): void {
        this.player.setVelocityY(speed);
        this.player.anims.play("front", true);
    }

    private handleMovementLeftUp(speed: number): void {
        this.player.setVelocity(-speed, -speed * 0.5);
        this.player.anims.play("side", true);
        this.player.setFlipX(true)
    }

    private handleMovementRightUp(speed: number): void {
        this.player.setVelocity(speed, -speed * 0.5);
        this.player.anims.play("side", true);
        this.player.setFlipX(false);
    }

    private handleMovementLeftDown(speed: number): void {
        this.player.setVelocity(-speed, speed * 0.5);
        this.player.anims.play("front", true);
        this.player.setFlipX(true);
    }

    private handleMovementRightDown(speed: number): void {
        this.player.setVelocity(speed, speed * 0.5);
        this.player.anims.play("front", true);
        this.player.setFlipX(false);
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

    private makeAnimations(): void {
        this.scene.anims.create({
            key: "back",
            frames: this.scene.anims.generateFrameNumbers("mila_back", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.scene.anims.create({
            key: "front",
            frames: this.scene.anims.generateFrameNumbers("mila_front", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.scene.anims.create({
            key: "side",
            frames: this.scene.anims.generateFrameNumbers("mila_side", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });
    }

    public getInventory(): string[] {
        return this.inventory;
    }
}