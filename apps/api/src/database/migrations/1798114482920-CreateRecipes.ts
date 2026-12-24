import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRecipes1798114482920 implements MigrationInterface {
  name = 'CreateRecipes1798114482920';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "tags" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(40) NOT NULL, CONSTRAINT "UQ_d90243459a697eadb8ad56e9092" UNIQUE ("name"), CONSTRAINT "PK_e7dc17249a1148a1970748eda99" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "recipe_steps" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "text" character varying(2000) NOT NULL, "position" integer NOT NULL, "recipe_id" uuid NOT NULL, CONSTRAINT "PK_6fa74d528684e8dc16bfe8582f2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_38ada029d0ae403b4d552c8852" ON "recipe_steps"  ("recipe_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "recipes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "author_id" uuid NOT NULL, "title" character varying(120) NOT NULL, "description" character varying(2000) NOT NULL DEFAULT '', "servings" integer NOT NULL, "prep_minutes" integer NOT NULL DEFAULT '0', "cook_minutes" integer NOT NULL DEFAULT '0', "is_public" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_8f09680a51bf3669c1598a21682" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_266ecb7f0041e1327919f36f96" ON "recipes"  ("author_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "recipe_ingredients" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(100) NOT NULL, "amount" numeric(10,3), "unit" character varying(20), "position" integer NOT NULL, "recipe_id" uuid NOT NULL, CONSTRAINT "PK_8f15a314e55970414fc92ffb532" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f240137e0e13bed80bdf64fed5" ON "recipe_ingredients"  ("recipe_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "recipe_tags" ("recipe_id" uuid NOT NULL, "tag_id" uuid NOT NULL, CONSTRAINT "PK_01345664192b9ae436dfb055aa3" PRIMARY KEY ("recipe_id", "tag_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_debe611aa6b0e4876f0c6ec77a" ON "recipe_tags"  ("recipe_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_03a9973d20215e31676a3d9093" ON "recipe_tags"  ("tag_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_steps" ADD CONSTRAINT "FK_38ada029d0ae403b4d552c88527" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipes" ADD CONSTRAINT "FK_266ecb7f0041e1327919f36f964" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_ingredients" ADD CONSTRAINT "FK_f240137e0e13bed80bdf64fed53" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_tags" ADD CONSTRAINT "FK_debe611aa6b0e4876f0c6ec77a9" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_tags" ADD CONSTRAINT "FK_03a9973d20215e31676a3d90937" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "recipe_tags" DROP CONSTRAINT "FK_03a9973d20215e31676a3d90937"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_tags" DROP CONSTRAINT "FK_debe611aa6b0e4876f0c6ec77a9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_ingredients" DROP CONSTRAINT "FK_f240137e0e13bed80bdf64fed53"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipes" DROP CONSTRAINT "FK_266ecb7f0041e1327919f36f964"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recipe_steps" DROP CONSTRAINT "FK_38ada029d0ae403b4d552c88527"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_03a9973d20215e31676a3d9093"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_debe611aa6b0e4876f0c6ec77a"`);
    await queryRunner.query(`DROP TABLE "recipe_tags"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_f240137e0e13bed80bdf64fed5"`);
    await queryRunner.query(`DROP TABLE "recipe_ingredients"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_266ecb7f0041e1327919f36f96"`);
    await queryRunner.query(`DROP TABLE "recipes"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_38ada029d0ae403b4d552c8852"`);
    await queryRunner.query(`DROP TABLE "recipe_steps"`);
    await queryRunner.query(`DROP TABLE "tags"`);
  }
}
