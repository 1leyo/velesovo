import { Component } from "./Component.ts";
import { Quest } from "../Data/Quest.ts";

export class QuestComponent implements Component {
    public quest: Quest;

    constructor(quest: Quest) {
        this.quest = quest;
    }
}