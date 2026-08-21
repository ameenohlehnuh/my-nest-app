import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatusToStudents1786294475854 implements MigrationInterface {
    name = 'AddStatusToStudents1786294475854'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "students" ADD "status" character varying NOT NULL DEFAULT 'active'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "students" DROP COLUMN "status"`);
    }

}
