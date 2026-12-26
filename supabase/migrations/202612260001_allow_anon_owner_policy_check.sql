-- Allow anonymous reads to evaluate RLS policies that include the owner check.
-- The function is SECURITY DEFINER, uses an empty search_path, and returns only
-- whether auth.uid() matches the single locked platform-owner identity.
-- For anonymous requests auth.uid() is NULL, so this safely returns false.
GRANT EXECUTE ON FUNCTION private.is_platform_admin() TO anon;
