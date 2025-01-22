import { Component } from "./Component.ts";

/**
 * The `AttackDamageComponent` represents the attack damage dealt by an entity.
 * It is used to define the damage dealt by an entity during an attack.
 */
export class AttackDamageComponent implements Component {
    /**
     * The amount of attack damage the entity can inflict.
     * @type {number}
     */
    public attackDamage: number;

    /**
     * Creates an instance of `AttackDamageComponent`.
     * @param {number} attackDamageAmount - The amount of attack damage to assign to the entity.
     */
    constructor(attackDamageAmount: number) {
        this.attackDamage = attackDamageAmount;
    }
}