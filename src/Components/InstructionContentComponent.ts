import { Component } from "./Component.ts";

/**
 * The `InstructionContentComponent` stores instructional content for different player actions in a game 
 * for tutorial purposes which are shown as a dialogue by the crystal.
 * This component provides descriptions or explanations for actions such as movement, interaction, collecting items,
 * managing inventory, and the transition between worlds.
 */
export class InstructionContentComponent implements Component {
    /**
     * Initial instruction for how to move in the light world.
     * @type {string}
     */
    public movement: string;

    /**
     * Initial instruction for interaction-related actions.
     * @type {string}
     */
    public interaction: string;

    /**
     * Initial instruction for collecting items.
     * @type {string}
     */
    public collect: string;

    /**
     * Initial instruction for managing inventory.
     * @type {string}
     */
    public inventory: string;

    /**
     * Initial instruction for transition to the dark world.
     * @type {string}
     */
    public transition: string;

    /**
     * Initial instruction for describing the first category of enemies: Umrun.
     * @type {string}
     */
    public umrun: string;

    /**
     * Initial instruction on which actions the player can perform during a single combat round.
     * @type {string}
     */
    public combatRound: string;

    /**
     * Initial instruction on which potions the player can use during his round including their effects.
     * @type {string}
     */
    public potions: string;

    /**
     * Initial instruction on how the player needs to perform his attack during combat.
     * @type {string}
     */
    public attack: string;

    /**
     * First feedback if the player has not executed his attack correctly by also repeating the instruction.
     * @type {string}
     */
    public delayedAttack: string;

    /**
     * First feedback informing the player he has executed his attack correctly.
     * @type {string}
     */
    public perfectAttack: string;

    /**
     * Initial instruction on how the player needs to block attacks by enemies.
     * @type {string}
     */
    public block: string;

    /**
     * First feedback if the player has not executed his block correctly by also repeating the instruction.
     * @type {string}
     */
    public delayedBlock: string;

    /**
     * First feedback informing the player he has executed his block correctly.
     * @type {string}
     */
    public perfectBlock: string;

        /**
     * Initial instruction for describing one enemy of the second category: Leshy.
     * @type {string}
     */public leshy: string;

    /**
     * Creates a new instance of the `InstructionContentComponent`.
     *
     * @param {string} movement - Instructions for movement-related actions.
     * @param {string} interaction - Instructions for interaction-related actions.
     * @param {string} collect - Instructions for collecting items.
     * @param {string} inventory - Instructions for managing inventory.
     * @param {string} transition - Instructions for transitioning between areas or scenes.
     * @param {string} umrun - Instructions for the first category of enemies.
     * @param {string} combatRound - Instructions for the first round of combat.
     * @param {string} potions - Instructions for the use of potions.
     * @param {string} attack - Instructions for how to attack an enemy.
     * @param {string} delayedAttack - Feedback if the attack was delayed.
     * @param {string} perfectAttack - Feedback if the attack was executed correctly.
     * @param {string} block - Instructions on how to defend against an enemy attack.
     * @param {string} delayedBlock - Feedback if the attack was blocked too late.
     * @param {string} perfectAttack - Feedback if the attack was blocked correctly.
     * @param {string} leshy - Instructions for the second category of enemies.
     */
    constructor(movement: string, interaction: string, collect: string, inventory: string, transition: string, 
        umrun: string, combatRound: string, potions: string, attack: string, delayedAttack: string, 
        perfectAttack: string, block: string, delayedBlock: string, perfectBlock: string, leshy: string) {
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
            this.leshy = leshy;
    }
}