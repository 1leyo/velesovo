/**
 * AnimationFrames
 *
 * This constant contains animation frame data for different characters.
 * It organizes animations by character keys and their animation types
 * (e.g., "attack", "walk", etc.). Each animation entry includes:
 *
 * - `key`: The unique identifier for the animation.
 * - `start`: The starting frame index for the animation.
 * - `end`: The ending frame index for the animation.
 */
interface AnimationData {
    key: string;
    start: number;
    end: number;
}

interface CharacterAnimations {
    [action: string]: AnimationData;
}

interface AnimationFramesType {
    [character: string]: CharacterAnimations;
}

export const AnimationFrames: AnimationFramesType = {
    Mila: {
        attack: { key: "mila_attack", start: 0, end: 11 },
        protection: { key: "mila_protection", start: 0, end: 10 },
        root: { key: "mila_root_attack", start: 0, end: 20 },
        walk: { key: "mila_walkcycle_battle", start: 0, end: 11 },
    },
    Leshy: {
        attack: { key: "leshy_attack", start: 0, end: 12 },
        magic: { key: "leshy_magic", start: 0, end: 14 },
        walk: { key: "leshy_walkcycle", start: 0, end: 6 },
    },
    Umrun: {
        attack: { key: "umrun_attack", start: 0, end: 16 },
        walk: { key: "umrun_walkcycle", start: 0, end: 6 },
    }
};