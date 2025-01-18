import { ErrorMessage } from "../Constants/ErrorMessage.ts";

export class StartScreenScene extends Phaser.Scene {
    private background: Phaser.GameObjects.Image;

    constructor() {
        super({ key: "StartScreenScene" });
    }

    public create(): void {
        this.background = this.add.image(0, 0, "background").setOrigin(0, 0);
        this.background.setDisplaySize(1920, 1080);

        this.makeDisplayText();

        if(!this.input.keyboard) { throw new Error(ErrorMessage.KEYBOARD_INPUT_NOT_AVAILABLE); }

        this.input.keyboard.on("keydown-ENTER", () => this.scene.start("MainMenuScene"));
    }

    private makeDisplayText(): void {
        this.add.text(960, 500, "Velesovo", {
            fontFamily: "Cardinal",
            fontSize: "400px",
            color: "#ffffff"
        }).setOrigin(0.5,0.5);

        this.add.text(960, 1000, "Drücke Enter", {
            fontFamily: "Gurmukhi",
            fontSize: "50px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);
    }
}