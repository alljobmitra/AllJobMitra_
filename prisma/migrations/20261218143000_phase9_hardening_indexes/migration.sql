-- Phase 9 additive search and dashboard indexes
CREATE INDEX IF NOT EXISTS "User_name_idx" ON "User"("name");
CREATE INDEX IF NOT EXISTS "User_createdAt_idx" ON "User"("createdAt");
CREATE INDEX IF NOT EXISTS "JobApplication_status_appliedAt_idx" ON "JobApplication"("status", "appliedAt");
CREATE INDEX IF NOT EXISTS "JobApplication_appliedAt_idx" ON "JobApplication"("appliedAt");
CREATE INDEX IF NOT EXISTS "WorkerLocation_locationUpdatedAt_idx" ON "WorkerLocation"("locationUpdatedAt");
CREATE INDEX IF NOT EXISTS "WorkerServiceProfile_workerProfileId_isActive_idx" ON "WorkerServiceProfile"("workerProfileId", "isActive");
