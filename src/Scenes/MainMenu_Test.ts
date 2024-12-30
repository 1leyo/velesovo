import { Scene, GameObjects } from "phaser";
import { EntityManager } from "../Entity/EntityManager.ts";
import { BgSoundComponent } from "../Components/BgSoundComponent.ts";
import { BgSoundSystem } from "../Systems/BgSoundSystem.ts";
import { ComponentID } from "../Constants/ComponentID.ts";
// For Tests in Scene, later in components that emits FxSound
import { EventComponent } from "../Components/EventComponent.ts";
import { Events } from "../Constants/Events.ts";
import { SoundManager } from "../Manager/SoundManager.ts"

export class MainMenu_Test extends Scene
{
    private background: GameObjects.Image;

    private title: GameObjects.Text;
    private text: GameObjects.Text;

    private entityManager: EntityManager;
    private BgSoundEntity: string;
    private bgSoundSystem: BgSoundSystem;

    private EventEntity: string;
    private eventComponent: EventComponent;
    private soundManager: SoundManager;

    constructor () {
        super("MainMenu_Test");
    }

    create () {
        this.background = this.add.image(0, 0, "background").setOrigin(0, 0);
        this.background.setDisplaySize(1920, 1080);

        this.title = this.add.text(200, 200, "Velesovo", {
            fontFamily: "Cardinal",
            fontSize: "210px",
            color: "#ffffff"
        }).setOrigin(0.15,0.15);

        this.text = this.add.text(200, 950, "Start", {
            fontFamily: "Gurmukhi",
            fontSize: "54px",
            color: "#ffffff"
        }).setOrigin(0.15,0.15);


        // Bug: BgSound starts only when a key gets pressed
        this.entityManager = new EntityManager();

        this.BgSoundEntity = this.entityManager.addEntity();
        this.entityManager.addComponent(this.BgSoundEntity, ComponentID.BGSOUND, new BgSoundComponent("snd_StartMenu"));
        this.bgSoundSystem = new BgSoundSystem(this.entityManager, this);
        this.bgSoundSystem.create();

        this.input.once("pointerdown", () => {
            this.bgSoundSystem.update();
            this.scene.start("LightWorldScene");
        });

        // Test to emit sound
        this.EventEntity = this.entityManager.addEntity();
        this.entityManager.addComponent(this.EventEntity, ComponentID.EVENT, new EventComponent());
        const eventEntity = this.entityManager.getEntitiesWithComponents([ComponentID.EVENT])[0];
        this.eventComponent = eventEntity.components.get(ComponentID.EVENT) as EventComponent;

        this.soundManager = new SoundManager(this, this.eventComponent)

        this.input.keyboard.on('keydown-E', () => this.eventComponent.emit(Events.CHANGE_SELECTION, this.eventComponent));
    }
}