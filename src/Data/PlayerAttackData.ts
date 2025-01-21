export class PlayerAttackData {
    public attackDamage: number;
    public attackDamageMultiplier: number;
    public attackedEnemyID: string;

    constructor(attackDamage: number, attackedEnemyID: string, attackDamageMultiplier: number) {
        this.attackedEnemyID = attackedEnemyID;
        this.attackDamageMultiplier = attackDamageMultiplier;
        this.attackDamage = attackDamage * this.attackDamageMultiplier;
    }
}