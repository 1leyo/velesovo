import { Component } from "./Component.ts";
import { CollectibleType } from "../Constants/CollectibleType.ts";

export class CollectibleTypeComponent implements Component {
    public type: CollectibleType;

    constructor(type: CollectibleType) {
        this.type = type;
    }
}