# TPRM Next Steps - Quick Reference Guide

**Customer Launch:** 2 weeks (2026-01-31)
**Current Status:** 75% Ready
**Priority:** Execute migration and complete UI updates

---

## ⚡ Immediate Actions (Today - 2026-01-17)

### 1. Database Migration (1 hour)

```bash
# Backup database
pg_dump halogate_db > /backups/pre_tprm_migration_20260117.sql

# Run migration
psql halogate_db < /home/runner/workspace/migrations/0100_enhance_vendor_registry_tprm.sql

# Validate
psql halogate_db -c "SELECT COUNT(*) FROM vendor_registry;"
psql halogate_db -c "SELECT * FROM get_vendors_needing_renewal(90);"
```

### 2. Verify Existing Features (2 hours)

**Test these workflows:**

- [ ] Create vendor
- [ ] Edit vendor
- [ ] Delete vendor
- [ ] View vendor details
- [ ] Create DPA for vendor
- [ ] View DPAs by vendor
- [ ] Run DPA expiry check

**Test query:**

```bash
curl http://localhost:3000/api/vendors
curl http://localhost:3000/api/dpas
```

### 3. Add Contract Renewal Alerts to UI (4 hours)

**File:** `/client/src/pages/VendorManagement.tsx`

**Add column to vendor table:**

```typescript
// Around line 400 in table definition
<TableHead>Contract Renewal</TableHead>

// In TableRow
<TableCell>
  {vendor.contractRenewalDate ? (
    <div className="flex items-center gap-2">
      <span>{format(new Date(vendor.contractRenewalDate), "MMM dd, yyyy")}</span>
      {getDaysUntilRenewal(vendor.contractRenewalDate) < 90 && (
        <Badge variant="warning">
          <Clock className="h-3 w-3 mr-1" />
          {getDaysUntilRenewal(vendor.contractRenewalDate)} days
        </Badge>
      )}
    </div>
  ) : (
    <span className="text-muted-foreground">-</span>
  )}
</TableCell>
```

**Helper function:**

```typescript
const getDaysUntilRenewal = (renewalDate: string | Date) => {
  const now = new Date();
  const renewal = new Date(renewalDate);
  const diffMs = renewal.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};
```

---

## 🔧 Week 1 Tasks (2026-01-18 to 2026-01-22)

### Day 1 (Saturday): DPA Management UI

**Estimated:** 6 hours

**Task 1:** Add DPA expiry warnings to vendor detail panel

```typescript
// In VendorManagement.tsx vendor detail sheet
const { data: dpaExpiry } = useQuery({
  queryKey: [`/api/dpas/${selectedVendor?.id}/expiry-status`],
  enabled: !!selectedVendor,
});

// Display warning badge
{dpaExpiry?.status === 'critical' && (
  <Badge variant="destructive">
    <AlertCircle className="h-3 w-3 mr-1" />
    DPA expires in {dpaExpiry.daysUntilExpiry} days
  </Badge>
)}
```

**Task 2:** Add DPA document upload

```typescript
// Add file upload button
<Button onClick={handleDpaUpload}>
  <Upload className="h-4 w-4 mr-2" />
  Upload DPA Document
</Button>

// Add upload handler
const handleDpaUpload = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('vendorId', selectedVendor.id);

  await apiRequest('/api/dpas/upload', {
    method: 'POST',
    body: formData,
  });
};
```

### Day 2 (Sunday): Questionnaire Integration

**Estimated:** 8 hours

**Task 1:** Add "Send Questionnaire" button to vendor detail

```typescript
<Button onClick={() => handleSendQuestionnaire(selectedVendor.id)}>
  <Mail className="h-4 w-4 mr-2" />
  Send Security Questionnaire
</Button>
```

**Task 2:** Create email notification service
**File:** `/server/services/questionnaireEmailService.ts`

```typescript
export async function sendQuestionnaireInvitation(vendorId: string) {
  const vendor = await storage.getVendor(vendorId);
  const token = nanoid();

  // Save token for vendor response
  await storage.createQuestionnaireToken(vendorId, token);

  // Send email
  const link = `${process.env.APP_URL}/vendor-questionnaire/${token}`;
  await sendEmail({
    to: vendor.contactEmail,
    subject: "Security Questionnaire Request",
    body: `Please complete our security questionnaire: ${link}`,
  });

  // Update vendor status
  await storage.updateVendor(vendorId, {
    questionnaireStatus: "sent",
    questionnaireLastSentDate: new Date(),
  });
}
```

**Task 3:** Create public questionnaire response page
**File:** `/client/src/pages/VendorQuestionnairePortal.tsx`

```typescript
export default function VendorQuestionnairePortal() {
  const { token } = useParams();
  const { data: questionnaire } = useQuery({
    queryKey: [`/api/public/questionnaires/${token}`],
  });

  // Display SecurityQuestionnaire component with vendor context
  return <SecurityQuestionnaire vendorToken={token} />;
}
```

