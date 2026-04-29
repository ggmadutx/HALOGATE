-- Performance indexes for the Bitcoin anchoring and verification pipeline
-- These tables are queried heavily by:
--   - pollPendingAnchors()      every 15 minutes
--   - runAnchoringCycle()       monthly + on-demand admin trigger
--   - generateVerificationPackage()  on every certificate request
--   - getAnchorHistory / getPackagesForOrg  on every tenant dashboard load

-- bitcoin_anchors
CREATE INDEX IF NOT EXISTS idx_bitcoin_anchors_status_type
  ON bitcoin_anchors (status, anchor_type, is_simulated);

CREATE INDEX IF NOT EXISTS idx_bitcoin_anchors_org_id
  ON bitcoin_anchors (org_id)
  WHERE org_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_bitcoin_anchors_tx_id
  ON bitcoin_anchors (bitcoin_tx_id)
  WHERE bitcoin_tx_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_bitcoin_anchors_merkle_root
  ON bitcoin_anchors (merkle_root, anchor_type);

CREATE INDEX IF NOT EXISTS idx_bitcoin_anchors_signing_mode
  ON bitcoin_anchors (signing_mode);

-- merkle_proofs
CREATE INDEX IF NOT EXISTS idx_merkle_proofs_document_hash
  ON merkle_proofs (document_hash);

CREATE INDEX IF NOT EXISTS idx_merkle_proofs_tree_id
  ON merkle_proofs (tree_id);

-- merkle_trees
CREATE INDEX IF NOT EXISTS idx_merkle_trees_org_id
  ON merkle_trees (org_id)
  WHERE org_id IS NOT NULL;

-- evidence_verification_packages
CREATE INDEX IF NOT EXISTS idx_evidence_packages_org_id
  ON evidence_verification_packages (org_id);

CREATE INDEX IF NOT EXISTS idx_evidence_packages_certificate_id
  ON evidence_verification_packages (certificate_id);

CREATE INDEX IF NOT EXISTS idx_evidence_packages_document_hash
  ON evidence_verification_packages (document_hash);

-- evidence_chain_entries (used by bridgeToEvidenceChain + compileEvidenceChainTrees)
CREATE INDEX IF NOT EXISTS idx_evidence_chain_entries_org_chain_seq
  ON evidence_chain_entries (org_profile_id, chain_id, sequence_number DESC);

CREATE INDEX IF NOT EXISTS idx_evidence_chain_entries_unanchored
  ON evidence_chain_entries (anchored_to_blockchain, org_profile_id)
  WHERE anchored_to_blockchain = FALSE;
