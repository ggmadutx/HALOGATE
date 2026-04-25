# Gap Analysis: HIGH Priority #2 - Policy Draft and Revision Workflow

**Gap ID**: HIGH-002
**Date Analyzed**: January 17, 2026
**Status**: ⚠️ **ARCHITECTURAL GAP IDENTIFIED**
**Priority**: HIGH
**Impact**: Compliance Risk, Audit Trail Integrity, Version Control

---

## Executive Summary

Investigation reveals a **partial implementation** of the policy revision workflow. The backend infrastructure for policy drafts and revisions exists and is complete, but the frontend does not utilize it. This creates an architectural gap where:

1. ✅ Backend supports revision drafts (drafts linked to existing policies)
2. ❌ Frontend directly edits published policies without creating revision drafts
3. ⚠️ Version control exists but may be incomplete without draft workflow

**Recommendation**: **Implement frontend revision workflow** OR **Document direct-edit as intentional design** with compensating controls.

---

## Gap Description

### Current Implementation

#### Backend (✅ COMPLETE)

**Schema** (`shared/schema.ts:1187-1214`):

```typescript
export const policyDrafts = pgTable(
  "policy_drafts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),
    policyId: varchar("policy_id").references(() => policies.id, { onDelete: "cascade" }), // HIGH FIX #2
    title: varchar("title").notNull(),
    type: varchar("type").notNull(),
    content: text("content"),
    author: varchar("author").notNull(),
    templateId: varchar("template_id"),
    completionPercent: integer("completion_percent").default(0),
    reviewers: text("reviewers").array(),
    status: varchar("status").default("in_progress"),
    feedback: text("feedback"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("policy_drafts_org_profile_id_idx").on(table.orgProfileId),
    index("policy_drafts_policy_id_idx").on(table.policyId), // Index for finding drafts of a policy
    index("policy_drafts_org_status_idx").on(table.orgProfileId, table.status),
  ],
);
```

**Key Features**:

- `policyId` field exists with foreign key reference
- Cascade delete when parent policy is deleted
- Indexed for performance

**Publish Route** (`server/routes.ts:43413-43501`):

```typescript
// POST /api/policy-drafts/:id/publish
if (draft.policyId) {
  // This is a revision draft - update existing policy with new version
  const existingPolicy = await storage.getPolicy(draft.policyId);

  // Calculate next version (increment minor version)
  const [major, minor] = (existingPolicy.version || "1.0").split(".").map(Number);
  const nextVersion = `${major}.${minor + 1}`;

  policy = await storage.updatePolicy(draft.policyId, {
    title: draft.title,
    type: draft.type,
    content: draft.content || "",
    version: nextVersion,
    status: "published",
    publishedAt: now,
  });

  // Create version history entry
  await storage.createPolicyVersionHistory({
    policyId: policy.id,
    version: nextVersion,
    changeType: "revised",
    author: draft.author,
    summary: "Policy revised from draft",
    changes: ["Policy content updated via draft revision"],
  });
} else {
  // New policy from scratch
  // ... create new policy logic
}
```

**Features**:

- Detects revision drafts via `policyId`
- Auto-increments version number
- Creates version history entry
- Preserves audit trail

#### Frontend (❌ INCOMPLETE)

**Policy Creation** (`client/src/pages/PolicyWorkspace.tsx:400-409`):

```typescript
const handleCreateFromTemplate = (template: PolicyTemplate) => {
  createDraftMutation.mutate({
    title: template.name,
    type: template.category,
    status: "in_progress",
    completionPercent: 10,
    content: template.content || "",
    templateId: template.id,
    // ❌ No policyId - correct for new policies
  });
  setSelectedTemplate(null);
};
```

**Policy Editing** (`client/src/pages/PolicyDetail.tsx:70-99`):

```typescript
const updatePolicyMutation = useMutation({
  mutationFn: async (content: string) => {
    return apiRequest("PATCH", `/api/policies/${id}`, { content });
    // ❌ Direct PATCH to policy - bypasses draft workflow
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/policies", id] });
    queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
    setIsEditing(false);
    toast({
      title: "Policy Updated",
      description: "Your changes have been saved successfully.",
    });
  },
});

const handleEdit = () => {
  setEditedContent(policy?.content || "");
  setIsEditing(true);
  // ❌ Edits policy directly without creating revision draft
};
```

