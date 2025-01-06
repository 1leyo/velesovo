import { FilePaths } from "../Constants/FilePaths.ts";

export class PreloadScene extends Phaser.Scene {
    private preloadText: Phaser.GameObjects.Text;

    constructor() {
        super({ key: "PreloadScene" });
    }

    public preload(): void {
        this.preloadText = this.make.text({
            text: "Preload"
        });

        this.load.image("background", "assets/backgrounds/main-menu.png");

        this.load.font("Cardinal", "assets/fonts/Cardinal.ttf");
        this.load.font("Gurmukhi", "assets/fonts/Gurmukhi.ttc");

        this.load.image("selector", "assets/icons/ornament_wt.png");

        this.load.audio("snd_StartMenu", "assets/audios/bgSnd_StartMenu.mp3");
        this.load.audio("snd_LightWorld", "assets/audios/bgSnd_LightWorld.mp3");
        this.load.audio("snd_Selection", "assets/audios/fxSnd_selection.wav");
        this.load.audio("snd_Steps", "assets/audios/fxSnd_steps.wav");

        this.load.setPath(FilePaths.ASSETS);
        this.load.tilemapTiledJSON("map", "map/map.json");
        this.load.image("tiles", "map/spritesheetv6.png");

        this.loadNPCs();
        this.loadCollectibles();
        this.loadDialogueGUI();

        this.load.setPath(FilePaths.ASSETS);
        this.load.spritesheet("mila_back", "mila_walkcycle_back.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.spritesheet("mila_front", "mila_walkcycle_front.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.spritesheet("mila_side", "mila_walkcycle_side.png",
            { frameWidth: 2048, frameHeight: 2048 }
        );

        this.load.on("complete", () => {
            this.makeAnimations();
        });
    }

    public create(): void {
        this.preloadText.setText("Press enter to start");

        if(!this.input.keyboard) { throw new Error("Keyboard input not found or not properly initialized."); }
        this.input.keyboard.on("keydown-ENTER", () => this.scene.start("MainMenuScene"));
    }

    private makeAnimations(): void {
        this.anims.create({
            key: "back",
            frames: this.anims.generateFrameNumbers("mila_back", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: "front",
            frames: this.anims.generateFrameNumbers("mila_front", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: "side",
            frames: this.anims.generateFrameNumbers("mila_side", { start: 0, end: 7 }),
            frameRate: 10,
            repeat: -1
        });
    }

    private loadCollectibles(): void {
        this.load.setPath(FilePaths.COLLECTIBLES);
        this.load.image("collectible_branches", "branches.png");
        this.load.image("collectible_mushroom", "mushroom.png");
        this.load.image("collectible_potion_attack", "potion_attack.png");
        this.load.image("collectible_potion_defense", "potion_defense.png");
        this.load.image("collectible_potion_health", "potion_health.png");
        this.load.image("collectible_scroll", "scroll.png");
        this.load.image("collectible_skull", "skull.png");
        this.load.image("collectible_waterbucket", "waterbucket.png");
        this.load.image("collectible_wool", "wool.png");
        this.load.image("collectible_worms", "worms.png");
    }

    private loadDialogueGUI(): void {
        this.load.setPath(FilePaths.GUI_DIALOGUE);
        this.load.image("dialogue_background_dark", "dialogue_background_dark.png");
        this.load.image("dialogue_background_light", "dialogue_background_light.png");
    }

    private loadNPCs(): void {
        this.load.setPath(FilePaths.NPCS);
        this.load.image("npc_witch", "npc_witch.png");
        this.load.image("npc_fisher", "npc_fisher.png");
        this.load.image("npc_villager", "npc_villager.png");

        this.load.setPath(FilePaths.NPC_CLOSEUPS);
        this.load.image("npc_witch_closeup", "npc_witch_closeup.png");
        this.load.image("npc_fisher_closeup", "npc_fisher_closeup.png");
        this.load.image("npc_villager_closeup", "npc_villager_closeup.png");
    }
}