import { HealthComponent } from "../../Components/HealthComponent.ts";

export class HealthSystem {
    /**
     * Decreases the current health of an entity.
     * The decrease is calculated based on the provided damage and multiplier.
     * If the resulting health drops below zero, it is clamped to zero.
     *
     * @param {HealthComponent} healthComponent - The health component of the entity.
     * @param {number} damage - The amount of damage to apply.
     * @param {number} multiplier - A multiplier that reduces the effective damage.
     */
    public decreaseCurrentHealth(healthComponent: HealthComponent, damage: number, multiplier: number): void {
        const newHealth = Math.floor(healthComponent.currentHealth - (damage / multiplier));
        healthComponent.currentHealth = Math.max(newHealth, 0);
    }

    /**
     * Increases the current health of an entity.
     * The increase is calculated based on the provided healing amount.
     * If the resulting health exceeds the maximum health, it is clamped to the maximum value.
     *
     * @param {HealthComponent} healthComponent - The health component of the entity.
     * @param {number} heal - The amount of health to restore.
     */
    public increaseCurrentHealth(healthComponent: HealthComponent, heal: number): void {
        const newHealth = Math.floor(healthComponent.currentHealth + heal);
        healthComponent.currentHealth = Math.min(newHealth, healthComponent.maxHealth);
    }
}