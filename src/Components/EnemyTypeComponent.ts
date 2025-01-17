export class EnemyTypeComponent {
    public enemyType: "boss" | "minion";

    constructor(enemyType: "boss" | "minion") {
        this.enemyType = enemyType;
    }
}