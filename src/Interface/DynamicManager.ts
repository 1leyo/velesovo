import {StaticManager} from "./StaticManager.ts";

export interface DynamicManager extends StaticManager {
    onUpdate(): void;
}