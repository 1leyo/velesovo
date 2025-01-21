import { Component } from "./Component.ts";

/**
 * The `MenuItemComponent` represents the properties of a menu item in a game.
 * This component defines the appearance, position, and interactivity of
 * a menu item in an Entity-Component-System (ECS).
 */
export class MenuItemComponent implements Component {
    /**
     * The text content of the menu item.
     * @type {string}
     */
    public content: string;

    /**
     * The font size used to render the menu item text.
     * @type {number}
     */
    public fontSize: number;

    /**
     * The font family used to render the menu item text.
     * @type {string}
     */
    public fontFamily: string;

    /**
     * The color of the menu item text.
     * @type {string}
     */
    public color: string;

    /**
     * The horizontal origin point for positioning the menu item.
     * @type {number}
     */
    public originX: number;

    /**
     * The vertical origin point for positioning the menu item.
     * @type {number}
     */
    public originY: number;

    /**
     * Indicates whether the menu item can be selected.
     * @type {boolean}
     */
    public isSelectable: boolean;

    /**
     * Creates a new instance of the `MenuItemComponent`.
     *
     * @param {string} content - The text content of the menu item.
     * @param {number} fontSize - The font size of the menu item text.
     * @param {string} fontFamily - The font family of the menu item text.
     * @param {string} color - The color of the menu item text.
     * @param {number} originX - The horizontal origin point for positioning the menu item.
     * @param {number} originY - The vertical origin point for positioning the menu item.
     * @param {boolean} isSelectable - Indicates if the menu item can be selected.
     */
    constructor(
        content: string,
        fontSize: number,
        fontFamily: string,
        color: string,
        originX: number,
        originY: number,
        isSelectable: boolean
    ) {
        this.content = content;
        this.fontSize = fontSize;
        this.fontFamily = fontFamily;
        this.color = color;
        this.originX = originX;
        this.originY = originY;
        this.isSelectable = isSelectable;
    }
}