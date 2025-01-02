/**
 * Represents a color scheme for a menu item.
 * This class defines the colors used for a menu item in its default and selected states.
 */
export class MenuItemColorScheme {
    /**
     * The default color of the menu item, represented as a hex string.
     * Example: "#FFFFFF" for white.
     */
    public default: string;

    /**
     * The color of the menu item when it is selected, represented as a hex string.
     * Example: "#FF0000" for red.
     */
    public whenSelected: string;

    /**
     * Creates an instance of the `MenuItemColorScheme`.
     *
     * @param {string} defaultColor - The default color of the menu item in hex format (e.g., "#FFFFFF").
     * @param {string} whenSelectedColor - The color of the menu item when selected, in hex format (e.g., "#FF0000").
     */
    constructor(defaultColor: string, whenSelectedColor: string) {
        this.default = defaultColor;
        this.whenSelected = whenSelectedColor;
    }
}