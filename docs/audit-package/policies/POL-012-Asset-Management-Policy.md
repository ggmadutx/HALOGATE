# POL-012: Asset Management Policy

**Version:** 1.0  
**Effective Date:** February 1, 2026  
**Last Reviewed:** February 5, 2026  
**Policy Owner:** Geoffrey Madu Jr., Founder/CEO  
**Classification:** Internal

---

## 1. Purpose

This policy establishes requirements for identifying, classifying, and protecting Halogate's information assets throughout their lifecycle.

## 2. Scope

This policy applies to:

- All hardware assets (computers, mobile devices)
- All software assets (applications, licenses)
- All data assets (databases, files, configurations)
- All cloud resources

## 3. Asset Inventory

### 3.1 Inventory Requirements

All assets tracked with:

- Unique identifier
- Description and type
- Owner and custodian
- Location (physical or cloud)
- Classification level
- Lifecycle status
- Associated risks

### 3.2 Asset Categories

| Category              | Examples                | Tracking Method  |
| --------------------- | ----------------------- | ---------------- |
| Hardware              | Laptops, phones         | Asset register   |
| Software              | Applications, tools     | License register |
| Cloud                 | VMs, databases, storage | Cloud inventory  |
| Data                  | Customer data, code     | Data inventory   |
| Intellectual Property | Source code, designs    | IP register      |

### 3.3 Inventory Updates

- New assets added within 24 hours
- Changes updated within 48 hours
- Quarterly inventory review
- Annual comprehensive audit

## 4. Asset Classification

### 4.1 Data Classification Levels

| Level            | Description                                     | Handling Requirements                   |
| ---------------- | ----------------------------------------------- | --------------------------------------- |
| **Confidential** | Highly sensitive, significant harm if disclosed | Encrypted, strict access, audit logging |
| **Internal**     | Business-sensitive, internal use only           | Access control, need-to-know            |
| **Public**       | Approved for public disclosure                  | No special controls                     |

### 4.2 Classification by Asset Type

| Asset Type           | Default Classification |
| -------------------- | ---------------------- |
| Customer PII         | Confidential           |
| Source code          | Internal               |
| Security credentials | Confidential           |
| Business documents   | Internal               |
| Marketing materials  | Public                 |

## 5. Asset Ownership

### 5.1 Owner Responsibilities

- Approve access to asset
- Ensure proper classification
- Maintain asset security
- Review access periodically
- Approve disposal

### 5.2 Custodian Responsibilities

- Day-to-day protection
- Implement security controls
- Report security issues
- Maintain asset condition

## 6. Hardware Assets

### 6.1 Acceptable Devices

| Device Type      | Requirements                         |
| ---------------- | ------------------------------------ |
| Company laptops  | Encryption, MDM, approved software   |
| Personal laptops | Not for production access            |
| Mobile devices   | Encryption, MDM, remote wipe         |
| External storage | Encryption required, approval needed |

### 6.2 Hardware Security

- Full disk encryption required
- Screen lock (max 5 minutes)
- Antivirus/EDR installed
- Automatic updates enabled
- Physical security maintained

### 6.3 Lost/Stolen Devices

1. Report within 1 hour
2. Remote wipe initiated
3. Access credentials rotated
4. Incident documented
5. Replacement provisioned

## 7. Software Assets

### 7.1 Approved Software

- Maintained approved software list
- Security review before approval
- License compliance verified
- Regular updates required

### 7.2 Prohibited Software

- Unauthorized remote access tools
- Peer-to-peer file sharing
- Unlicensed software
- Security bypass tools

### 7.3 License Management

- Centralized license tracking
- Compliance monitoring
- Renewal management
- Audit readiness

## 8. Cloud Assets

### 8.1 Cloud Inventory

Track all cloud resources:

- Compute instances
- Storage buckets
- Databases
- Networking resources
- Identity configurations

### 8.2 Cloud Security Requirements

| Control       | Requirement            |
| ------------- | ---------------------- |
| Encryption    | At rest and in transit |
| Access        | Least privilege, MFA   |
| Logging       | All access logged      |
| Backup        | Per backup policy      |
| Configuration | Hardened baselines     |

## 9. Data Assets

### 9.1 Data Inventory

- Personal data mapped
- Data flows documented
- Retention periods defined
- Legal basis recorded

### 9.2 Data Handling

| Classification | Storage         | Transit       | Disposal          |
| -------------- | --------------- | ------------- | ----------------- |
| Confidential   | Encrypted       | TLS 1.2+      | Crypto-shredding  |
| Internal       | Access control  | TLS 1.2+      | Secure deletion   |
| Public         | No restrictions | Preferred TLS | Standard deletion |

## 10. Asset Lifecycle

### 10.1 Acquisition

- Security requirements defined
- Approved vendors only
- Security baseline applied
- Added to inventory

### 10.2 Operation

- Regular maintenance
- Patching and updates
- Security monitoring
- Periodic review

### 10.3 Disposal

| Asset Type      | Disposal Method                 |
| --------------- | ------------------------------- |
| Hard drives     | NIST 800-88 wipe or destruction |
| Cloud data      | Secure deletion + verification  |
| Paper documents | Cross-cut shredding             |
| Devices         | Factory reset + verification    |

### 10.4 Disposal Documentation

- Disposal date and method
- Verification of destruction
- Removal from inventory
- Certificate of destruction (if applicable)

## 11. Remote Work

### 11.1 Home Office Requirements

- Secure network
- Locked workspace
- Screen privacy
- Document security

### 11.2 Travel

- Device encryption verified
- Minimal data carried
- VPN for all access
- Physical security maintained

---

**Approval:**

| Name              | Title       | Signature             | Date             |
| ----------------- | ----------- | --------------------- | ---------------- |
| Geoffrey Madu Jr. | Founder/CEO | /s/ Geoffrey Madu Jr. | February 1, 2026 |
