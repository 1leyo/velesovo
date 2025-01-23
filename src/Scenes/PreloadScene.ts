import { FilePaths } from "../Constants/FilePaths.ts";
import { StateManager } from "../StateStorage/StateManager.ts";

export class PreloadScene extends Phaser.Scene {

    constructor() {
        super({ key: "PreloadScene" });
    }

    public preload(): void {
        const stateManager = StateManager.getInstance();
        stateManager.initializeDefaults();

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
        this.loadInventoryGUI();
        this.loadAnimations();
        this.loadButtonsJson();
        this.loadCutScene();
        this.loadStoryItems();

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
        this.add.text(960, 1000, "Magie lädt...", {
            fontFamily: "serif",
            fontSize: "45px",
            color: "#ffffff"
        }).setOrigin(0.5, 0.5);
    }

    private loadBackgrounds(): void {
        this.load.setPath(FilePaths.BACKGROUNDS);

        this.load.image("background", "main_menu.png");
        this.load.image("bg_level", "level_menu.png");
        this.load.image("pause_menu_lw", "pause_menu_lw.png");
        this.load.image("pause_menu_dw", "pause_menu_dw.png");
        this.load.image("settings_menu_lw", "settings_menu_lw.png");
        this.load.image("settings_menu_dw", "settings_menu_dw.png");
        this.load.image("settings_menu_main", "settings_menu_main.png");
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
        this.load.image("selector_level_menu", "ornament_gr.png");
    }

    private loadAudio(): void {
        this.load.setPath(FilePaths.AUDIO);

        this.load.audio("snd_StartMenu", "bgSnd_StartMenu.mp3");
        this.load.audio("snd_LightWorld", "bgSnd_LightWorld.mp3");
        this.load.audio("snd_DarkWorld", "bgSnd_DarkWorld.mp3");
        this.load.audio("snd_Selection", "fxSnd_selection.wav");
        this.load.audio("snd_Steps", "fxSnd_steps.wav");
        this.load.audio("snd_Dialogue", "fxSnd_dialogue.wav");
        this.load.audio("snd_Collectible", "fxSnd_collect.wav");
        this.load.audio("snd_Inventory", "fxSnd_inventory.wav");
        this.load.audio("snd_Transition", "fxSnd_transition.wav");
        this.load.audio("snd_SelectionDisabled", "fxSnd_selectionDisabled.wav");
        this.load.audio("snd_QuestDone", "fxSnd_questDone.wav");

        this.load.audio("snd_MilaAttack", "fxSnd_milaAttack.wav");
        this.load.audio("snd_MilaProtection", "fxSnd_milaProtection.wav");
        this.load.audio("snd_UmrunAttack", "fxSnd_umrunAttack.wav");
        this.load.audio("snd_UmrunDamage", "fxSnd_umrunDamage.wav");
        this.load.audio("snd_LeshyAttack", "fxSnd_leshyAttack.wav");
        this.load.audio("snd_LeshyDamage", "fxSnd_leshyDamage.wav");
        this.load.audio("snd_Roots", "fxSnd_roots.wav");
        this.load.audio("snd_Potion", "fxSnd_potion.wav");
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
        this.load.image("collectible_potion_attack_strong", "potion_attack_strong.png");
        this.load.image("collectible_potion_defense_strong", "potion_defense_strong.png");
        this.load.image("collectible_potion_health_strong", "potion_health_strong.png");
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
        this.load.image("home_icon", "home_wt.png");
        this.load.image("actionPrompt", "actionPrompt.png");
        this.load.image("keys_info", "keys_info.png");
    }

    private loadInventoryGUI(): void {
        this.load.setPath(FilePaths.GUI_INVENTORY);
        this.load.image("inventory_frame", "inventory_frame.png");
        this.load.image("button_back", "button_back.png");
    }

    private loadNPCs(): void {
        this.load.setPath(FilePaths.NPCS);
        this.load.image("npc_witch", "npc_witch.png");
        this.load.image("npc_fisher", "npc_fisher.png");
        this.load.image("npc_villager", "npc_villager.png");
        this.load.image("npc_milas_mother", "npc_milas_mother.png");

        this.load.setPath(FilePaths.NPC_CLOSEUPS);
        this.load.image("npc_witch_closeup", "npc_witch_closeup.png");
        this.load.image("npc_fisher_closeup", "npc_fisher_closeup.png");
        this.load.image("npc_villager_closeup", "npc_villager_closeup.png");
        this.load.image("npc_milas_mother_closeup", "npc_milas_mother_closeup.png");
        this.load.image("crystal_closeup", "crystal_closeup.png");
    }

    private loadButtonsJson(): void {
        this.load.setPath(FilePaths.BUTTON_JSON);
        this.load.json("buttons_levelMenu", "buttons_levelMenu.json");
        this.load.json("buttons_lightWorldScene", "buttons_lightWorldScene.json");
    }

    private loadCutScene(): void {
        this.load.setPath(FilePaths.CUTSCENES);
        this.load.video("cs_crystal", "cs_crystal.mp4");
        this.load.video("cs_paperScroll", "cs_paperScroll.mp4");
    }

    private loadStoryItems(): void {
        this.load.setPath(FilePaths.STORYITEMS);
        this.load.image("crystal", "crystal.png");
        this.load.image("paperScroll", "paperScroll.png");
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
        this.load.image("umrun_easy_startPosition1", "umrun_startPosition.png");
        this.load.image("umrun_easy_startPosition2", "umrun_startPosition.png");
        this.load.image("umrun_easy_startPosition3", "umrun_startPosition.png");
    }
}