**Issue**: When users click "Edit Policy" (line 1024), they directly modify the published policy without going through the draft/revision workflow.

---

## Risk Assessment

### Compliance Risks

#### ISO 27001 A.18.1.3 (Protection of records)

**Requirement**: Establish procedures for identification, storage, protection, retrieval, retention and disposal of records.

**Current State**:

- ⚠️ Direct editing may not create complete audit trail
- ⚠️ Version history may not capture all changes if direct PATCH is used

**Risk Level**: MEDIUM

#### SOC 2 CC6.1 (Logical and Physical Access Controls)

**Requirement**: Management segregates duties and enforces change control procedures.

**Current State**:

- ⚠️ No segregation between draft creation and publication
- ⚠️ No review workflow if direct edit is used

**Risk Level**: MEDIUM

#### GDPR Article 24 (Responsibility of the controller)

**Requirement**: Implement appropriate technical and organizational measures to ensure and demonstrate compliance.

**Current State**:

- ⚠️ Policy changes may not be fully documented
- ⚠️ Audit trail may be incomplete

**Risk Level**: LOW-MEDIUM

### Operational Risks

1. **Audit Trail Gaps**:
   - Direct edits may not capture who changed what and why
   - Version history may be incomplete
   - **Severity**: MEDIUM

2. **No Review Process**:
   - Published policies can be edited without review
   - No approval workflow for changes
   - **Severity**: MEDIUM

3. **Version Control**:
   - Minor vs. major version increments may not be tracked
   - Revision history may not reflect draft iterations
   - **Severity**: LOW

4. **Multi-Author Collaboration**:
   - Draft workflow allows multiple reviewers
   - Direct editing doesn't support collaboration
   - **Severity**: LOW

---

## Root Cause Analysis

### Why This Gap Exists

1. **Phased Implementation**: Backend completed but frontend not yet integrated
2. **Design Decision**: Direct editing may be intentional for simplicity
3. **Incomplete Requirements**: Revision workflow requirements not fully specified

### Why It Wasn't Caught Earlier

1. Backend schema comment says "HIGH FIX #2" - suggests it was addressed
2. Publish route correctly implements revision logic
3. Frontend works functionally (policies can be edited)
4. Gap is architectural, not functional

---

## Proposed Solutions

### Option 1: Implement Full Revision Workflow (RECOMMENDED)

**Approach**: Update frontend to use revision draft workflow for editing published policies.

#### Implementation Steps

**Step 1**: Add "Create Revision" button to PolicyDetail page

```typescript
// In PolicyDetail.tsx
const createRevisionDraftMutation = useMutation({
  mutationFn: async () => {
    return apiRequest("POST", "/api/policy-drafts", {
      policyId: policy.id, // ✅ Link to existing policy
      title: policy.title,
      type: policy.type,
      content: policy.content,
      status: "in_progress",
      completionPercent: 0,
    });
  },
  onSuccess: (newDraft) => {
    navigate(`/policy-drafts/${newDraft.id}`);
    toast({
      title: "Revision Draft Created",
      description: "You can now edit this policy safely in draft mode.",
    });
  },
});

const handleCreateRevision = () => {
  createRevisionDraftMutation.mutate();
};
```

**Step 2**: Create PolicyDraftEditor page

