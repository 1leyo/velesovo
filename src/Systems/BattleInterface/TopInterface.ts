export class TopInterface {
    private scene: Phaser.Scene;
    private interfaceElements: Phaser.GameObjects.GameObject[] = []; // Хранит все элементы интерфейса

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    /**
     * Renders the player interface, including health and magic bars and an avatar.
     * The player interface is typically placed on the left side of the screen.
     *
     * @param {number} x - The x-coordinate for the interface.
     * @param {number} y - The y-coordinate for the interface.
     * @param {string} name - The name of the player.
     * @param {string} avatarKey - The key for the avatar texture.
     * @param {number} health - The player's current health.
     * @param {number} maxHealth - The player's maximum health.
     * @param {boolean} hasMagic - Whether the player has magic abilities.
     * @param {number} magic - The player's current magic.
     * @param {number} maxMagic - The player's maximum magic.
     */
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

    /**
     * Renders the boss interface, including health and magic bars and an avatar.
     * The boss interface is typically placed on the right side of the screen and
     * is more prominent than the player interface.
     *
     * @param {number} x - The x-coordinate for the interface.
     * @param {number} y - The y-coordinate for the interface.
     * @param {string} name - The name of the boss.
     * @param {string} avatarKey - The key for the avatar texture.
     * @param {number} health - The boss's current health.
     * @param {number} maxHealth - The boss's maximum health.
     * @param {boolean} hasMagic - Whether the boss has magic abilities.
     * @param {number} magic - The boss's current magic.
     * @param {number} maxMagic - The boss's maximum magic.
     */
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

    /**
     * Renders the interface for minions with health bars and a shared avatar.
     * Minions are visually distinguished from bosses through their layout, smaller health bars,
     * and absence of individual magic bars or names positioned prominently.
     *
     * @param {{ name: string; currentHealth: number; maxHealth: number }[]} minions - Array of minion data.
     * @param {number} x - The x-coordinate for the interface.
     * @param {number} y - The y-coordinate for the interface.
     * @param {string} avatarKey - The key for the avatar texture.
     */
    public renderMinionInterface(
        minions: { name: string; currentHealth: number; maxHealth: number }[],
        x: number,
        y: number,
        avatarKey: string
    ): void {
        const spacing = 55;

        minions.forEach((minion, index) => {
            const healthBarCoords = { x: x - 273, y: y + 24 + index * spacing };
            this.renderHealthBar(
                healthBarCoords.x,
                healthBarCoords.y,
                minion.name,
                minion.maxHealth,
                minion.currentHealth,
                true,
                true
            );
        });

        const avatar = this.scene.add.image(x, y, avatarKey).setOrigin(0, 0).setDisplaySize(190, 190);
        this.interfaceElements.push(avatar);
    }

    /**
     * Renders a health bar for an entity.
     *
     * @param {number} x - The x-coordinate for the health bar.
     * @param {number} y - The y-coordinate for the health bar.
     * @param {string} name - The name of the entity.
     * @param {number} maxHealth - The maximum health of the entity.
     * @param {number} health - The current health of the entity.
     * @param {boolean} isFlipped - Whether the health bar should be flipped horizontally.
     * @param {boolean} isMinion - Whether the health bar is for a minion.
     */
    private renderHealthBar(
        x: number,
        y: number,
        name: string,
        maxHealth: number,
        health: number,
        isFlipped: boolean,
        isMinion: boolean
    ): void {
        const background = this.scene.add.image(x, y, "BarBackground").setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
        const healthBar = this.scene.add.image(x + 1, y + 7, "healthBarFill").setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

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

    /**
     * Renders a magic bar for an entity, if applicable.
     *
     * @param {number} x - The x-coordinate for the magic bar.
     * @param {number} y - The y-coordinate for the magic bar.
     * @param {number} maxMagic - The maximum magic of the entity.
     * @param {number} currentMagic - The current magic of the entity.
     * @param {boolean} hasMagic - Whether the entity has magic abilities.
     * @param {boolean} isFlipped - Indicates whether the bar is flipped horizontally.
     * If true, the mask is drawn from right to left.
     */
    private renderMagicBar(
        x: number,
        y: number,
        maxMagic: number,
        currentMagic: number,
        hasMagic: boolean,
        isFlipped: boolean
    ): void {
        if(hasMagic) {
            const background = this.scene.add.image(x, y, "BarBackground").setOrigin(0, 0).setDisplaySize(305, 35).setFlipX(isFlipped);
            const magicBar = this.scene.add.image(x + 10, y + 7, "magicBarFill").setOrigin(0, 0).setDisplaySize(295, 20).setFlipX(isFlipped);

            const magicTextX = isFlipped ? x + 230 : x + 30;
            const magicText = this.scene.add.text(magicTextX, y + 9, `${currentMagic} / ${maxMagic}`, { font: "18px Deutsch", color: "#ffffff" });

            const mask = this.createBarMask(x + 10, y + 7, currentMagic, maxMagic, isFlipped);
            magicBar.setMask(mask);

            this.interfaceElements.push(background, magicBar, magicText);
        }
    }

    /**
     * Creates a dynamic mask for health or magic bars.
     * The mask adjusts its size based on the current value (e.g., health or magic) relative to the maximum value.
     * This mask is applied to the corresponding bar to visually represent the current level of health or magic.
     *
     * @param {number} x - The x-coordinate for the mask.
     * @param {number} y - The y-coordinate for the mask.
     * @param {number} currentValue - The current value of the bar (health or magic).
     * @param {number} maxValue - The maximum value of the bar.
     * @param {boolean} isFlipped - Indicates whether the bar is flipped horizontally.
     * If true, the mask is drawn from right to left.
     * @returns {Phaser.Display.Masks.GeometryMask} The created mask.
     */
    private createBarMask(
        x: number,
        y: number,
        currentValue: number,
        maxValue: number,
        isFlipped: boolean
    ): Phaser.Display.Masks.GeometryMask {
        const maskGraphics = this.scene.make.graphics({ x: 0, y: 0 });
        maskGraphics.fillStyle(0xffffff);

        const width = 295 * (currentValue / maxValue);

        if(isFlipped) {
            const maskX = x + 295 - width;
            maskGraphics.fillRoundedRect(maskX, y, width, 20, 10);
        } else {
            maskGraphics.fillRoundedRect(x, y, width, 20, 10);
        }

        return maskGraphics.createGeometryMask();
    }

    /**
     * Clears all UI elements from the interface.
     */
    public clear(): void {
        this.interfaceElements.forEach(element => element.destroy());
        this.interfaceElements = [];
    }
}
