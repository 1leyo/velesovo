import { Scene } from 'phaser';

export class Prototype extends Scene {
    constructor() {
        super('Prototype');
    }

    player: Phaser.Physics.Matter.Sprite;
    cursors: Phaser.Types.Input.Keyboard.CursorKeys;

    preload() {
        this.load.setPath('assets');

        this.load.tilemapTiledJSON('map', 'map/map.json');
        this.load.image('tiles', 'map/spritesheetv6.png');
        this.load.image('player', 'prototype_player.png')
    }

    create() {
        // Map: Tilemap + Tileset
        const map = this.make.tilemap({ key: 'map' });
        const tileset = map.addTilesetImage('tiles', 'tiles');
        if(!tileset) {
            throw new Error
        }
    

        // Layer
        map.createLayer('Ground', tileset);
        map.createLayer('DecorationSmall', tileset);
        map.createLayer('DecorationSign', tileset);
        map.createLayer('DecorationSheep', tileset);
        map.createLayer('BushesForest', tileset);
        map.createLayer('TreesForest', tileset);
        map.createLayer('Trees', tileset);
        map.createLayer('Bushes', tileset);
        map.createLayer('Plants', tileset);
        map.createLayer('CollectibleMushrooms', tileset);
        map.createLayer('Wheat', tileset);
        const housesLayer = map.createLayer('Houses', tileset);

        if (!housesLayer) {
            throw new Error('Houses not found');
        }

        console.log(housesLayer.layer.data)
        housesLayer.forEachTile((tile) => {
            if (tile.index !== -1) {
                const tileWidth = tile.width;
                const tileHeight = tile.height;

                const radius = Math.min(tileWidth, tileHeight) * 0.25;

                const centerX = tile.getCenterX();
                const centerY = tile.getCenterY() + 50;

                this.matter.add.circle(centerX, centerY, radius, {
                    isStatic: true
                });
            }
        })
        this.matter.world.convertTilemapLayer(housesLayer);


        this.player = this.matter.add.sprite(-2295, 4495, 'player');
        this.player.setRectangle(600, 1200);
        this.player.setScale(0.08, 0.08);
        this.player.setFixedRotation()

        this.cameras.main.startFollow(this.player)
        this.cameras.main.setZoom(1.5)

        if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
        } else {
            throw new Error('Keyboard input unavailable.')
        }




        /*
        const stonesLayer = map.createLayer('stones', tileset);


        if(!stonesLayer) {
            throw new Error('stonesLayer not found');
        }


        // Kollisionen
        stonesLayer.setCollisionByExclusion([-1], true);
        
        this.matter.world.convertTilemapLayer(stonesLayer);
        */

        console.log(map.widthInPixels, map.heightInPixels);
    }

    update() {
        const speed = 10;

        if (this.cursors.space.isDown) {
            console.log(`x: ${this.player.x},y: ${this.player.y},z: ${this.player.z}`)
        }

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