```typescript
// New file: client/src/pages/PolicyDraftEditor.tsx
export default function PolicyDraftEditor() {
  const params = useParams();
  const draftId = params.id;

  const { data: draft } = useQuery({
    queryKey: ["/api/policy-drafts", draftId],
  });

  const { data: originalPolicy } = useQuery({
    queryKey: ["/api/policies", draft?.policyId],
    enabled: !!draft?.policyId,
  });

  const updateDraftMutation = useMutation({
    mutationFn: (updates) => apiRequest("PATCH", `/api/policy-drafts/${draftId}`, updates),
  });

  const publishDraftMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/policy-drafts/${draftId}/publish`),
    onSuccess: () => {
      toast({ title: "Published", description: "Revision published as new version" });
      navigate(`/policies/${draft.policyId}`);
    },
  });

  // ... editor UI with preview of original policy
}
```

**Step 3**: Update PolicyDetail to prevent direct editing of published policies

```typescript
// In PolicyDetail.tsx
const handleEdit = () => {
  if (policy.status === "published" || policy.status === "active") {
    // ✅ Force revision workflow for published policies
    toast({
      title: "Create Revision",
      description: "Published policies must be revised through draft workflow.",
      variant: "default",
    });
    createRevisionDraftMutation.mutate();
  } else {
    // Allow direct editing for draft policies
    setEditedContent(policy?.content || "");
    setIsEditing(true);
  }
};
```

**Step 4**: Add review workflow

```typescript
// In PolicyDraftEditor.tsx
const submitForReviewMutation = useMutation({
  mutationFn: () =>
    apiRequest("PATCH", `/api/policy-drafts/${draftId}`, {
      status: "pending_review",
      reviewers: selectedReviewers,
    }),
});

// Add reviewers assignment UI
// Add review/approval UI for reviewers
// Require approval before publish (optional)
```

**Benefits**:

- ✅ Complete audit trail
- ✅ Segregation of duties (drafters vs. approvers)
- ✅ Review workflow for policy changes
- ✅ Utilizes existing backend infrastructure
- ✅ Better version control
- ✅ Multi-author collaboration support

**Effort**: 2-3 days development + testing

**Risks**: None (backward compatible, existing routes work)

---

### Option 2: Document Direct-Edit as Intentional Design

**Approach**: If direct editing is intentional, implement compensating controls and document decision.

#### Implementation Steps

**Step 1**: Add version history on direct edits

```typescript
// In server/routes.ts PATCH /api/policies/:id
app.patch("/api/policies/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  const user = req.user as any;

  // Get current policy
  const existingPolicy = await storage.getPolicy(id);

  // Update policy
  const updated = await storage.updatePolicy(id, req.body);

  // ✅ CREATE VERSION HISTORY ENTRY
  if (req.body.content && req.body.content !== existingPolicy.content) {
    // Increment version
    const [major, minor] = (existingPolicy.version || "1.0").split(".").map(Number);
    const nextVersion = `${major}.${minor + 1}`;

    await storage.updatePolicy(id, { version: nextVersion });

    await storage.createPolicyVersionHistory({
      policyId: id,
      version: nextVersion,
      changeType: "edited",
      author: user.email || user.claims?.sub,
      summary: "Policy content edited directly",
      changes: ["Content modified via direct edit"],
    });
  }

  res.json(updated);
});
```

**Step 2**: Add audit logging for direct edits

```typescript
// In PolicyDetail.tsx
const updatePolicyMutation = useMutation({
  mutationFn: async (content: string) => {
    // ✅ Include change metadata
    return apiRequest("PATCH", `/api/policies/${id}`, {
      content,
      lastEditedBy: user.email,
      editReason: editReason, // Add reason input field
    });
  },
});

// Add "Reason for change" input field
<Textarea
  placeholder="Briefly describe your changes..."
  value={editReason}
  onChange={(e) => setEditReason(e.target.value)}
  required
/>
```

**Step 3**: Document design decision

```markdown
## Policy Editing Workflow Design Decision

**Decision**: Direct editing of published policies is allowed.

**Rationale**:

- Simpler user experience
- Faster iteration for policy owners
- Sufficient for organization size/risk profile

**Compensating Controls**:

1. Automatic version history creation on every edit
2. Audit log captures editor identity and timestamp
3. Edit reason required for all changes
4. Version numbers auto-increment
5. Policy version history viewable on PolicyProvenance page

**Review**: This decision should be reviewed if:

