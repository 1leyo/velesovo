import { SoundEvents } from "../../Constants/SoundEvents.ts";

/**
 * System that handles combat animations for both player and enemy entities.
 */
export class BattleAnimationManager {

    constructor() {

    }


    /**
     * Creates an animation if it doesn't exist.
     */
    private createAnimation(sprite: Phaser.GameObjects.Sprite, animationKey: string, start: number, end: number, repeat: number, frameRate: number): void {
        if(!sprite.anims.exists(animationKey)) {
            sprite.scene.anims.create({
                key: animationKey,
                frames: sprite.scene.anims.generateFrameNumbers(animationKey, { start, end }),
                frameRate: frameRate,
                repeat: repeat,
            });
        }
    }

    /**
     * Moves an entity to an attack point with animation.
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
            onStart: () => {
                sprite.play(animationKey);
                sprite.scene.events.emit(SoundEvents.COMBAT, animationKey);
            },
            onComplete: () => {
                sprite.anims.stop();
                sprite.setTexture(idleKey);
            },
        });
    }

    /**
     * Returns an entity to its starting point.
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
            onStart: () => {
                sprite.play(animationKey);
            },
            onComplete: () => {
                sprite.anims.stop();
                sprite.setTexture(idleKey);
                sprite.flipX = false;
            },
        });
    }

    /**
     * Plays a static attack animation.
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

