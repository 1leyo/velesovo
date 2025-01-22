import { SoundEvents } from "../../Constants/SoundEvents.ts";

/**
 * System that handles combat animations for both player and enemy entities.
 */
export class BattleAnimationManager {

    constructor() {
    }

    /**
     * Creates an animation for the sprite if it doesn't already exist.
     *
     * @param {Phaser.GameObjects.Sprite} sprite - The sprite for which the animation is created.
     * @param {string} animationKey - The key for the animation.
     * @param {number} start - The starting frame of the animation.
     * @param {number} end - The ending frame of the animation.
     * @param {number} repeat - The number of times the animation should repeat (-1 for infinite).
     * @param {number} frameRate - The frame rate of the animation.
     */
    private createAnimation(
        sprite: Phaser.GameObjects.Sprite,
        animationKey: string,
        start: number,
        end: number,
        repeat: number,
        frameRate: number
    ): void {
        if(!sprite.scene.anims.exists(animationKey)) {
            sprite.scene.anims.create({
                key: animationKey,
                frames: sprite.scene.anims.generateFrameNumbers(animationKey, { start, end }),
                frameRate: frameRate,
                repeat: repeat,
            });
        }
    }

    /**
     * Moves an entity to an attack point with an attack animation.
     *
     * @param {Phaser.GameObjects.Sprite} sprite - The sprite to move.
     * @param {{ x: number; y: number }} attackPoint - The target point to move to.
     * @param {{ x: number; y: number }} currentPosition - The starting position of the sprite.
     * @param {{ key: string; start: number; end: number }} animationData - Data for the attack animation.
     * @param {number} duration - The duration of the movement in milliseconds.
     * @param {string} idleKey - The texture key to set when the animation is complete.
     * @param {number} [frameRate=10] - The frame rate of the attack animation.
     */
    public moveToAttackPoint(
        sprite: Phaser.GameObjects.Sprite,
        attackPoint: { x: number; y: number },
        currentPosition: { x: number; y: number },
        animationData: { key: string; start: number; end: number },
        duration: number,
        idleKey: string,
        frameRate: number = 10
    ): void {
        sprite.setPosition(currentPosition.x, currentPosition.y);
        const { key: animationKey, start, end } = animationData;
        this.createAnimation(sprite, animationKey, start, end, -1, frameRate);

        sprite.scene.tweens.add({
            targets: sprite,
            x: attackPoint.x,
            y: attackPoint.y,
            duration: duration,
            ease: "Linear",
            onStart: () => { sprite.play(animationKey);sprite.scene.events.emit(SoundEvents.COMBAT, animationKey);
            },
            onComplete: () => {
                sprite.anims.stop();
                sprite.setTexture(idleKey);
            },
        });
    }

    /**
     * Returns an entity to its starting point with an animation.
     *
     * @param {Phaser.GameObjects.Sprite} sprite - The sprite to move back to the starting point.
     * @param {{ x: number; y: number }} startPoint - The target point to move back to.
     * @param {{ x: number; y: number }} attackPoint - The starting point of the return animation.
     * @param {{ key: string; start: number; end: number }} animationData - Data for the return animation.
     * @param {number} duration - The duration of the movement in milliseconds.
     * @param {string} idleKey - The texture key to set when the animation is complete.
     * @param {number} [frameRate=10] - The frame rate of the return animation.
     */
    public returnToStartPoint(
        sprite: Phaser.GameObjects.Sprite,
        startPoint: { x: number; y: number },
        attackPoint: { x: number; y: number },
        animationData: { key: string; start: number; end: number },
        duration: number,
        idleKey: string,
        frameRate: number = 10
    ): void {
        sprite.setPosition(attackPoint.x, attackPoint.y);

        const { key: animationKey, start, end } = animationData;
        this.createAnimation(sprite, animationKey, start, end, -1, frameRate);

        sprite.flipX = true;

        sprite.scene.tweens.add({
            targets: sprite,
            x: startPoint.x,
            y: startPoint.y,
            duration: duration,
            ease: "Linear",
            onStart: () => { sprite.play(animationKey); },
            onComplete: () => {
                sprite.anims.stop();
                sprite.setTexture(idleKey);
                sprite.flipX = false;
            },
        });
    }

    /**
     * Plays a static attack animation without moving the sprite.
     *
     * @param {Phaser.GameObjects.Sprite} sprite - The sprite to animate.
     * @param {{ key: string; start: number; end: number }} animationData - Data for the animation.
     * @param {number} [frameRate=10] - The frame rate of the animation.
     */
    public playStaticAnimation(
        sprite: Phaser.GameObjects.Sprite,
        animationData: { key: string; start: number; end: number },
        frameRate: number = 10
    ): void {
        const { key: animationKey, start, end } = animationData;
        this.createAnimation(sprite, animationKey, start, end, 0, frameRate);

        sprite.play(animationKey);

        setTimeout(() => {
            sprite.scene.events.emit(SoundEvents.COMBAT, animationKey);
        }, 100);

        sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            console.log("Attack animation completed for sprite:", sprite.texture.key);
        });
    }
}

