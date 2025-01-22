/**
 * Defines a set of constants representing specific event types.
 * It is used to manage recurring events in a consistent and type-safe manner.
 */
export enum SoundEvents {
    CHANGE_SELECTION = "changeSelection",
    STEPS = "steps",
    STEPS_STOP = "stepsStop",
    COLLECT_COLLECTIBLE = "collectCollectible",
    DIALOGUE = "dialogue",
    BG_PLAY = "bgPlay",
    BG_STOP = "bgStop",
    TRANSITION = "transition",
    INVENTORY = "inventory",
    QUEST_DONE = "questDone",
    SELECTION_DISABLED = "selectDisabled",
    COMBAT = "combat",
    POTION = "potion"
}