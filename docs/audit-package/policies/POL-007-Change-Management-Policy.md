# POL-007: Change Management Policy

**Version:** 1.0  
**Effective Date:** February 1, 2026  
**Last Reviewed:** February 5, 2026  
**Policy Owner:** Geoffrey Madu Jr., Founder/CEO  
**Classification:** Internal

---

## 1. Purpose

This policy establishes requirements for managing changes to Halogate's systems, applications, and infrastructure to minimize risk and ensure stability.

## 2. Scope

This policy applies to:

- All changes to production systems
- Application code changes
- Infrastructure and configuration changes
- Database schema changes
- Security control changes

## 3. Change Categories

### 3.1 Change Types

| Type          | Description            | Approval      | Examples                           |
| ------------- | ---------------------- | ------------- | ---------------------------------- |
| **Standard**  | Pre-approved, low risk | Pre-approved  | Dependency updates, minor UI fixes |
| **Normal**    | Planned, assessed risk | Required      | New features, API changes          |
| **Emergency** | Urgent, unplanned      | Post-approval | Security patches, critical bugs    |

### 3.2 Risk Assessment

| Risk Level | Criteria                                               | Additional Review        |
| ---------- | ------------------------------------------------------ | ------------------------ |
| **High**   | Production data, security controls, core functionality | Security review required |
| **Medium** | User-facing features, integrations                     | Code review required     |
| **Low**    | Documentation, non-production                          | Standard review          |

## 4. Change Process

### 4.1 Standard Change Process

```
Request → Review → Approve → Test → Deploy → Verify
```

1. **Request**: Developer creates change request (PR)
2. **Review**: Code review by qualified reviewer
3. **Approve**: Reviewer approves change
4. **Test**: Automated tests pass
5. **Deploy**: Deploy to staging, then production
6. **Verify**: Confirm change works as expected

### 4.2 Normal Change Requirements

| Requirement     | Standard | Normal       | Emergency   |
| --------------- | -------- | ------------ | ----------- |
| Code review     | ✅       | ✅           | Post-deploy |
| Automated tests | ✅       | ✅           | Best effort |
| Security review | -        | If high-risk | Post-deploy |
| Staging deploy  | ✅       | ✅           | Optional    |
| Rollback plan   | ✅       | ✅           | ✅          |

### 4.3 Emergency Change Process

1. Deploy fix immediately if critical
2. Document within 24 hours
3. Post-deployment code review
4. Root cause analysis
5. Convert to standard if recurring

## 5. Separation of Duties

### 5.1 Role Separation

| Action        | Developer | Reviewer | Security               |
| ------------- | --------- | -------- | ---------------------- |
| Write code    | ✅        | -        | -                      |
| Review code   | -         | ✅       | Optional               |
| Approve merge | -         | ✅       | Required for high-risk |
| Deploy        | ✅        | -        | -                      |

### 5.2 Requirements

- Author cannot approve their own code
- High-risk changes require security review
- Production access separate from development

## 6. Testing Requirements

### 6.1 Automated Testing

- Unit tests for new functionality
- Integration tests for API changes
- All tests must pass before merge

### 6.2 Manual Testing

Required for:

- User interface changes
- Complex integrations
- Security-sensitive features

## 7. Deployment

### 7.1 Deployment Pipeline

1. **Build**: Automated build on commit
2. **Test**: Automated test suite
3. **Staging**: Deploy to staging environment
4. **Validation**: Smoke tests pass
5. **Production**: Deploy during approved window
6. **Monitoring**: Increased monitoring post-deploy

### 7.2 Deployment Windows

| Change Type | Window                | Notification          |
| ----------- | --------------------- | --------------------- |
| Standard    | Anytime               | None required         |
| Normal      | Business hours        | Team notification     |
| High-risk   | Scheduled maintenance | Customer notification |

### 7.3 Rollback

- All deployments must have rollback plan
- One-click rollback capability
- Rollback tested quarterly
- Rollback executed if critical issues detected

## 8. Database Changes

### 8.1 Schema Changes

- Must be backward compatible
- Reviewed by security for data exposure
- Tested on copy of production data
- Rollback plan required

### 8.2 Data Migrations

- Script reviewed and tested
- Backup taken before execution
- Executed during maintenance window
- Verification after completion

## 9. Documentation

### 9.1 Change Records

Each change documented with:

- Description and business justification
- Risk assessment
- Testing performed
- Reviewer(s) and approver(s)
- Deployment timestamp
- Rollback procedure

### 9.2 Audit Trail

- Git commit history
- PR reviews and approvals
- Deployment logs
- Retained for 2 years

## 10. Metrics and Review

### 10.1 Key Metrics

- Change success rate (target: >95%)
- Mean time to deploy
- Rollback frequency
- Emergency change percentage

### 10.2 Process Review

- Monthly metrics review
- Quarterly process improvement
- Annual policy review

---

**Approval:**

| Name              | Title       | Signature             | Date             |
| ----------------- | ----------- | --------------------- | ---------------- |
| Geoffrey Madu Jr. | Founder/CEO | /s/ Geoffrey Madu Jr. | February 1, 2026 |
