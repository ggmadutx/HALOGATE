# Comprehensive Program Test Plan

## Test Scenario 1: DeFi Lending with Custody & Native Token

### Setup

1. Navigate to `/security-questionnaire`
2. Complete questionnaire with:
   - **Primary business model**: "DeFi - Lending/Borrowing Protocol"
   - **Blockchain focused**: Yes
   - **Additional services**:
     - ✓ Wallet/Custody Services
     - ✓ Native Protocol Token
   - Complete all other questions

### Expected Result

- Base DeFi Lending template: ~60 items
- - Custody Services module: ~4 items
- - Native Token module: ~3 items
- **Total: ~67 items**

### What to Verify

- [ ] "Generate Comprehensive Program" button appears after submission
- [ ] Clicking button navigates to `/comprehensive-program`
- [ ] Program shows correct title: "DeFi Lending/Borrowing Protocol + Wallet/Custody Services, Native Token"
- [ ] Total items shown: ~67
- [ ] Critical items: ~25-30
- [ ] Phase 1 (Critical) includes smart contract audits, key custody, collateralization
- [ ] Items can be checked off
- [ ] Progress percentage updates
- [ ] Export CSV works
- [ ] Navigation item "Comprehensive Program" appears in sidebar

---

## Test Scenario 2: NFT Marketplace (Standalone)

### Setup

1. Navigate to `/security-questionnaire`
2. Complete questionnaire with:
   - **Primary business model**: "NFT - Marketplace Platform"
   - **Blockchain focused**: Yes
   - **Additional services**: None of the above

### Expected Result

- NFT Marketplace template: ~26 items
- **Total: ~26 items**

### What to Verify

- [ ] Program generated with NFT-specific items
- [ ] DMCA compliance items present
- [ ] Content moderation policy present
- [ ] Royalty enforcement mechanism present
- [ ] No custody/staking items (since not selected)

---

## Test Scenario 3: CEX (Full Stack)

### Setup

1. Navigate to `/security-questionnaire`
2. Complete questionnaire with:
   - **Primary business model**: "Exchange - Centralized Exchange (CEX)"
   - **Blockchain focused**: Yes
   - **Additional services**:
     - ✓ Wallet/Custody Services
     - ✓ KYC/AML Verification
     - ✓ Fiat On/Off Ramps

### Expected Result

- CEX template: ~29 items
- - Custody Services: ~4 items
- - KYC/AML: ~4 items
- - Fiat Onramp: ~3 items
- **Total: ~40 items**

### What to Verify

- [ ] MSB registration appears
- [ ] Travel Rule compliance appears
- [ ] Cold storage implementation appears
- [ ] Proof of Reserves appears
- [ ] SAR filing process appears
- [ ] Money transmitter licensing appears (from fiat module)

---

## Test Scenario 4: Filtering & Search

### Setup

Use any generated program

### What to Verify

- [ ] Search box filters items by title/description
- [ ] Priority filter works (Critical, High, Medium)
- [ ] Category filter works (Governance, Policies, Technical Controls, etc.)
- [ ] "All" filter shows all items
- [ ] Filters combine correctly (search + priority + category)

---

## Test Scenario 5: Guidance Links

### Setup

1. Generate any program
2. Look for items with guidance links (e.g., crypto-shredding, DSAR process)

### What to Verify

- [ ] Guidance links appear on relevant items
- [ ] Template links appear on policy items
- [ ] Clicking "View Guide" button doesn't break
- [ ] Navigate to `/guidance` shows guidance hub
- [ ] Guidance hub is searchable and filterable

---

## Test Scenario 6: Persistence

### Setup

1. Generate program
2. Check off 5 items
3. Refresh page or navigate away and back

### What to Verify

- [ ] Program persists in localStorage
- [ ] Checked items remain checked
- [ ] Progress percentage preserved
- [ ] Can continue from where left off

---

## Test Scenario 7: Export

### Setup

Generate any program

### What to Verify

- [ ] "Export CSV" downloads a CSV file
- [ ] CSV contains all program items
- [ ] CSV has columns: Priority, Category, Title, Description, Effort, Frameworks, Automatable
- [ ] "Export JSON" downloads a JSON file
- [ ] JSON is valid and parseable

---

## Test Scenario 8: Non-Blockchain User

### Setup

Complete questionnaire with:

- **Primary business model**: "SaaS / Technology (non-blockchain)"
- **Blockchain focused**: No

### Expected Result

- No "Generate Comprehensive Program" button
- Traditional gap analysis flow continues

### What to Verify

- [ ] No comprehensive program button appears
- [ ] Questionnaire completes normally
- [ ] Goes to dashboard or results page

---

## API Endpoint Tests

### Test POST /api/comprehensive-program/generate

```bash
curl -X POST http://localhost:5000/api/comprehensive-program/generate \
  -H "Content-Type: application/json" \
  -d '{
    "org_industry": "defi_lending",
    "blockchain_focused": true,
    "additional_services": ["custody_services", "native_token"]
  }'
```

**Expected**: JSON response with program object containing ~67 items

### Test POST /api/comprehensive-program/preview

```bash
curl -X POST http://localhost:5000/api/comprehensive-program/preview \
  -H "Content-Type: application/json" \
  -d '{
    "org_industry": "dex_amm",
    "additional_services": ["dao_governance"]
  }'
```

**Expected**: Preview showing base template name, modules, estimated item count

---

## Performance Tests

### What to Verify

- [ ] Program generation completes in < 2 seconds
- [ ] Page renders smoothly with 100+ items
- [ ] Filtering/search is responsive (< 100ms)
- [ ] Export completes in < 1 second
- [ ] No memory leaks when checking/unchecking many items

---

## Edge Cases

### Test: Legacy Industry Value Mapping

**Setup**: Pass old `org_industry` value like "defi" (not "defi_lending")
**Expected**: System maps "defi" → "defi_other" and generates program

### Test: No Additional Services Selected

**Setup**: Blockchain focused but select "None of the above" for services
**Expected**: Base template only, no modules added

### Test: Multiple Additional Services

**Setup**: Select 5+ additional services
**Expected**: All modules properly combined, no duplicate items

### Test: Invalid Industry

**Setup**: Pass non-existent industry value
**Expected**: Graceful error message, doesn't crash

---

## Success Criteria

✅ All test scenarios pass
✅ No console errors during use
✅ Build completes without errors
✅ All navigation links work
✅ Data persists correctly
✅ Export functions work
✅ API endpoints return correct data
✅ UI is responsive and performant
