import { Scene } from "phaser";
import { IsometricMapManager } from "../Managers/IsometricMapManager.ts";
import { IsometricPlayerManager } from "../Managers/IsometricPlayerManager.ts";
import {KeyOverlayManager} from "../Managers/KeyOverlayManager.ts";
import { TextOverlayManager } from "../Managers/TextOverlayManager.ts";
import { QuestOverlayManager } from "../Managers/QuestOverlayManager.ts";

export class Prototype_LightWorld extends Scene {
    constructor() {
        super("Prototype_LightWorld");
    }

    private mapManager: IsometricMapManager;
    private playerManager: IsometricPlayerManager;
    private keyOverlayManager: KeyOverlayManager;
    private textOverlayManager: TextOverlayManager;
    private questOverlayManager: QuestOverlayManager;

    preload(): void {
        this.mapManager = new IsometricMapManager(this);
        this.playerManager = new IsometricPlayerManager(this);
        this.keyOverlayManager = new KeyOverlayManager(this);
        this.textOverlayManager = new TextOverlayManager(this)
        this.questOverlayManager = new QuestOverlayManager(this)

        this.mapManager.onPreload();
        this.playerManager.onPreload();
        this.keyOverlayManager.onPreload();
        this.textOverlayManager.onPreload();
        this.questOverlayManager.onPreload();
    }

    create(): void {
        this.mapManager.onCreate();
        this.playerManager.onCreate();
        this.keyOverlayManager.onCreate();
        this.textOverlayManager.onCreate();
        this.questOverlayManager.onCreate();

        this.events.on("player:moved", this.onPlayerMoved, this);
        this.cameras.main.setZoom(1.5);
    }

    update(): void {
        this.playerManager.onUpdate();
        this.keyOverlayManager.onUpdate();
        this.textOverlayManager.onUpdate();
        this.questOverlayManager.onUpdate();
    }

    private onPlayerMoved(player: Phaser.Physics.Matter.Sprite): void {
        this.cameras.main.startFollow(player);
    }
}