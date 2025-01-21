import { Component } from "./Component.ts";

export class HealthComponent implements Component {
    public currentHealth: number;
    public maxHealth: number;

    constructor(maxHealth: number) {
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }

    public decreaseCurrentHealth(damage: number, multiplier: number): void {
        const newHealth = Math.floor(this.currentHealth - (damage / multiplier));
        if(newHealth < 0) {
            this.currentHealth = 0;
        } else {
            this.currentHealth = newHealth;
        }
    }

    public increaseCurrentHealth(heal: number): void {
        const newHealth = Math.floor(this.currentHealth + heal);
        if(newHealth > this.maxHealth) {
            this.currentHealth = this.maxHealth;
        } else {
            this.currentHealth = newHealth;
        }
    }
}