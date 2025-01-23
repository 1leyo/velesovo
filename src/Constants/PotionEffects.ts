/**
 * Contains static definitions for various potion effects and their properties.
 */
export class PotionEffects {
    public static readonly EFFECTS: { [key: string]:
            { healthChange?: number; attackMultiplier?: number; damageReduction?: number }  } = {
        "collectible_potion_attack": { attackMultiplier: 2 },
        "collectible_potion_defense": { damageReduction: 2 },
        "collectible_potion_health": {  healthChange: 40 },
        "collectible_potion_attack_strong": { attackMultiplier: 4 },
        "collectible_potion_defense_strong": { damageReduction: 4 },
        "collectible_potion_health_strong": {  healthChange: 80 }
    };
}