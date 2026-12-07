import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796649684349 implements MigrationInterface {
  name = 'InitialSchema1796649684349';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Hand edit: SET NULL ("assignee_id") (PG 15+) on fk_tasks_assignee_membership.
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "email" character varying(254) NOT NULL, "full_name" character varying(100) NOT NULL, "password_hash" character varying(255) NOT NULL, "deactivated_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "uq_users_email" UNIQUE ("email"), CONSTRAINT "ck_users_email_lowercase" CHECK ("email" = lower("email")), CONSTRAINT "ck_users_email_format" CHECK ("email" ~ '^[^@\\s]+@[^@\\s]+$'), CONSTRAINT "ck_users_full_name_not_blank" CHECK (btrim("full_name") <> ''), CONSTRAINT "pk_users" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(200) NOT NULL, "description" text, "owner_id" uuid NOT NULL, "archived_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "ck_projects_name_not_blank" CHECK (btrim("name") <> ''), CONSTRAINT "ck_projects_archived_after_created" CHECK ("archived_at" IS NULL OR "archived_at" >= "created_at"), CONSTRAINT "pk_projects" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_projects_owner_id" ON "projects"  ("owner_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."project_role" AS ENUM('manager', 'member', 'viewer')`,
    );
    await queryRunner.query(
      `CREATE TABLE "project_members" ("project_id" uuid NOT NULL, "user_id" uuid NOT NULL, "role" "public"."project_role" NOT NULL DEFAULT 'member', "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "pk_project_members" PRIMARY KEY ("project_id", "user_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_project_members_user_id" ON "project_members"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."task_status" AS ENUM('todo', 'in_progress', 'in_review', 'done', 'cancelled')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."task_priority" AS ENUM('low', 'medium', 'high', 'critical')`,
    );
    await queryRunner.query(
      `CREATE TABLE "tasks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "project_id" uuid NOT NULL, "title" character varying(255) NOT NULL, "description" text, "status" "public"."task_status" NOT NULL DEFAULT 'todo', "priority" "public"."task_priority" NOT NULL DEFAULT 'medium', "reporter_id" uuid NOT NULL, "assignee_id" uuid, "due_date" TIMESTAMP WITH TIME ZONE, CONSTRAINT "ck_tasks_title_not_blank" CHECK (btrim("title") <> ''), CONSTRAINT "pk_tasks" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tasks_project_id_status" ON "tasks"  ("project_id", "status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tasks_project_id_assignee_id" ON "tasks"  ("project_id", "assignee_id") WHERE "assignee_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tasks_assignee_id_status" ON "tasks"  ("assignee_id", "status") WHERE "assignee_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tasks_reporter_id" ON "tasks"  ("reporter_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tasks_project_id_due_date_open" ON "tasks"  ("project_id", "due_date") WHERE "due_date" IS NOT NULL AND "status" NOT IN ('done', 'cancelled')`,
    );
    await queryRunner.query(
      `CREATE TABLE "comments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "task_id" uuid NOT NULL, "author_id" uuid NOT NULL, "body" text NOT NULL, CONSTRAINT "ck_comments_body_not_blank" CHECK (btrim("body") <> ''), CONSTRAINT "ck_comments_body_length" CHECK (char_length("body") <= 10000), CONSTRAINT "pk_comments" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_comments_task_id_created_at" ON "comments"  ("task_id", "created_at", "id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_comments_author_id" ON "comments"  ("author_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "attachments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "task_id" uuid NOT NULL, "uploaded_by_id" uuid NOT NULL, "file_name" character varying(255) NOT NULL, "content_type" character varying(255) NOT NULL, "size_bytes" bigint NOT NULL, "storage_key" character varying(1024) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_attachments_storage_key" UNIQUE ("storage_key"), CONSTRAINT "ck_attachments_file_name_not_blank" CHECK (btrim("file_name") <> ''), CONSTRAINT "ck_attachments_storage_key_not_blank" CHECK (btrim("storage_key") <> ''), CONSTRAINT "ck_attachments_content_type_format" CHECK ("content_type" ~ '^[^/\\s]+/[^/\\s]+'), CONSTRAINT "ck_attachments_size_bytes_range" CHECK ("size_bytes" BETWEEN 0 AND 9007199254740991), CONSTRAINT "pk_attachments" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_attachments_task_id_created_at" ON "attachments"  ("task_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_attachments_uploaded_by_id" ON "attachments"  ("uploaded_by_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "fk_projects_owner_id" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "fk_projects_owner_membership" FOREIGN KEY ("id", "owner_id") REFERENCES "project_members"("project_id","user_id") ON DELETE NO ACTION ON UPDATE NO ACTION DEFERRABLE INITIALLY DEFERRED`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_members" ADD CONSTRAINT "fk_project_members_project_id" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_members" ADD CONSTRAINT "fk_project_members_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "fk_tasks_project_id" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "fk_tasks_reporter_id" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "fk_tasks_assignee_membership" FOREIGN KEY ("project_id", "assignee_id") REFERENCES "project_members"("project_id","user_id") ON DELETE SET NULL ("assignee_id") ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "fk_comments_task_id" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "fk_comments_author_id" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "attachments" ADD CONSTRAINT "fk_attachments_task_id" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "attachments" ADD CONSTRAINT "fk_attachments_uploaded_by_id" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "attachments" DROP CONSTRAINT "fk_attachments_uploaded_by_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attachments" DROP CONSTRAINT "fk_attachments_task_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "fk_comments_author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "fk_comments_task_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "fk_tasks_assignee_membership"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "fk_tasks_reporter_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "fk_tasks_project_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_members" DROP CONSTRAINT "fk_project_members_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_members" DROP CONSTRAINT "fk_project_members_project_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "fk_projects_owner_membership"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "fk_projects_owner_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."ix_attachments_uploaded_by_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."ix_attachments_task_id_created_at"`,
    );
    await queryRunner.query(`DROP TABLE "attachments"`);
    await queryRunner.query(`DROP INDEX "public"."ix_comments_author_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_comments_task_id_created_at"`,
    );
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_tasks_project_id_due_date_open"`,
    );
    await queryRunner.query(`DROP INDEX "public"."ix_tasks_reporter_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_tasks_assignee_id_status"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."ix_tasks_project_id_assignee_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."ix_tasks_project_id_status"`);
    await queryRunner.query(`DROP TABLE "tasks"`);
    await queryRunner.query(`DROP TYPE "public"."task_priority"`);
    await queryRunner.query(`DROP TYPE "public"."task_status"`);
    await queryRunner.query(`DROP INDEX "public"."ix_project_members_user_id"`);
    await queryRunner.query(`DROP TABLE "project_members"`);
    await queryRunner.query(`DROP TYPE "public"."project_role"`);
    await queryRunner.query(`DROP INDEX "public"."ix_projects_owner_id"`);
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
