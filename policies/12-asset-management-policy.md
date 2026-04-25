# Asset Management Policy

**Document ID:** POL-012
**Version:** 1.0
**Effective Date:** January 30, 2026
**Owner:** Founder/CEO
**Classification:** Internal
**Review Cycle:** Annual

---

## 1. Purpose

This policy establishes requirements for identifying, documenting, and managing Halogate's information assets to ensure appropriate protection and accountability.

## 2. Scope

This policy applies to all assets that store, process, or transmit Halogate or customer information:

- Hardware (computers, mobile devices, storage devices)
- Software (applications, operating systems, licenses)
- Cloud services and SaaS applications
- Network equipment and infrastructure
- Data and databases
- Documentation and intellectual property
- Physical assets supporting information systems

## 3. Asset Classification

### 3.1 Asset Types

| Asset Type        | Description                             | Examples                                    |
| ----------------- | --------------------------------------- | ------------------------------------------- |
| **Hardware**      | Physical computing devices              | Laptops, mobile devices, servers            |
| **Software**      | Applications and licenses               | Development tools, SaaS subscriptions       |
| **Data**          | Information and databases               | Customer data, source code, business data   |
| **Services**      | Cloud and infrastructure services       | Replit, Neon, AWS services                  |
| **Documentation** | Policies, procedures, architecture docs | This policy, system diagrams                |
| **People**        | Human expertise and knowledge           | Specialized skills, institutional knowledge |

### 3.2 Criticality Classification

| Level         | Definition                                          | Protection Required                        |
| ------------- | --------------------------------------------------- | ------------------------------------------ |
| **Critical**  | Essential for business operations, customer service | Highest protection, redundancy, monitoring |
| **Important** | Significant business impact if unavailable          | Strong protection, backup                  |
| **Standard**  | Normal business use                                 | Standard protection                        |
| **Low**       | Minimal impact if lost                              | Basic protection                           |

## 4. Asset Inventory

### 4.1 Inventory Requirements

Maintain inventory of all information assets with:

- **Asset ID:** Unique identifier
- **Asset Name:** Descriptive name
- **Asset Type:** Hardware, software, data, service
- **Owner:** Person accountable for the asset
- **Criticality:** Critical, Important, Standard, Low
- **Location:** Physical or logical location
- **Status:** In use, stored, disposed
- **Data Classification:** Level of sensitive data on asset
- **Last Updated:** Date of last inventory update

### 4.2 Inventory Management

| Activity                     | Frequency | Responsibility |
| ---------------------------- | --------- | -------------- |
| Full inventory review        | Annually  | Founder/CEO    |
| Hardware inventory update    | Quarterly | Team members   |
| Software inventory update    | Quarterly | Team members   |
| Cloud services review        | Quarterly | Founder/CEO    |
| Asset disposal documentation | As needed | Asset owner    |

## 5. Asset Ownership

### 5.1 Asset Owner Responsibilities

Each asset has a designated owner who:

- Determines asset criticality and classification
- Approves access to the asset
- Ensures appropriate protection measures
- Reviews asset security periodically
- Approves asset disposal
- Maintains asset information current in inventory

### 5.2 Default Ownership

| Asset Type              | Default Owner                    |
| ----------------------- | -------------------------------- |
| Customer data           | Customer (Halogate is processor) |
| Application code        | Founder/CEO                      |
| Infrastructure services | Founder/CEO                      |
| Business data           | Founder/CEO                      |
| Team member devices     | Team member (managed per policy) |

## 6. Asset Lifecycle

### 6.1 Acquisition

**Before acquiring new asset:**

- [ ] Business justification documented
- [ ] Owner identified
- [ ] Security requirements defined
- [ ] Vendor security assessed (for services)
- [ ] Budget approved
- [ ] Procurement completed
- [ ] Asset added to inventory

### 6.2 Deployment

**Before deploying asset:**

- [ ] Security configuration applied
- [ ] Asset tagged/labeled (if physical)
- [ ] Access controls configured
- [ ] Monitoring enabled
- [ ] Backup configured (if applicable)
- [ ] Documentation updated
- [ ] Owner notified

### 6.3 Maintenance

**Ongoing asset maintenance:**

- Keep software and firmware updated
- Monitor for security vulnerabilities
- Review access periodically
- Verify backups functioning
- Assess continued business need
- Update inventory as changes occur

### 6.4 Disposal

**Before disposing of asset:**

