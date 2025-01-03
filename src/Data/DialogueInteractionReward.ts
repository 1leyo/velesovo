export class DialogueInteractionReward {
    public rewardKey: string;
    public amount: number;

    constructor(rewardKey: string, rewardAmount: number) {
        this.rewardKey = rewardKey;
        this.amount = rewardAmount;
    }
}