import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Recipe } from './recipe.entity.js';

@Entity('recipe_steps')
export class RecipeStep {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @ManyToOne(() => Recipe, (recipe) => recipe.steps, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'recipe_id' })
  recipe?: Relation<Recipe>;

  @Column({ type: 'varchar', length: 2000 })
  text!: string;

  @Column({ type: 'int' })
  position!: number;
}
