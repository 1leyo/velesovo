export class MenuItemColorScheme {
    public default: string;
    public whenSelected: string;

    constructor(defaultColor: string, whenSelectedColor: string) {
        this.default = defaultColor;
        this.whenSelected = whenSelectedColor;
    }
}