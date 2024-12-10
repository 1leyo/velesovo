import { Scene } from "phaser";
import { IsometricMapManager } from "../Managers/IsometricMapManager.ts";
import { IsometricPlayerManager } from "../Managers/IsometricPlayerManager.ts";
import {KeyOverlayManager} from "../Managers/KeyOverlayManager.ts";

export class Prototype_LightWorld extends Scene {
    constructor() {
        super("Prototype_LightWorld");
    }

    private mapManager: IsometricMapManager
    private playerManager: IsometricPlayerManager
    private overlayManager: KeyOverlayManager

    preload(): void {
        this.mapManager = new IsometricMapManager(this);
        this.playerManager = new IsometricPlayerManager(this);
        this.overlayManager = new KeyOverlayManager(this);

        this.mapManager.onPreload();
        this.playerManager.onPreload();
        this.overlayManager.onPreload();
    }

    create(): void {
        this.mapManager.onCreate();
        this.playerManager.onCreate();
        this.overlayManager.onCreate();

        this.events.on("player:moved", this.onPlayerMoved, this);
        this.cameras.main.setZoom(1.5);
    }

    update(): void {
        this.playerManager.onUpdate();
        this.overlayManager.onUpdate();
    }

    private onPlayerMoved(player: Phaser.Physics.Matter.Sprite): void {
        this.cameras.main.startFollow(player);
    }
}