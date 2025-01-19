import { Component } from "./Component.ts";

/**
 * Represents a component that stores information for an icon.
 * This component is used in an ECS to associate entities with an icon image.
 */
export class IconComponent implements Component {
    public iconKey: string;
    public width: number;
    public height: number;
    public isASelector: boolean;

    /**
     * Creates an instance of the `IconComponent`.
     *
     * @param {string} iconKey - The key of the icon image to associate with the entity.
     * @param {number} width - The width of the icon.
     * @param {number} height - The height of the icon.
     * @param {boolean} isASelector - If the icon is a selector.
     */
    constructor(iconKey: string, width: number, height: number, isASelector: boolean) {
        this.iconKey = iconKey;
        this.width = width;
        this.height = height;
        this.isASelector = isASelector;
    }
}