export class TopInterface {
    private scene: Phaser.Scene;
    private interfaceElements: Phaser.GameObjects.GameObject[] = []; // Хранит все элементы интерфейса

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public renderPlayerInterface(
        x: number,
        y: number,
        name: string,
        avatarKey: string,
        health: number,
        maxHealth: number,
        hasMagic: boolean,
        magic: number,
        maxMagic: number
    ): void {
        const healthBarCoords = { x: x + 165, y: y + 50 };
        const magicBarCoords = { x: x + 165, y: y + 110 };

        this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, name, maxHealth, health, false, false);
        this.renderMagicBar(magicBarCoords.x, magicBarCoords.y, maxMagic, magic, hasMagic, false);

        const avatar = this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
        this.interfaceElements.push(avatar);
    }

    public renderBossInterface(
        x: number,
        y: number,
        name: string,
        avatarKey: string,
        health: number,
        maxHealth: number,
        hasMagic: boolean,
        magic: number,
        maxMagic: number
    ): void {
        const healthBarCoords = { x: x - 285, y: y + 50 };
        const magicBarCoords = { x: x - 285, y: y + 110 };

        this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, name, maxHealth, health, true, false);
        this.renderMagicBar(magicBarCoords.x, magicBarCoords.y, maxMagic, magic, hasMagic, true);

        const avatar = this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
        this.interfaceElements.push(avatar);
    }

    public renderMinionInterface(
        minions: { name: string; currentHealth: number; maxHealth: number }[],
        x: number,
        y: number,
        avatarKey: string
    ): void {
        const spacing = 55;

        minions.forEach((minion, index) => {
            const healthBarCoords = { x: x - 273, y: y + 24 + index * spacing };
            this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, minion.name, minion.maxHealth, minion.currentHealth, true, true);
        });

        const avatar = this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
        this.interfaceElements.push(avatar);
    }

    private renderHealthBar(
        x: number,
        y: number,
        name: string,
        maxHealth: number,
        health: number,
        isFlipped: boolean,
        isMinion: boolean
    ): void {
        const background = this.scene.add.image(x, y, 'BarBackground').setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
        const healthBar = this.scene.add.image(x + 1, y + 7, 'healthBarFill').setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

        const fontSize = isMinion ? "16px" : "30px";
        const nameYOffset = isMinion ? -15 : -30;
        const healthTextX = isFlipped ? x + 190 : x + 30;
        const nameTextX = isFlipped ? x + 220 : x + 30;

        const healthText = this.scene.add.text(healthTextX, y + 9, `${health} / ${maxHealth}`, { font: "18px Deutsch", color: "#ffffff" });
        const nameText = this.scene.add.text(nameTextX, y + nameYOffset, name, { font: `${fontSize} Deutsch`, color: "#ffffff" });

        const mask = this.createBarMask(x + 10, y + 7, health, maxHealth, isFlipped);
        healthBar.setMask(mask);

        this.interfaceElements.push(background, healthBar, healthText, nameText);
    }

    private renderMagicBar(
        x: number,
        y: number,
        maxMagic: number,
        currentMagic: number,
        hasMagic: boolean,
        isFlipped: boolean
    ): void {
        if (hasMagic) {
            const background = this.scene.add.image(x, y, 'BarBackground').setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
            const magicBar = this.scene.add.image(x + 10, y + 7, 'magicBarFill').setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

            const magicTextX = isFlipped ? x + 230 : x + 30;
            const magicText = this.scene.add.text(magicTextX, y + 9, `${currentMagic} / ${maxMagic}`, { font: "18px Deutsch", color: "#ffffff" });

            const mask = this.createBarMask(x + 10, y + 7, currentMagic, maxMagic, isFlipped);
            magicBar.setMask(mask);

            this.interfaceElements.push(background, magicBar, magicText);
        }
    }

    private createBarMask(x: number, y: number, currentValue: number, maxValue: number, isFlipped: boolean): Phaser.Display.Masks.GeometryMask {
        const maskGraphics = this.scene.make.graphics({ x: 0, y: 0 });
        maskGraphics.fillStyle(0xffffff);

        const width = 295 * (currentValue / maxValue);

        if (isFlipped) {
            const maskX = x + 295 - width;
            maskGraphics.fillRoundedRect(maskX, y, width, 20, 10);
        } else {
            maskGraphics.fillRoundedRect(x, y, width, 20, 10);
        }

        return maskGraphics.createGeometryMask();
    }

    public clear(): void {
        this.interfaceElements.forEach(element => element.destroy());
        this.interfaceElements = [];
    }
}
