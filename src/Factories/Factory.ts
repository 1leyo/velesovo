/**
 * Interface Factory
 *
 * Groups individual factories responsible for creating entities.
 * Factories are classes that handle the creation of entities to keep scenes
 * clean and maintain clear separation of concerns.
 *
 * @interface Factory
 */
export interface Factory {
    /**
     * Initiates the creation of the respective entities.
     * Implementing classes define the specific logic for entity creation.
     */
    create(): void;
}