import { Scene } from "phaser";
import {DarkWorldMapManager} from "../Managers/DarkWorldMapManager.ts";

export class Prototype_DarkWorld extends Scene {
    constructor() {
        super("Prototype_DarkWorld");
    }

    private mapManager: DarkWorldMapManager

    preload(): void {
        this.mapManager = new DarkWorldMapManager(this);
        this.mapManager.onPreload();
    }

    create(): void {
        this.mapManager.onCreate();
    }

    update(): void {

    }
}