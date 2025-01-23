import { ErrorMessage } from "../Constants/ErrorMessage.ts";
import { StateManager } from "../StateStorage/StateManager.ts";

export class EndScene extends Phaser.Scene {
    private background: Phaser.GameObjects.Image;
    private stateManager: StateManager;

    constructor() {
        super({ key: "EndScene" });
    }

    public create(): void {
        this.showVideo();

        this.background = this.add.image(0, 0, "background").setOrigin(0, 0);
        this.background.setDisplaySize(1920, 1080);

        if(!this.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }

        this.input.keyboard.on("keydown-ENTER", () => this.scene.start("MainMenuScene"));

        this.stateManager = StateManager.getInstance();
        this.stateManager.resetGameState();
    }

    private makeDisplayText(): void {
        this.add.text(960, 500, "Velesovo", {
            fontFamily: "Cardinal",
            fontSize: "400px",
            color: "#ffffff"
        }).setOrigin(0.5,0.5);

        this.add.text(960, 700, "Glückwunsch! Du hast das erste Kapitel bestanden.", {
            fontFamily: "Gurmukhi",
            fontSize: "50px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);

        this.add.text(960, 1000, "Drücke Enter", {
            fontFamily: "Gurmukhi",
            fontSize: "35px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);
    }

    private showVideo(): void {
        if(!this.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }
        this.input.keyboard.on("keydown-X", () => {
            video.stop();
            video.destroy();
            this.makeDisplayText();
        });

        const video = this.add.video(0, 0, "cs_paperScroll");
        video.setDepth(10);
        video.setOrigin(0, 0);
        video.play(true);

        video.on("complete", () => {
            video.stop();
            video.destroy();
            this.makeDisplayText();
        });
    }
}