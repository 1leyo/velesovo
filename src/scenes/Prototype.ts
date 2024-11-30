import { Scene } from 'phaser';
import { IsometricMapManager } from "../Managers/IsometricMapManager.ts";
import { IsometricPlayerManager } from "../Managers/IsometricPlayerManager.ts";

export class Prototype extends Scene {
    constructor() {
        super('Prototype');
    }

    private mapManager: IsometricMapManager
    private playerManager: IsometricPlayerManager

    preload() {
        this.mapManager = new IsometricMapManager(this);
        this.mapManager.onPreload();

        this.playerManager = new IsometricPlayerManager(this);
        this.playerManager.onPreload();
    }

    create() {
        this.mapManager.onCreate();
        this.playerManager.onCreate();

        this.events.on("player:moved", this.onPlayerMoved, this);

        this.cameras.main.setZoom(1.5);
    }

    update() {
        this.playerManager.onUpdate();
    }

    private onPlayerMoved(player: Phaser.Physics.Matter.Sprite): void {
        this.cameras.main.startFollow(player);
    }
}