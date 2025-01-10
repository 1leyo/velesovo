export class PlayerAttackData {
    public attackDamage: number;
    public attackedEnemyID: string;

    constructor(attackDamage: number, attackedEnemyID: string) {
        this.attackDamage = attackDamage;
        this.attackedEnemyID = attackedEnemyID;
    }
}