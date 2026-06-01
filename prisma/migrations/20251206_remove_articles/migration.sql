-- Drop article-related tables now that the feature is removed
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ArticleTag') THEN
    DROP TABLE "ArticleTag" CASCADE;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ArticleImage') THEN
    DROP TABLE "ArticleImage" CASCADE;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Article') THEN
    DROP TABLE "Article" CASCADE;
  END IF;
END $$;
