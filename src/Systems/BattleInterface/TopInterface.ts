export class TopInterface {
    private scene: Phaser.Scene;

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

        // Рисуем интерфейс
        this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, name, maxHealth, health, false, false); // Игрок не переворачивает полоски
        this.renderMagicBar(magicBarCoords.x, magicBarCoords.y, maxMagic, magic, hasMagic, false); // Игрок не переворачивает полоски
        this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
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

        // Рисуем интерфейс
        this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, name, maxHealth, health, true, false); // Полоски босса переворачиваются
        this.renderMagicBar(magicBarCoords.x, magicBarCoords.y, maxMagic, magic, hasMagic, true); // Полоски босса переворачиваются
        this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
    }

    public renderMinionInterface(
        minions: { name: string; currentHealth: number; maxHealth: number }[],
        x: number,
        y: number,
        avatarKey: string
    ): void {
        const spacing = 55; // Расстояние между полосками здоровья

        minions.forEach((minion, index) => {
            const healthBarCoords = { x: x - 273, y: y + 24 + index * spacing };

            // Рисуем полоску здоровья для миньона
            this.renderHealthBar(healthBarCoords.x, healthBarCoords.y, minion.name, minion.maxHealth, minion.currentHealth, true, true); // Полоски миньонов переворачиваются
        });

        this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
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
        this.scene.add.image(x, y, 'BarBackground').setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
        const healthBar = this.scene.add.image(x + 1, y + 7, 'healthBarFill').setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

        // Настройка текста в зависимости от типа врага (миньон или нет)
        const fontSize = isMinion ? "16px" : "30px"; // Меньший шрифт для миньонов
        const nameYOffset = isMinion ? -15 : -30; // Меньший отступ для миньонов
        const healthTextX = isFlipped ? x + 190 : x + 30;
        const nameTextX = isFlipped ? x + 220 : x + 30;

        // Рендер текста здоровья и имени
        this.scene.add.text(healthTextX, y + 9, `${health} / ${maxHealth}`, { font: "18px Deutsch", color: "#ffffff" });
        this.scene.add.text(nameTextX, y + nameYOffset, name, { font: `${fontSize} Deutsch`, color: "#ffffff" });

        const mask = this.createBarMask(x + 10, y + 7, health, maxHealth, isFlipped);
        healthBar.setMask(mask);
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
            this.scene.add.image(x, y, 'BarBackground').setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
            const magicBar = this.scene.add.image(x + 10, y + 7, 'magicBarFill').setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

            // Устанавливаем текст с учётом переворота
            const magicTextX = isFlipped ?  x + 230 : x + 30;
            this.scene.add.text(magicTextX, y + 9, `${currentMagic} / ${maxMagic}`, { font: "18px Deutsch", color: "#ffffff" });

            const mask = this.createBarMask(x + 10, y + 7, currentMagic, maxMagic, isFlipped);
            magicBar.setMask(mask);
        }
    }


    private createBarMask(x: number, y: number, currentValue: number, maxValue: number, isFlipped: boolean): Phaser.Display.Masks.GeometryMask {
        const maskGraphics = this.scene.make.graphics({ x: 0, y: 0 });
        maskGraphics.fillStyle(0xffffff);

        const width = 295 * (currentValue / maxValue);

        if (isFlipped) {
            // Для перевёрнутого объекта смещаем маску влево
            const maskX = x + 295 - width; // Маска начинается с правого края
            maskGraphics.fillRoundedRect(maskX, y, width, 20, 10);
        } else {
            // Для обычного объекта
            maskGraphics.fillRoundedRect(x, y, width, 20, 10);
        }

        return maskGraphics.createGeometryMask();
    }
}