- [ ] Owner approval obtained
- [ ] Data backup verified (if needed)
- [ ] Data securely erased/destroyed
- [ ] Licenses revoked/transferred
- [ ] Access revoked
- [ ] Physical asset sanitized (if hardware)
- [ ] Disposal documented
- [ ] Inventory updated

## 7. Hardware Assets

### 7.1 Computer and Mobile Devices

**Security Requirements:**

- Full disk encryption enabled
- Screen lock with password/PIN (6+ characters)
- Automatic updates enabled
- Antivirus/endpoint protection (where applicable)
- Lost/stolen reporting procedure understood

**Management:**

- Assigned to specific team member
- Inventory updated when issued/returned
- Physical security responsibility assigned
- Remote wipe capability enabled (if managed device)

### 7.2 Storage Devices

**Security Requirements:**

- Encrypted if storing sensitive data
- Physical security maintained
- Access limited to authorized personnel
- Secure disposal when no longer needed

**Prohibited:**

- Storing customer data on personal external drives
- Unencrypted storage of sensitive data

## 8. Software Assets

### 8.1 Software Inventory

Maintain inventory of:

- Development tools and IDEs
- SaaS application subscriptions
- Licensed software
- Open source dependencies
- Browser extensions

### 8.2 Software Licensing

- Only use properly licensed software
- Track license counts and renewals
- Audit license compliance annually
- Remove unused licenses

### 8.3 Software Updates

| Software Type       | Update Policy                                |
| ------------------- | -------------------------------------------- |
| Operating systems   | Within 30 days of release                    |
| Security patches    | Within 7 days (critical), 30 days (standard) |
| Application updates | Per vendor recommendations                   |
| Dependencies        | Quarterly review minimum                     |

## 9. Cloud Services and SaaS

### 9.1 Service Inventory

Track all cloud services with:

- Service name and purpose
- Vendor/provider
- Data processed
- Owner
- Contract/subscription details
- Security assessment status
- Access credentials location

### 9.2 Service Management

- Annual review of all services
- Remove unused services
- Ensure DPAs in place for data processing
- Monitor for security incidents
- Review pricing and optimize spend

## 10. Data Assets

### 10.1 Data Inventory

Major data assets documented:

- Production databases
- Customer data repositories
- Source code repositories
- Business intelligence data
- Backup archives
- Log data

### 10.2 Data Asset Management

For each data asset:

- Classification level assigned (per POL-004)
- Retention period defined
- Backup and recovery tested
- Access controls implemented
- Encryption applied
- Location documented (data residency)

## 11. Acceptable Use

### 11.1 Asset Use Requirements

Information assets must be used:

- Primarily for business purposes
- In compliance with Acceptable Use Policy (POL-002)
- With respect for security and privacy requirements
- Efficiently and cost-effectively

### 11.2 Personal Use

Limited personal use of company assets is acceptable if:

- Does not interfere with work responsibilities
- Does not violate security or acceptable use policies
- Does not incur significant costs
- Does not create legal or regulatory risk

## 12. Lost or Stolen Assets

### 12.1 Reporting Procedure

If asset lost or stolen:

1. **Immediately** report to Founder/CEO
2. Provide details: what, when, where, what data
3. For devices: attempt remote wipe if configured
4. File police report if appropriate
5. Notify affected parties if data breach
6. Document incident
7. Update inventory
8. Issue replacement asset if needed

### 12.2 Post-Incident

- Review how loss occurred
- Implement preventive measures
- Revoke compromised credentials
- Monitor for suspicious activity

## 13. Physical Security

### 13.1 Remote Work Environment

For team members working remotely:

- Secure workspace for sensitive work
- Devices locked when unattended
- Visitors do not see confidential information
- Secure WiFi network (WPA3 or WPA2)
- Backup devices secured

### 13.2 Public Spaces

When working in public spaces:

- Use privacy screens
- Do not discuss confidential matters
- Use VPN for network access
- Be aware of surroundings
- Lock device when away

## 14. Related Documents

- Information Security Policy (POL-001)
- Acceptable Use Policy (POL-002)
- Access Control Policy (POL-003)
- Data Protection Policy (POL-004)

---

**Approval:**

| Role        | Name              | Date      |
| ----------- | ----------------- | --------- |
| Founder/CEO | GEOFFREY MADU JR. | 1/30/2026 |

## Contact

For questions about this policy:

- **Policy Owner:** Founder/CEO
- **Email:** security@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

_Document Control: This policy was generated for Halogate's internal compliance program._