- Organization size exceeds 100 employees
- SOC 2 Type II audit is pursued
- Regulatory audit identifies this as a gap
```

**Benefits**:

- ✅ No code changes required (minimal PATCH route enhancement)
- ✅ Simpler user experience
- ✅ Audit trail preserved
- ✅ Acceptable for many organizations

**Effort**: 4-6 hours (enhance PATCH route, add audit logging)

**Risks**:

- ⚠️ May not satisfy SOC 2 segregation of duties
- ⚠️ Limited review workflow
- ⚠️ Harder to track complex multi-reviewer changes

---

### Option 3: Hybrid Approach

**Approach**: Support both workflows - revision drafts for critical policies, direct editing for others.

#### Implementation

**Step 1**: Add `requiresDraftWorkflow` flag to policies

```typescript
// In shared/schema.ts policies table
export const policies = pgTable("policies", {
  // ... existing fields
  requiresDraftWorkflow: boolean("requires_draft_workflow").default(false),
  // Policies with this flag=true must use revision drafts
});
```

**Step 2**: Conditional editing in frontend

```typescript
// In PolicyDetail.tsx
const handleEdit = () => {
  if (
    policy.requiresDraftWorkflow &&
    (policy.status === "published" || policy.status === "active")
  ) {
    // Force revision workflow
    createRevisionDraftMutation.mutate();
  } else {
    // Allow direct editing
    setEditedContent(policy?.content || "");
    setIsEditing(true);
  }
};
```

**Step 3**: Allow policy owners to set flag

```typescript
// In PolicyDetail.tsx settings section
<Switch
  checked={policy.requiresDraftWorkflow}
  onCheckedChange={(checked) => {
    updatePolicyMutation.mutate({ requiresDraftWorkflow: checked });
  }}