### Day 3 (Monday): Contract Renewal Dashboard

**Estimated:** 6 hours

**Create new page:** `/client/src/pages/ContractRenewalDashboard.tsx`

```typescript
export default function ContractRenewalDashboard() {
  const { data: expiringContracts } = useQuery({
    queryKey: ['/api/vendors/renewal-alerts'],
  });

  return (
    <div>
      <h1>Contract Renewals</h1>

      {/* 30-day alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Critical (30 days)</CardTitle>
        </CardHeader>
        <CardContent>
          {expiringContracts?.critical.map(vendor => (
            <VendorRenewalCard vendor={vendor} />
          ))}
        </CardContent>
      </Card>

      {/* 60-day alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming (60 days)</CardTitle>
        </CardHeader>
        <CardContent>
          {expiringContracts?.upcoming.map(vendor => (
            <VendorRenewalCard vendor={vendor} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

**Add API endpoint:** `/server/routes.ts`

```typescript
app.get("/api/vendors/renewal-alerts", isAuthenticated, async (req, res) => {
  const critical = await db
    .select()
    .from(vendorRegistry)
    .where(
      and(
        eq(vendorRegistry.orgProfileId, req.user.orgProfileId),
        gte(vendorRegistry.contractRenewalDate, new Date()),
        lt(vendorRegistry.contractRenewalDate, addDays(new Date(), 30)),
        eq(vendorRegistry.autoRenew, false),
      ),
    );

  const upcoming = await db
    .select()
    .from(vendorRegistry)
    .where(
      and(
        eq(vendorRegistry.orgProfileId, req.user.orgProfileId),
        gte(vendorRegistry.contractRenewalDate, addDays(new Date(), 30)),
        lt(vendorRegistry.contractRenewalDate, addDays(new Date(), 60)),
        eq(vendorRegistry.autoRenew, false),
      ),
    );

  res.json({ critical, upcoming });
});
```

### Day 4 (Tuesday): Vendor Compliance Dashboard

**Estimated:** 8 hours

**Create new page:** `/client/src/pages/VendorComplianceDashboard.tsx`

```typescript
export default function VendorComplianceDashboard() {
  const { data: complianceReport } = useQuery({
    queryKey: ['/api/vendors/compliance-report'],
  });

  return (
    <div>
      <h1>Vendor Compliance Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Compliant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {complianceReport?.compliant.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>At Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {complianceReport?.atRisk.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Non-Compliant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {complianceReport?.nonCompliant.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expiring Certs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {complianceReport?.expiringCertifications.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Non-compliant vendors */}
      <Card>
        <CardHeader>
          <CardTitle>Non-Compliant Vendors (Action Required)</CardTitle>
        </CardHeader>
        <CardContent>
          {complianceReport?.nonCompliant.map(vendor => (
            <VendorComplianceCard vendor={vendor} />
          ))}
        </CardContent>
      </Card>

      {/* Vendors needing assessments */}
      <Card>
        <CardHeader>
          <CardTitle>Assessments Overdue</CardTitle>
        </CardHeader>
        <CardContent>
          {complianceReport?.needsAssessment.map(vendor => (
            <VendorAssessmentCard vendor={vendor} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

### Day 5 (Wednesday): Testing & Bug Fixes

**Estimated:** 8 hours

**Test Checklist:**

- [ ] End-to-end vendor lifecycle:
  - Add vendor
  - Send questionnaire
  - Receive questionnaire response
  - Create DPA
  - Track contract renewal
  - Run compliance check
- [ ] Multi-tenant isolation
- [ ] Performance (100 vendors)
- [ ] Data integrity
- [ ] Error handling
- [ ] UI responsiveness

---

## 🚀 Week 2 Tasks (2026-01-23 to 2026-01-29)

### Day 6-7: SLA Monitoring

**File:** `/client/src/pages/VendorSLADashboard.tsx`

- Display SLA targets vs actuals
- Show recent violations
- Calculate compliance %

### Day 8: Incident Tracking

**File:** `/client/src/pages/VendorIncidentTracker.tsx`

- Incident creation form
- Incident history per vendor
- Link to risk score updates

### Day 9: Sub-Processor Integration

- Mark vendors as sub-processors
- Display parent-child relationships
- Auto-publish to public registry

### Day 10: Final Testing & Documentation

- User acceptance testing
- Update user documentation
- Create video tutorials
- Prepare for launch

---

## 📋 Testing Scenarios

### Scenario 1: Vendor Onboarding

1. Navigate to Vendor Management
2. Click "Add Vendor"
3. Fill in all required fields
4. Set contract renewal date (30 days from now)
5. Save vendor
6. Verify contract renewal alert appears
7. Click "Send Questionnaire"
8. Verify email sent
9. Verify questionnaire status updated to "sent"

### Scenario 2: DPA Lifecycle

1. Select vendor
2. Click "Create DPA"
3. Set expiry date (90 days from now)
4. Upload DPA document
5. Mark as "signed"
6. Navigate to DPA expiry dashboard
7. Verify DPA appears in "approaching expiry" section
8. Run manual expiry check
9. Verify alert generated

### Scenario 3: Compliance Monitoring

1. Navigate to Vendor Compliance Dashboard
2. Verify all vendors categorized correctly
3. Select non-compliant vendor
4. Review compliance issues
5. Create action plan
6. Update vendor (e.g., upload new cert)
7. Re-run compliance check
8. Verify status updated

---

## 🔍 Validation Queries

### Check Migration Success

```sql
-- Verify new columns
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'vendor_registry'
AND column_name IN (
  'category',
  'contract_renewal_date',
  'questionnaire_status',
  'compliance_status',
  'sla_uptime_percentage',
  'incident_count'
);
```

### Check Data Integrity

```sql
-- Vendors with expiring contracts
SELECT id, name, contract_renewal_date,
  (contract_renewal_date - NOW())::integer as days_until_renewal
FROM vendor_registry
WHERE contract_renewal_date < NOW() + INTERVAL '90 days'
AND auto_renew = FALSE
ORDER BY contract_renewal_date;

-- Vendors needing compliance check
SELECT id, name, compliance_status, last_compliance_check_date
FROM vendor_registry
WHERE last_compliance_check_date IS NULL
OR last_compliance_check_date < NOW() - INTERVAL '30 days'
ORDER BY last_compliance_check_date;

-- Assessment aggregates
SELECT id, name, assessment_count, last_assessment_score, average_assessment_score
FROM vendor_registry
WHERE assessment_count > 0
ORDER BY last_assessment_date DESC;
```

### Performance Testing

```sql
-- Query performance for vendor list (should be < 500ms)
EXPLAIN ANALYZE
SELECT *
FROM vendor_registry
WHERE org_profile_id = 'test_org_id'
AND status = 'approved'
ORDER BY name;
```

---

## 📚 Documentation Files

### Files Created ✅

1. `/TPRM_AUDIT_REPORT.md` - Full audit findings
2. `/SCHEMA_CONSOLIDATION_PLAN.md` - Implementation roadmap
3. `/TPRM_FIXES_IMPLEMENTED.md` - What's been fixed
4. `/TPRM_NEXT_STEPS.md` - This file (quick reference)
5. `/migrations/0100_enhance_vendor_registry_tprm.sql` - Migration script

### Files to Create 📝

1. `/docs/vendor-management-guide.md` - User guide
2. `/docs/api/vendor-endpoints.md` - API documentation
3. `/docs/database/vendor-schema.md` - Schema documentation

---

## 🎯 Success Criteria

### Must Pass Before Launch

- ✅ Database migration executed successfully
- ✅ All existing features still work
- ✅ Contract renewal alerts functional
- ✅ DPA expiry warnings functional
- ✅ Questionnaire distribution works
- ✅ Compliance dashboard operational
- ✅ Zero data loss
- ✅ Performance < 2s page load
- ✅ Multi-tenant isolation maintained

### Launch Readiness Checklist

- [ ] All critical bugs fixed
- [ ] User documentation complete
- [ ] API documentation updated
- [ ] Performance testing passed
- [ ] Security review passed
- [ ] Backup/rollback plan tested
- [ ] Customer demo prepared
- [ ] Support team trained

---

## 🆘 Troubleshooting

### Migration Fails

```bash
# Rollback
psql halogate_db < /backups/pre_tprm_migration_20260117.sql

# Check error
tail -f /var/log/postgresql/postgresql.log

# Common issues:
# 1. Duplicate column names → Check if migration already ran
# 2. Foreign key violations → Check for orphaned records
# 3. Insufficient permissions → Run as postgres user
```

### Vendor CRUD Broken

```bash
# Check API logs
tail -f /var/log/halogate/api.log

# Test API directly
curl -X GET http://localhost:3000/api/vendors -H "Authorization: Bearer $TOKEN"

# Common issues:
# 1. Schema mismatch → Run npm run build
# 2. Missing fields → Check insertVendorRegistrySchema
# 3. Auth issues → Check isAuthenticated middleware
```

### Performance Issues

```sql
-- Check missing indexes
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE tablename = 'vendor_registry';

-- Analyze query plan
EXPLAIN ANALYZE
SELECT * FROM vendor_registry WHERE contract_renewal_date < NOW() + INTERVAL '90 days';

-- Rebuild indexes if needed
REINDEX TABLE vendor_registry;
```

---

## 📞 Support Contacts

### Technical Issues

- Database: DBA Team
- API: Backend Team
- UI: Frontend Team
- Deployment: DevOps Team

### Business Questions

- Product: Product Manager
- Customer Success: CS Team
- Sales: Sales Team

---

**Last Updated:** 2026-01-17
**Next Review:** Daily during implementation
**Launch Date:** 2026-01-31 (14 days)
