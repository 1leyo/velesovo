import { Component } from "../Components/Component.ts";

export class Entity {
    id: string;
    components: Map<string, Component>;

    constructor(id: string) {
        this.id = id;
        this.components = new Map<string, Component>();
    }
}