/>
<Label>Require draft workflow for edits (recommended for critical policies)</Label>
```

**Benefits**:

- ✅ Flexibility for different policy types
- ✅ Organizations can choose rigor level
- ✅ Critical policies (privacy, security) use full workflow
- ✅ Minor policies (AUP, guidelines) can be edited quickly

**Effort**: 1-2 days

**Risks**: Added complexity, users must understand when to use each approach

---

## Recommended Solution

### **Option 1: Implement Full Revision Workflow** ✅

**Justification**:

1. **Compliance Best Practice**: SOC 2, ISO 27001, and GDPR all favor robust change control
2. **Infrastructure Exists**: Backend is ready, just needs frontend integration
3. **Future-Proof**: Supports growth, audits, and regulatory requirements
4. **Audit Trail**: Complete documentation of policy evolution
5. **Collaboration**: Supports multi-reviewer workflows

**Implementation Priority**: **HIGH**

**Timeline**: 2-3 days development, 1 day testing, 1 day documentation

---

## Implementation Checklist

### Phase 1: Frontend Development (2 days)

- [ ] Create PolicyDraftEditor.tsx page
- [ ] Add "Create Revision" button to PolicyDetail.tsx
- [ ] Implement createRevisionDraftMutation
- [ ] Update policy editing to check status (prevent direct edit of published)
- [ ] Add draft status indicators
- [ ] Add publish workflow UI

### Phase 2: Review Workflow (0.5 days)

- [ ] Add reviewers assignment UI
- [ ] Add review status display
- [ ] Add approval workflow (optional - can be future enhancement)

### Phase 3: UI/UX Polish (0.5 days)

- [ ] Add side-by-side comparison (draft vs. current)
- [ ] Add diff highlighting for changes
- [ ] Add "Discard Draft" confirmation
- [ ] Add "Save Draft" auto-save

### Phase 4: Testing (1 day)

- [ ] Test new policy creation (no policyId)
- [ ] Test revision draft creation (with policyId)
- [ ] Test revision publish (version increment)
- [ ] Test version history creation
- [ ] Test multi-tenant isolation
- [ ] Test permissions

### Phase 5: Documentation (0.5 days)

- [ ] Update user documentation
- [ ] Update API documentation
- [ ] Update architecture diagrams
- [ ] Document workflow decision

---

## Alternative: If Option 2 (Document Current Design) Is Chosen

### Phase 1: Backend Enhancement (3 hours)

- [ ] Update PATCH /api/policies/:id route
- [ ] Add version history creation on direct edits
- [ ] Add version auto-increment logic
- [ ] Add change metadata capture

### Phase 2: Frontend Enhancement (3 hours)

- [ ] Add "Reason for change" input field
- [ ] Make reason required for published policy edits
- [ ] Add confirmation dialog for published policy edits
- [ ] Display warning about audit trail

### Phase 3: Documentation (2 hours)

- [ ] Document design decision
- [ ] Document compensating controls
- [ ] Update compliance documentation
- [ ] Add to architectural decision records (ADR)

---

## Acceptance Criteria

### For Option 1 (Revision Workflow):

- [ ] Users can create revision drafts from published policies
- [ ] Revision drafts link to original policy (policyId populated)
- [ ] Publishing revision draft increments version number
- [ ] Version history captures revision metadata
- [ ] Direct editing blocked for published policies
- [ ] Draft policies (not published) can still be edited directly
- [ ] All tests pass
- [ ] Multi-tenant isolation preserved

### For Option 2 (Document Current):

- [ ] Version history auto-created on direct edits
- [ ] Version numbers auto-increment
- [ ] Change reason captured for all edits
- [ ] Audit log includes editor identity
- [ ] Design decision documented
- [ ] Compensating controls documented
- [ ] Compliance team approves approach

---

## Testing Plan

### Test Case 1: New Policy Draft

```
1. Create draft from template (no policyId)
2. Edit and save draft
3. Publish draft
4. Verify: New policy created, version 1.0, history entry exists
```

### Test Case 2: Revision Draft

```
1. Navigate to published policy
2. Click "Create Revision"
3. Verify: New draft created with policyId set
4. Edit draft content
5. Publish draft
6. Verify: Policy updated, version incremented (e.g. 1.0 -> 1.1), history entry exists
```

### Test Case 3: Direct Edit Prevention

```
1. Navigate to published policy
2. Click "Edit"
3. Verify: Redirected to create revision draft OR warning shown
4. Verify: Direct edit not allowed
```

### Test Case 4: Draft Policy Direct Edit (Should Still Work)

```
1. Create new draft from template
2. Before publishing, click edit
3. Verify: Can edit directly (draft not published yet)
4. Save changes
5. Verify: Changes saved to draft
```

---

## Impact Assessment

### Benefits of Fixing Gap

1. **Compliance**: Full SOC 2 CC6.1, ISO 27001 A.18.1.3 compliance
2. **Audit Trail**: Complete policy evolution history
3. **Risk Mitigation**: Reduced risk of unauthorized policy changes
4. **Collaboration**: Multi-reviewer workflows enabled
5. **Version Control**: Proper semantic versioning

### Risks of Not Fixing Gap

1. **Audit Failure**: SOC 2 or ISO 27001 audit may identify as gap
2. **Compliance Risk**: GDPR Article 24 demonstration may be questioned
3. **Operational Risk**: Policy changes without review/approval
4. **Technical Debt**: Frontend/backend architectural mismatch

---

## Decision Record

**Date**: January 17, 2026
**Decision**: [PENDING - awaiting stakeholder input]

**Options**:

1. ✅ Implement full revision workflow (RECOMMENDED)
2. ⚠️ Document direct-edit as intentional with compensating controls
3. 🤔 Hybrid approach (conditional workflow)

**Decision Owner**: [Product Owner / CTO]
**Stakeholders**: Compliance Team, Engineering Team, Product Team

**Decision Deadline**: [To be determined]

---

## Conclusion

HIGH Priority Gap #2 is **confirmed as an architectural gap**. The backend infrastructure for policy revision drafts exists and is complete, but the frontend does not utilize it.

**Recommended Action**: Implement Option 1 (Full Revision Workflow) within next sprint to:

- Achieve full compliance with SOC 2, ISO 27001, GDPR requirements
- Utilize existing backend infrastructure
- Provide robust audit trail and version control
- Enable collaboration workflows
- Future-proof the platform

**Effort**: 2-3 days development + 1-2 days testing/documentation

**Priority**: HIGH (compliance risk, audit trail gaps)

---

**Document Control**

| Metadata      | Value                                                          |
| ------------- | -------------------------------------------------------------- |
| Gap ID        | HIGH-002                                                       |
| Document Type | Gap Analysis                                                   |
| Version       | 1.0                                                            |
| Date          | January 17, 2026                                               |
| Analyst       | Claude Sonnet 4.5                                              |
| Status        | Analysis Complete - Awaiting Decision                          |
| Next Review   | After implementation decision                                  |
| Location      | docs/GAP_ANALYSIS_HIGH_PRIORITY_2_POLICY_DRAFT_ARCHITECTURE.md |

---

_End of Gap Analysis_
