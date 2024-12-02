import { Scene } from "phaser";
import { IsometricMapManager } from "../Managers/IsometricMapManager.ts";
import { IsometricPlayerManager } from "../Managers/IsometricPlayerManager.ts";

export class Prototype_LightWorld extends Scene {
    constructor() {
        super("Prototype_LightWorld");
    }

    private mapManager: IsometricMapManager
    private playerManager: IsometricPlayerManager

    preload(): void {
        this.mapManager = new IsometricMapManager(this);
        this.playerManager = new IsometricPlayerManager(this);

        this.mapManager.onPreload();
        this.playerManager.onPreload();
    }

    create(): void {
        this.mapManager.onCreate();
        this.playerManager.onCreate();

        this.events.on("player:moved", this.onPlayerMoved, this);
        this.cameras.main.setZoom(1.5);
    }

    update(): void {
        this.playerManager.onUpdate();
    }

    private onPlayerMoved(player: Phaser.Physics.Matter.Sprite): void {
        this.cameras.main.startFollow(player);
    }
}