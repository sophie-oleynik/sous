import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Tag } from './tag.entity.js';

export const normalizeTag = (name: string) => name.trim().toLowerCase().replace(/\s+/g, ' ');

@Injectable()
export class TagsService {
  constructor(@InjectRepository(Tag) private readonly tags: Repository<Tag>) {}

  findAll(): Promise<Tag[]> {
    return this.tags.find({ order: { name: 'ASC' } });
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
