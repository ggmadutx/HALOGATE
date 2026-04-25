# Travel Rule Implementation Guide for VASPs

## FATF Compliance for Crypto-Asset Service Providers

**Download:** Free Implementation Guide
**Audience:** Crypto exchanges, wallet providers, VASPs
**Format:** Technical implementation walkthrough

---

## What is the Travel Rule?

**FATF Recommendation 16 (Travel Rule)** requires Virtual Asset Service Providers (VASPs) to share customer information for transactions exceeding USD/EUR 1,000.

**Required Information:**

- **Originator:** Name, account number, address
- **Beneficiary:** Name, account number
- **Transaction:** Amount, date, crypto-asset type

**Timeline:** Enforced globally (US, EU, Singapore, Japan, UAE, etc.)

---

## Quick Start: 5-Step Implementation

### Step 1: Adopt IVMS101 Standard

- [ ] Implement IVMS101 message formatting
- [ ] Structure customer data per InterVASP specification
- [ ] Test message serialization/deserialization

### Step 2: Integrate Travel Rule Solution

- [ ] Select vendor: Notabene, Sygna, TRP, TransactID
- [ ] API integration (REST/WebSocket)
- [ ] Test counterparty VASP discovery

### Step 3: Screen Transactions

- [ ] Monitor transaction threshold (≥$1,000 USD equivalent)
- [ ] Trigger Travel Rule workflow on threshold breach
- [ ] Collect required customer information

### Step 4: Exchange Information with Counterparty VASP

- [ ] Verify counterparty is a registered VASP
- [ ] Send IVMS101 message securely
- [ ] Receive and validate beneficiary information
- [ ] Accept or reject transaction based on compliance checks

### Step 5: Record & Report

- [ ] Store Travel Rule data for 5 years
- [ ] Generate compliance reports for regulators
- [ ] Monitor FATF guidance updates

---

## Technical Implementation

### IVMS101 Message Format

```json
{
  "originator": {
    "originatorPersons": [
      {
        "naturalPerson": {
          "name": {
            "nameIdentifier": [
              {
                "primaryIdentifier": "John Doe",
                "nameIdentifierType": "LEGL"
              }
            ]
          },
          "geographicAddress": [
            {
              "addressType": "GEOG",
              "streetName": "123 Main St",
              "postCode": "10001",
              "townName": "New York",
              "country": "US"
            }
          ]
        },
        "accountNumber": ["wallet:0x123...abc"]
      }
    ]
  },
  "beneficiary": {
    "beneficiaryPersons": [
      {
        "naturalPerson": {
          "name": {
            "nameIdentifier": [
              {
                "primaryIdentifier": "Jane Smith",
                "nameIdentifierType": "LEGL"
              }
            ]
          }
        },
        "accountNumber": ["wallet:0x456...def"]
      }
    ]
  },
  "transaction": {
    "amount": "5000.00",
    "currency": "USD",
    "transactionDate": "2026-01-30T12:00:00Z",
    "virtualAssetType": "BTC"
  }
}
```

### API Integration Example

```javascript
// Step 1: Check if transaction exceeds threshold
const transactionAmount = 5000; // USD
const threshold = 1000;

if (transactionAmount >= threshold) {
  // Step 2: Collect originator information
  const originatorInfo = {
    name: customer.fullName,
    address: customer.address,
    walletAddress: customer.walletAddress,
  };

  // Step 3: Verify counterparty VASP
  const beneficiaryVasp = await travelRuleProvider.verifyVasp(beneficiaryWalletAddress);

  if (!beneficiaryVasp.isRegistered) {
    throw new Error("Beneficiary VASP not registered - cannot proceed");
  }

  // Step 4: Send IVMS101 message
  const travelRuleMessage = await travelRuleProvider.sendMessage({
    originator: originatorInfo,
    beneficiary: {
      walletAddress: beneficiaryWalletAddress,
    },
    transaction: {
      amount: transactionAmount,
      currency: "USD",
      assetType: "BTC",
    },
  });

  // Step 5: Wait for beneficiary information
  const beneficiaryInfo = await travelRuleProvider.receiveMessage(travelRuleMessage.id);

  // Step 6: Screen beneficiary
  const screeningResult = await amlProvider.screenName(
    beneficiaryInfo.name,
    beneficiaryInfo.country,
  );

  if (screeningResult.isBlocked) {
    // Reject transaction
    await transaction.reject("AML screening failed");
  } else {
    // Approve transaction
    await transaction.approve();
  }
}
```

---

## Vendor Comparison

| Vendor               | Coverage  | Pricing       | Integration        |
| -------------------- | --------- | ------------- | ------------------ |
| **Notabene**         | 60+ VASPs | $0.50-2.00/tx | REST API, webhooks |
| **Sygna Bridge**     | 40+ VASPs | $1.00/tx      | REST API           |
| **TRP (TransactID)** | 30+ VASPs | $0.75/tx      | REST API           |
| **21 Analytics**     | 50+ VASPs | Custom        | REST API           |

---

## Compliance Checklist

- [ ] KYC all customers (before allowing transactions ≥$1,000)
- [ ] Implement IVMS101 message formatting
- [ ] Integrate Travel Rule provider
- [ ] Screen transactions for threshold (≥$1,000 USD)
- [ ] Verify counterparty VASP registration
- [ ] Exchange originator/beneficiary information
- [ ] Screen beneficiaries (sanctions, PEP, adverse media)
- [ ] Reject transactions to unregistered VASPs
- [ ] Store Travel Rule data for 5 years
- [ ] Generate SAR for suspicious activity
- [ ] Report compliance metrics to regulator

---

## Regulatory Deadlines by Jurisdiction

| Jurisdiction       | Enforcement Date         | Regulator     |
| ------------------ | ------------------------ | ------------- |
| **United States**  | Enforced (FinCEN)        | FinCEN        |
| **European Union** | June 2026 (MiCA)         | National NCAs |
| **Singapore**      | January 2020             | MAS           |
| **Japan**          | April 2023               | FSA           |
| **UAE**            | Enforced (VASP licenses) | SCA, VARA     |
| **Hong Kong**      | June 2023                | SFC           |
| **Switzerland**    | January 2023             | FINMA         |

---

## How Halogate Simplifies Travel Rule Compliance

**Integrated Travel Rule Module:**

- IVMS101 message builder (no-code)
- Multi-vendor integration (Notabene, Sygna, TRP)
- Transaction threshold monitoring
- Automated VASP verification

**Compliance Automation:**

- 5-year data retention
- Regulatory reporting (SAR generation)
- Audit trail for all exchanges

**Request a Demo:**
Contact: [Your Partner Company] | partners@halogate.io

---

**Download Full Guide (PDF)**
**Schedule Travel Rule Consultation**

**Powered by Halogate**

**Last Updated:** January 30, 2026
