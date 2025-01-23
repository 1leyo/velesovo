import { Component } from "./Component.ts";

export class HealthComponent implements Component {
    public currentHealth: number;
    public maxHealth: number;

    constructor(maxHealth: number) {
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }
}