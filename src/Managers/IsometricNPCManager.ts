import { StaticManager } from "../Interface/StaticManager.ts";
import { Constants } from "../Constants/Constants.ts";
import Sprite = Phaser.Physics.Matter.Sprite;

export class IsometricNPCManager implements StaticManager {
    private scene: Phaser.Scene;
    private fisherNPC: Sprite;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    onPreload(): void {
        this.scene.load.setPath(Constants.ASSET_PATH);

        this.scene.load.image("fisher", "npc_fisher.png");
    }

    onCreate(): void {
        this.fisherNPC = this.scene.matter.add.sprite(-1912, 4243, "fisher");
        this.fisherNPC.setScale(0.06);
        this.fisherNPC.setFixedRotation();
        this.fisherNPC.setStatic(true);

        this.scene.matter.world.on("collisionstart", (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
            event.pairs.forEach(p => {
                const gameObjectA = p.bodyA.gameObject;
                const gameObjectB = p.bodyB.gameObject;

                if (gameObjectA === this.fisherNPC || gameObjectB === this.fisherNPC) {
                    this.onFisherNPCCollision();
                }
            })
        });
    }

    private onFisherNPCCollision(): void {
        this.scene.events.emit("interaction:fishernpc");
    }
}