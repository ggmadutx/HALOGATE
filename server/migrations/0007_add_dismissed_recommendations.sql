/**
 * Migration: Add Dismissed Recommendations Table
 *
 * Stores user dismissals of AI recommendations so they don't reappear
 * on subsequent page loads.
 */

CREATE TABLE IF NOT EXISTS dismissed_recommendations (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  organization_id VARCHAR(255) NOT NULL,
  recommendation_id VARCHAR(255) NOT NULL,
  recommendation_type VARCHAR(100) NOT NULL,
  recommendation_category VARCHAR(100),
  dismissed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reason VARCHAR(500),
  UNIQUE (user_id, recommendation_id)
);

CREATE INDEX idx_dismissed_recommendations_user_org
  ON dismissed_recommendations(user_id, organization_id);

CREATE INDEX idx_dismissed_recommendations_org
  ON dismissed_recommendations(organization_id);

CREATE INDEX idx_dismissed_recommendations_dismissed_at
  ON dismissed_recommendations(dismissed_at);

COMMENT ON TABLE dismissed_recommendations IS 'Stores AI recommendation dismissals to prevent re-showing';
COMMENT ON COLUMN dismissed_recommendations.user_id IS 'User who dismissed the recommendation';
COMMENT ON COLUMN dismissed_recommendations.organization_id IS 'Organization context for the dismissal';
COMMENT ON COLUMN dismissed_recommendations.recommendation_id IS 'Unique ID of the dismissed recommendation';
COMMENT ON COLUMN dismissed_recommendations.recommendation_type IS 'Type: critical, high, medium, low';
COMMENT ON COLUMN dismissed_recommendations.recommendation_category IS 'Category: Evidence, Policies, Controls, etc.';
COMMENT ON COLUMN dismissed_recommendations.dismissed_at IS 'When the recommendation was dismissed';
COMMENT ON COLUMN dismissed_recommendations.reason IS 'Optional reason for dismissal (for analytics)';
