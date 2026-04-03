-- Migration: 007_enforce_tenant_rls.sql
-- Description: Automatically enables Row Level Security on all schema tables containing an organizationId column.

DO $$ 
DECLARE
  t_name TEXT;
BEGIN
  -- Handle 'organizationId' column schema conventions
  FOR t_name IN 
    SELECT table_name 
    FROM information_schema.columns 
    WHERE column_name = 'organizationId' AND table_schema = 'public'
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t_name);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', t_name);
    EXECUTE format('
      CREATE POLICY tenant_isolation_policy ON %I
        AS RESTRICTIVE FOR ALL
        USING (
          current_setting(''app.current_tenant'', true) IS NOT NULL AND
          current_setting(''app.current_tenant'', true) != '''' AND
          (
            "organizationId"::text = current_setting(''app.current_tenant'', true)
            OR current_setting(''app.current_tenant'', true) = ''system_bypass'' -- For internal seeding / background jobs
          )
        );
    ', t_name);
  END LOOP;

  -- Handle 'organization_id' column schema conventions (if any exist)
  FOR t_name IN 
    SELECT table_name 
    FROM information_schema.columns 
    WHERE column_name = 'organization_id' AND table_schema = 'public'
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t_name);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy_snake ON %I;', t_name);
    EXECUTE format('
      CREATE POLICY tenant_isolation_policy_snake ON %I
        AS RESTRICTIVE FOR ALL
        USING (
          current_setting(''app.current_tenant'', true) IS NOT NULL AND
          current_setting(''app.current_tenant'', true) != '''' AND
          (
            "organization_id"::text = current_setting(''app.current_tenant'', true)
            OR current_setting(''app.current_tenant'', true) = ''system_bypass''
          )
        );
    ', t_name);
  END LOOP;
END $$;
