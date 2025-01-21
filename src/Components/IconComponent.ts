import { Component } from "./Component.ts";

/**
 * The `IconComponent` represents a component that stores information about an icon.
 * It is used in an ECS to associate entities with an icon image, including its dimensions and functionality.
 */
export class IconComponent implements Component {
    /**
     * The key of the icon image to associate with the entity.
     * @type {string}
     */
    public iconKey: string;

    /**
     * The width of the icon.
     * @type {number}
     */
    public width: number;

    /**
     * The height of the icon.
     * @type {number}
     */
    public height: number;

    /**
     * Whether the icon is a selector.
     * @type {boolean}
     */
    public isASelector: boolean;

    /**
     * Creates an instance of the `IconComponent`.
     *
     * @param {string} iconKey - The key of the icon image to associate with the entity.
     * @param {number} width - The width of the icon.
     * @param {number} height - The height of the icon.
     * @param {boolean} isASelector - Indicates whether the icon acts as a selector.
     */
    constructor(iconKey: string, width: number, height: number, isASelector: boolean) {
        this.iconKey = iconKey;
        this.width = width;
        this.height = height;
        this.isASelector = isASelector;
    }
}