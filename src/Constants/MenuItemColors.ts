import { MenuItemColorScheme } from "../Data/MenuItemColorScheme.ts";

/**
 * Contains predefined color schemes for menu items.
 * This class stores static color schemes for different scenes in the game.
 */
export class MenuItemColors {
    static readonly MAIN_MENU_SCENE: MenuItemColorScheme = new MenuItemColorScheme("#FFFFFF", "#FFFFFF");
    static readonly PAUSE_MENU_LW: MenuItemColorScheme = new MenuItemColorScheme("#849441", "#E36063");
    static readonly PAUSE_MENU_DW: MenuItemColorScheme = new MenuItemColorScheme ("#90B1BC", "#E36063");
    static readonly LEVEL_MENU_SCENE: MenuItemColorScheme = new MenuItemColorScheme ("#849441", "#849441");
}