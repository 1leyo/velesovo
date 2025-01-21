import { Component } from "./Component.ts";

export class HealthComponent implements Component {
    public currentHealth: number;
    public maxHealth: number;

    constructor(maxHealth: number) {
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }

    /**
     * Decreases the current health by a specified damage amount, considering a multiplier.
     *
     * @param {number} damage - The amount of damage to apply.
     * @param {number} multiplier - A multiplier that modifies the effective damage.
     * If the new health drops below zero, it is set to 0.
     */
    public decreaseCurrentHealth(damage: number, multiplier: number): void {
        const newHealth = Math.floor(this.currentHealth - (damage / multiplier));
        if(newHealth < 0) {
            this.currentHealth = 0;
        } else {
            this.currentHealth = newHealth;
        }
    }

    /**
     * Increases the current health by a specified healing amount.
     *
     * @param {number} heal - The amount of health to restore.
     * If the new health exceeds the maximum health, it is set to the maximum value.
     */
    public increaseCurrentHealth(heal: number): void {
        const newHealth = Math.floor(this.currentHealth + heal);
        if(newHealth > this.maxHealth) {
            this.currentHealth = this.maxHealth;
        } else {
            this.currentHealth = newHealth;
        }
    }
}