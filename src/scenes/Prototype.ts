import { Scene } from 'phaser';

export class Prototype extends Scene {
    constructor() {
        super('Prototype');
    }

    player: Phaser.Physics.Matter.Sprite;
    cursors: Phaser.Types.Input.Keyboard.CursorKeys;

    preload() {
        this.load.setPath('assets');

        this.load.tilemapTiledJSON('map', 'isomap.json');
        this.load.image('tiles', 'spritesheet.png');
        this.load.image('player', 'player.png');
    }

    create() {
        // Map: Tilemap + Tileset
        const map = this.make.tilemap({ key: 'map' });
        const tileset = map.addTilesetImage('spritesheet', 'tiles');
        if(!tileset) {
            throw new Error
        }
    

        // Layer
        map.createLayer('Base', tileset);
        map.createLayer('Floor', tileset);
        const stonesLayer = map.createLayer('stones', tileset);

        if(!stonesLayer) {
            throw new Error('stonesLayer not found');
        }

        // Kollisionen
        stonesLayer.setCollisionByExclusion([-1], true);
        
        this.matter.world.convertTilemapLayer(stonesLayer);

        this.player = this.matter.add.sprite(100, 100, 'player');
        this.player.setRectangle(32, 32);
        this.player.setBounce(0.2);
        this.player.setFixedRotation();

        // Kamera folgt dem Spieler
        this.cameras.main.startFollow(this.player);

        if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
        } else {
            throw new Error('Keyboard input not available');
        }

        console.log(map.widthInPixels, map.heightInPixels);
    }

    update() {
        const speed = 1.5; 

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-speed);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(speed);
        } else {
            this.player.setVelocityX(0);
        }
    
        if (this.cursors.up.isDown) {
            this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
            this.player.setVelocityY(speed);
        } else {
            this.player.setVelocityY(0);
        }
    }
}