import { Component } from "./Component.ts";

/**
 * The `InstructionContentComponent` stores instructional content for different player actions in a game.
 * This component provides descriptions or explanations for actions such as movement, interaction, collecting items,
 * managing inventory, and transitioning between areas.
 */
export class InstructionContentComponent implements Component {
    /**
     * Instructions for movement-related actions.
     * @type {string}
     */
    public movement: string;

    /**
     * Instructions for interaction-related actions.
     * @type {string}
     */
    public interaction: string;

    /**
     * Instructions for collecting items.
     * @type {string}
     */
    public collect: string;

    /**
     * Instructions for managing inventory.
     * @type {string}
     */
    public inventory: string;

    /**
     * Instructions for transitioning between areas or scenes.
     * @type {string}
     */
    public transition: string;

    public umrun: string;

    public combatRound: string;

    public potions: string;

    public attack: string;

    public delayedAttack: string;

    public perfectAttack: string;

    public block: string;

    public delayedBlock: string;

    public perfectBlock: string;

    /**
     * Creates a new instance of the `InstructionContentComponent`.
     *
     * @param {string} movement - Instructions for movement-related actions.
     * @param {string} interaction - Instructions for interaction-related actions.
     * @param {string} collect - Instructions for collecting items.
     * @param {string} inventory - Instructions for managing inventory.
     * @param {string} transition - Instructions for transitioning between areas or scenes.
     */
    constructor(movement: string, interaction: string, collect: string, inventory: string, transition: string, umrun: string, combatRound: string, potions: string, attack: string, delayedAttack: string, perfectAttack: string, block: string, delayedBlock: string, perfectBlock: string) {
        this.movement = movement;
        this.interaction = interaction;
        this.collect = collect;
        this.inventory = inventory;
        this.transition = transition;
        this.umrun = umrun;
        this.combatRound = combatRound;
        this.potions = potions;
        this.attack = attack;
        this.delayedAttack = delayedAttack;
        this.perfectAttack = perfectAttack;
        this.block = block;
        this.delayedBlock = delayedBlock;
        this.perfectBlock = perfectBlock;
    }
}