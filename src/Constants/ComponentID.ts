/**
 * Enum representing the unique identifiers for components in the Entity-Component-System (ECS).
 *
 * This enum is used to guarantee type safety when managing components in entities.
 * By using these unique and predefined component IDs, developers can avoid issues
 * related to hardcoded strings, ensuring that only valid component types are referenced.
 *
 * The enum helps to consistently manage and access components attached to entities.
 * It ensures that components such as `Input`, `Position`, `Sprite`, and others are
 * correctly assigned and retrieved within the ECS architecture.
 *
 * It is essential when adding, retrieving, or checking components on entities, ensuring
 * that operations are performed on the correct components.
 *
 * The values of the enum are the string IDs used to store and retrieve the components
 * associated with entities. The enum values ensure that operations are consistent
 * and type-safe across the application.
 */
export enum ComponentID {
    INPUT = "Input",
    POSITION = "Position",
    SPRITE = "Sprite",
    TILEMAP = "Tilemap",
    TILESET = "Tileset",
    VELOCITY = "Velocity",
    BG_SOUND = "BgSound",
    COLLECTIBLE = "Collectible",
    INVENTORY = "Inventory",
    COLLECTIBLE_TYPE = "CollectibleType",
    VISIBILITY = "Visibility",
    MENUITEM = "MenuItem",
    BGIMAGE = "BgImage",
    ICON = "Icon",
    DIALOGUE = "Dialogue",
    GUI_TEXT = "GUIText",
    IMAGE = "Image",
    QUEST = "Quest",
    TRIGGER = "Trigger",
    ID = "IDComponent",
    HEALTH = "Health",
    ATTACK_DAMAGE = "AttackDamage",
    GUI_CONTAINER = "GUIContainer",
    GUI_IMAGE = "GUIImage",
    GUI_SHAPE = "GUIShape",
    ACTIVE = "ActivityStatus",
    TYPE = "Type",
    NAME = "Name",
    ENEMY_TYPE = "enemyType",
    MAGIC = "Magic",
    STATUS = "Status",
    ACTION_KEY = "ActionKey",
    ACTION_PROMPT = "ActionPrompt ",
    VIDEO = "Video",
    INSTRUCTION_CONTENT = "InstructionContent"
}