import { FilePaths } from "../Constants/FilePaths.ts";
import { StateManager } from "../StateStorage/StateManager.ts";

export class PreloadScene extends Phaser.Scene {
    private preloadText: Phaser.GameObjects.Text;

    constructor() {
        super({ key: "PreloadScene" });
    }

    public preload(): void {
        StateManager.initializeDefaults();

        this.loadPreloadText();
        this.loadBackgrounds();
        this.loadFonts();
        this.loadIcons();
        this.loadAudio();
        this.loadIsometricMap();
        this.loadNPCs();
        this.loadCollectibles();
        this.loadDialogueGUI();
        this.loadInGameGUI();
        this.loadAnimations();

        this.loadBattleInterfaceAssets();

        this.loadBattleAnimation();

        this.loadDarkWorldAssets();

        this.load.on("complete", () => {
            this.makeAnimations();
        });
    }

    public create(): void {
        this.scene.start("StartScreenScene");
    }

    private loadPreloadText(): void {
        this.preloadText = this.add.text(960, 1000, "Magic is loading...", {
            fontFamily: "serif",
            fontSize: "45px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);
    }

    private loadBackgrounds(): void {
        this.load.setPath(FilePaths.BACKGROUNDS);

        this.load.image("background", "main-menu.png");
        this.load.image("pause_menu_lw", "pause_menu_lw.png");
        this.load.image("pause_menu_dw", "pause_menu_dw.png");
    }

    private loadFonts(): void {
        this.load.setPath(FilePaths.FONTS);
        this.load.font("Deutsch", "Deutsch.ttf");
        this.load.font("Cardinal", "Cardinal.ttf");
        this.load.font("Gurmukhi", "Gurmukhi.ttc");
    }

    private loadIcons(): void {
        this.load.setPath(FilePaths.ICONS);

        this.load.image("selector", "ornament_wt.png");
        this.load.image("selector_pause_menu", "ornament_rd.png");
    }

    private loadAudio(): void {
        this.load.setPath(FilePaths.AUDIO);

        this.load.audio("snd_StartMenu", "bgSnd_StartMenu.mp3");
        this.load.audio("snd_LightWorld", "bgSnd_LightWorld.mp3");
        this.load.audio("snd_Selection", "fxSnd_selection.wav");
        this.load.audio("snd_Steps", "fxSnd_steps.wav");
        this.load.audio("snd_Dialogue", "fxSnd_dialogue.wav");
        this.load.audio("snd_Collectible", "fxSnd_collect.wav");
    }

    private loadIsometricMap(): void {
        this.load.setPath(FilePaths.ISOMETRIC_MAP);

        this.load.tilemapTiledJSON("map", "map.json");
        this.load.image("tiles", "spritesheetv6.png");
    }

    private loadAnimations(): void {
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

    private loadInGameGUI(): void {
        this.load.setPath(FilePaths.GUI_INGAME);
        this.load.image("pause_icon", "pause.png");
        this.load.image("inventory_icon", "inventory.png");
        this.load.image("quest_background", "quest_background.png");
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

    private loadDarkWorldAssets(): void {
        this.load.setPath(FilePaths.ASSETS);
        this.load.image("enemy_placeholder", "enemies/placeholder.png");
        this.load.image("enemy_placeholder_s", "enemies/placeholder_small.png");
    }

    private loadBattleInterfaceAssets(): void {
        this.load.setPath(FilePaths.BATTLE_UI_PATH);
        this.load.image("milaAvatar", "mila_avatar.png");
        this.load.image("leshyAvatar", "leshy_avatar.png");
        this.load.image("umrunAvatar", "umrun_avatar.png");
        this.load.image("BarBackground", "bar_background.png");
        this.load.image("healthBarFill", "healthbar_fill.png");
        this.load.image("magicBarFill", "magicbar_fill.png");
        this.load.image("iconPotion", "icon_potion.png");
        this.load.image("iconAttack", "icon_attack.png");
        this.load.image("iconMagic", "icon_magic.png");
        this.load.image("inventoryBattleBackground", "inventoryBattleBackground.png");
        this.load.image("inventoryBattleFrame", "inventoryBattleFrame.png");
        this.load.image("InterfaceBattle", "InterfaceBattle_FullHD.png");

        this.load.image("rectangleWhite", "rectangleWhite.png");

        this.load.image("attackIcon1_dark", "attackIcon1_dark.png");
        this.load.image("attackIcon2_dark", "attackIcon2_dark.png");
        this.load.image("attackIcon3_dark", "attackIcon3_dark.png");

        this.load.image("attackIcon1_light", "attackIcon1_light.png");
        this.load.image("attackIcon2_light", "attackIcon2_light.png");
        this.load.image("attackIcon3_light", "attackIcon3_light.png");

        this.load.image("attackIcon1_boss", "attackIcon1_dark.png");
    }

    private loadBattleAnimation(): void {
        this.load.setPath(FilePaths.BATTLE_ANIMATION_PATH);
        this.load.spritesheet("leshy_walkcycle", "leshy_walkcycle.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("leshy_magic", "leshy_magic.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("leshy_attack", "leshy_attack.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("mila_attack", "mila_attack.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("mila_protection", "mila_protection.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("mila_root_attack", "mila_root_attack.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("mila_walkcycle_battle", "mila_walkcycle_battle.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("umrun_attack", "umrun_attack.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.spritesheet("umrun_walkcycle", "umrun_walkcycle.png",
            { frameWidth: 1024, frameHeight: 1024 }
        );
        this.load.image("leshy_startPosition", "leshy_startPosition.png");
        this.load.image("mila_startPosition", "mila_startPosition.png");
        this.load.image("umrun_startPosition1", "umrun_startPosition.png");
        this.load.image("umrun_startPosition2", "umrun_startPosition.png");
        this.load.image("umrun_startPosition3", "umrun_startPosition.png");
    }
}