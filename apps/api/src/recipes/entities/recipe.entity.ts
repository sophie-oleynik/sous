import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Tag } from '../../tags/tag.entity.js';
import { User } from '../../users/user.entity.js';
import { RecipeIngredient } from './recipe-ingredient.entity.js';
import { RecipeStep } from './recipe-step.entity.js';

@Entity('recipes')
export class Recipe {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'author_id' })
  author?: User;

  @Index()
  @Column({ name: 'author_id', type: 'uuid' })
  authorId!: string;

  @Column({ type: 'varchar', length: 120 })
  title!: string;

  @Column({ type: 'varchar', length: 2000, default: '' })
  description!: string;

  @Column({ type: 'int' })
  servings!: number;

  @Column({ name: 'prep_minutes', type: 'int', default: 0 })
  prepMinutes!: number;

  @Column({ name: 'cook_minutes', type: 'int', default: 0 })
  cookMinutes!: number;

  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic!: boolean;

  @OneToMany(() => RecipeIngredient, (ingredient) => ingredient.recipe, { cascade: true })
  ingredients?: RecipeIngredient[];

  @OneToMany(() => RecipeStep, (step) => step.recipe, { cascade: true })
  steps?: RecipeStep[];

  @ManyToMany(() => Tag)
  @JoinTable({
    name: 'recipe_tags',
    joinColumn: { name: 'recipe_id' },
    inverseJoinColumn: { name: 'tag_id' },
  })
  tags?: Tag[];

  /** Whether the current viewer saved it. Not a column. */
  isFavorite?: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
