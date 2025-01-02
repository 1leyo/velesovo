export class DialogueInteraction {
    public content: string;
    public isCompleted: boolean;

    constructor(content: string, isCompleted: boolean) {
        this.content = content;
        this.isCompleted = isCompleted;
    }
}