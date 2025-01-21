import { Component } from "./Component.ts";

export class AttackDamageComponent implements Component {
    public attackDamage: number;

    constructor(attackDamageAmount: number) {
        this.attackDamage = attackDamageAmount;
    }
}