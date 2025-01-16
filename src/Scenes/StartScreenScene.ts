export class StartScreenScene extends Phaser.Scene {
    private background: Phaser.GameObjects.Image;
    private title: Phaser.GameObjects.Text;
    private callToAction: Phaser.GameObjects.Text;

    constructor() {
        super({ key: "StartScreenScene" });
    }

    public create(): void {
        this.background = this.add.image(0, 0, "background").setOrigin(0, 0);
        this.background.setDisplaySize(1920, 1080);

        this.makeDisplayText();

        if(!this.input.keyboard) { throw new Error("Keyboard input not found or not properly initialized."); }

        this.input.keyboard.on("keydown-ENTER", () => this.scene.start("MainMenuScene"));
    }

    private makeDisplayText(): void {
        this.title = this.add.text(960, 500, "Velesovo", {
            fontFamily: "Cardinal",
            fontSize: "400px",
            color: "#ffffff"
        }).setOrigin(0.5,0.5);

        this.callToAction = this.add.text(960, 1000, "Press enter", {
            fontFamily: "Gurmukhi",
            fontSize: "50px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);
    }
}