# Disaster recovery

## Backup plan

Use provider-managed automated PostgreSQL backups with point-in-time recovery when available. Configure the backup frequency and retention to meet jurisdiction and business requirements. Store private document and resume files in versioned object storage or encrypted backups with separate retention controls.

## Restore procedure

1. Stop writes and enable maintenance mode.
2. Identify the last verified recovery point.
3. Restore PostgreSQL to an isolated recovery environment.
4. Restore private object storage to the recovery environment.
5. Validate schema, migrations, referential integrity and critical financial ledgers.
6. Run application smoke tests.
7. Switch DNS or application database configuration to the recovered environment.
8. Review webhook, payment and background-job replay state before enabling writes.

## Incident response

Record incident time, affected systems, actor, root cause, data exposure, rollback decision and notification requirements. Never claim backups or recovery targets exist until provider configuration and restoration tests are verified.
