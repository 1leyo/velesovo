export class DialogueInteractionCondition {
    public collectibleKey: string;
    public amountNeeded: number;
    public rejectionMessage: string;

    constructor(collectibleKey: string, amountNeeded: number, rejectionMessage: string) {
        this.collectibleKey = collectibleKey;
        this.amountNeeded = amountNeeded;
        this.rejectionMessage = rejectionMessage;
    }
}