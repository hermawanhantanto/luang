-- DropIndex
DROP INDEX "activities_routine_id_idx";

-- CreateIndex
CREATE UNIQUE INDEX "activities_routine_id_date_key" ON "activities"("routine_id", "date");
