import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Tag } from './tag.entity.js';

export const normalizeTag = (name: string) => name.trim().toLowerCase().replace(/\s+/g, ' ');

@Injectable()
export class TagsService {
  constructor(@InjectRepository(Tag) private readonly tags: Repository<Tag>) {}

  /** Only tags of recipes the user can see, so private tags don't leak to others. */
  findVisible(userId: string): Promise<Tag[]> {
    return this.tags
      .createQueryBuilder('tag')
      .where(
        `EXISTS (
          SELECT 1 FROM recipe_tags rt
          JOIN recipes r ON r.id = rt.recipe_id
          WHERE rt.tag_id = tag.id AND (r.author_id = :userId OR r.is_public)
        )`,
        { userId },
      )
      .orderBy('tag.name', 'ASC')
      .getMany();
  }

  /** Returns tags for the given names, creating the missing ones. */
  async resolve(names: string[]): Promise<Tag[]> {
    const unique = [...new Set(names.map(normalizeTag).filter(Boolean))];
    if (unique.length === 0) return [];

    // "ON CONFLICT DO NOTHING" keeps concurrent requests from failing on the unique name.
    await this.tags
      .createQueryBuilder()
      .insert()
      .values(unique.map((name) => ({ name })))
      .orIgnore()
      .execute();

    return this.tags.findBy({ name: In(unique) });
  }
}
