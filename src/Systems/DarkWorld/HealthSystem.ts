import {HealthComponent} from "../../Components/HealthComponent.ts";

export class HealthSystem {
    /**
     * Decreases the current health by a specified damage amount, considering a multiplier.
     *
     * @param {number} damage - The amount of damage to apply.
     * @param {number} multiplier - A multiplier that modifies the effective damage.
     * If the new health drops below zero, it is set to 0.
     */
    public decreaseCurrentHealth(healthComponent: HealthComponent, damage: number, multiplier: number): void {
        const newHealth = Math.floor(healthComponent.currentHealth - (damage / multiplier));
        healthComponent.currentHealth = Math.max(newHealth, 0);
    }

    /**
     * Increases the current health by a specified healing amount.
     *
     * @param {number} heal - The amount of health to restore.
     * If the new health exceeds the maximum health, it is set to the maximum value.
     */
    public increaseCurrentHealth(healthComponent: HealthComponent, heal: number): void {
        const newHealth = Math.floor(healthComponent.currentHealth + heal);
        healthComponent.currentHealth = Math.min(newHealth, healthComponent.maxHealth);
    }
}