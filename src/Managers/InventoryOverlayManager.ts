import { DynamicManager } from "../Interface/DynamicManager.ts";
import { IsometricPlayerManager } from "./IsometricPlayerManager.ts";

export class InventoryOverlayManager implements DynamicManager {
    private playerManager: IsometricPlayerManager;
    private scene: Phaser.Scene;

    private text: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene, playerManager: IsometricPlayerManager) {
        this.scene = scene;
        this.playerManager = playerManager;
    }

    onPreload(): void {

    }

    onCreate(): void {
        this.text = this.scene.add.text(
            0,
            0,
            "Inventory:"
        ).setDepth(500);
    }

    onUpdate(): void {
        const camera = this.scene.cameras.main;
        this.text.setPosition(
            camera.midPoint.x - 600,
            camera.midPoint.y - 350
        );

        this.text.text = this.makeInventoryString()
    }

    private makeInventoryString(): string {
        const content: string[] = this.playerManager.getInventory();

        // Join the array elements with newline characters
        return "Inventory:\n" + content.join('\n');
    }
}