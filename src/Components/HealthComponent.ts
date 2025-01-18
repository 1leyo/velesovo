import { Component } from "./Component.ts";

export class HealthComponent implements Component {
    public currentHealth: number;
    public maxHealth: number;

    constructor(maxHealth: number) {
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }

    public decreaseCurrentHealth(damage: number): void {
        const newHealth = this.currentHealth - damage;
        if(newHealth < 0) {
            this.currentHealth = 0;
        } else {
            this.currentHealth = newHealth;
        }
    }

    public increaseCurrentHealth(heal: number): void {
        const newHealth = this.currentHealth + heal;
        if(newHealth > this.maxHealth) {
            this.currentHealth = this.maxHealth;
        } else {
            this.currentHealth = newHealth;
        }
    }
}