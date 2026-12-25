import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShoppingList1798200671860 implements MigrationInterface {
  name = 'CreateShoppingList1798200671860';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "shopping_list_items" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "amount" numeric(10,3), "unit" character varying(20), "checked" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_043c112c02fdc1c39fbd619fadb" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7458d5632416c3a82970813084" ON "shopping_list_items"  ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "shopping_list_items" ADD CONSTRAINT "FK_7458d5632416c3a829708130840" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shopping_list_items" DROP CONSTRAINT "FK_7458d5632416c3a829708130840"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_7458d5632416c3a82970813084"`);
    await queryRunner.query(`DROP TABLE "shopping_list_items"`);
  }
}
