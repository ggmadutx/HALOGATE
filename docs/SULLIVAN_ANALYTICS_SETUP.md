# Sullivan Precedent - Analytics & Tracking Setup

**Date**: January 30, 2026
**Purpose**: Track launch performance, attribute conversions, optimize based on data

---

## Google Analytics 4 Events

### Page View Tracking

**Event**: `whitepaper_view`
**Trigger**: Page load of `/insights/sullivan-precedent`
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  content_type: 'whitepaper',
  content_id: 'sullivan-precedent-2026'
}
```

---

### Scroll Depth Tracking

**Events**: `scroll_depth_25`, `scroll_depth_50`, `scroll_depth_75`, `scroll_depth_100`

**Trigger**: User scrolls to 25%, 50%, 75%, 100% of page
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  scroll_percentage: 25 | 50 | 75 | 100
}
```

**Purpose**: Measure engagement depth

- 25% = Read abstract + section 1
- 50% = Read through section 4-5
- 75% = Read through section 7-8
- 100% = Complete read

**Success Metrics**:

- Target: 50%+ readers reach 50% scroll depth
- Target: 25%+ readers reach 100% (full read)

---

### Section View Tracking

**Event**: `section_view`
**Trigger**: User clicks Table of Contents link or scrolls to section
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  section_number: '1.0' | '2.0' | '3.0' | etc.,
  section_title: 'The Verdict That Changed Everything' | etc.
}
```

**Purpose**: Identify most-read sections, optimize content order

---

### CTA Click Tracking

**Event**: `cta_click`
**Trigger**: User clicks any CTA button
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  cta_type: 'demo' | 'assessment' | 'secondary',
  cta_location: 'top' | 'section_6' | 'bottom',
  cta_text: 'See Cryptographic Proof in Action' | 'Take CISO Liability Assessment' | 'Request a Full Demo'
}
```

**CTAs to Track**:

1. Quick CTA (top): "See Cryptographic Proof in Action" → `/verify-hash`
2. Section 6 CTA: Cryptographic proof explanation
3. Section 9 CTAs: Demo + Assessment buttons
4. Bottom CTA: "See Cryptographic Proof in Action" + "Request a Full Demo"

**Success Metrics**:

- Target: 15%+ CTA click-through rate
- Track which CTA position performs best

---

### Citation Click Tracking

**Event**: `citation_click`
**Trigger**: User clicks external citation link
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  citation_title: 'United States v. Sullivan' | 'IBM Cost of Breach Report' | etc.,
  citation_url: 'https://...'
}
```

**Purpose**: Measure research interest, validate citation quality

---

### Comment Submission

**Event**: `comment_submit`
**Trigger**: User submits comment via form
**Parameters**:

```javascript
{
  content_name: 'Sullivan Precedent',
  comment_length: number,
  email_provided: true | false
}
```

**Success Metrics**:

- Target: 50+ comments in first month
- Track email capture rate (conversion to lead)

---

## Conversion Tracking

### Demo Requests

**Event**: `demo_request`
**Trigger**: User submits demo request form (from Sullivan CTA)
**Parameters**:

```javascript
{
  source: 'Sullivan Precedent',
  cta_location: 'top' | 'bottom' | 'section_9',
  utm_source: 'linkedin' | 'hackernews' | 'direct' | etc.,
  utm_medium: 'social' | 'referral' | 'organic',
  utm_campaign: 'sullivan-launch'
}
```

**Success Metrics**:

- Week 1 Target: 15-25 demo requests
- Month 1 Target: 50-75 demo requests
- Conversion Rate Target: 2-3% (page views → demo)

---

### Compliance Scorecard

**Event**: `assessment_start`
**Trigger**: User clicks "Take CISO Liability Assessment" CTA
**Parameters**:

```javascript
{
  source: 'Sullivan Precedent',
  cta_location: 'section_9' | 'bottom'
}
```

**Success Metrics**:

- Week 1 Target: 100-150 assessment starts
- Completion Rate Target: 80%+

---

### Email Signups (Newsletter)

**Event**: `newsletter_signup`
**Trigger**: User subscribes via any Sullivan page element
**Parameters**:

```javascript
{
  source: 'Sullivan Precedent',
  signup_location: 'comment' | 'bottom' | 'inline'
}
```

**Success Metrics**:

- Week 1 Target: 100-150 signups
- Month 1 Target: 500+ signups

---

## Traffic Source Attribution

### UTM Parameters (LinkedIn Launch)

**Campaign URL**:

```
https://halogate.io/insights/sullivan-precedent?utm_source=linkedin&utm_medium=social&utm_campaign=sullivan-launch&utm_content=founder-post
```

**Parameters**:

- `utm_source`: linkedin
- `utm_medium`: social
- `utm_campaign`: sullivan-launch
- `utm_content`: founder-post | carousel | video | etc.

---

### UTM Parameters (Hacker News)

**Campaign URL**:

```
https://halogate.io/insights/sullivan-precedent?utm_source=hackernews&utm_medium=referral&utm_campaign=sullivan-launch
```

**Parameters**:

- `utm_source`: hackernews
- `utm_medium`: referral
- `utm_campaign`: sullivan-launch

---

### Referral Tracking

**Track All Referrers**:

- LinkedIn (linkedin.com)
- Hacker News (news.ycombinator.com)
- Twitter/X (twitter.com, x.com)
- Reddit (reddit.com)
- Direct (no referrer)
- Google Search (google.com)
- Industry sites (techcrunch.com, venturebeat.com, etc.)

---

## CRM Attribution

### Lead Source Tagging

**HubSpot/Salesforce Fields**:

```
Lead Source: Sullivan Precedent Whitepaper
Lead Source Detail: [Specific CTA clicked]
UTM Campaign: sullivan-launch
UTM Source: linkedin | hackernews | direct
UTM Medium: social | referral | organic
First Touch Date: [Timestamp]
```

**Lead Scoring**:

- Read 100% of whitepaper: +20 points
- Clicked demo CTA: +30 points
- Submitted demo request: +50 points
- Took compliance assessment: +40 points
- High assessment score (>70): +25 points
- Submitted comment: +10 points

---

### Pipeline Attribution

**Track Full Funnel**:

```
Sullivan Page View → CTA Click → Demo Request → Demo Completed → Opportunity Created → Closed Won
```

**Revenue Attribution**:

- Tag all deals with "Sullivan Precedent" as marketing source
- Calculate pipeline value generated
- Calculate closed ARR attributed to Sullivan
- ROI calculation: (Closed ARR - Marketing Cost) / Marketing Cost

---

## Real-Time Monitoring

### Launch Day Dashboard (First 24 Hours)

**Key Metrics to Watch**:

- **Page Views**: Track hourly (target: 200+ first 24h)
- **Avg Time on Page**: Track real-time (target: 15+ minutes)
- **Scroll Depth**: Track 50% and 100% rates
- **CTA Clicks**: Track all CTA clicks (target: 30+ first 24h)
- **Demo Requests**: Track real-time (target: 5-10 first 24h)
- **Social Shares**: Track manually (LinkedIn reactions, HN upvotes)

---

### Week 1 Dashboard

**Metrics**:
| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Page Views | 1,000+ | **_ | _** |
| Avg Time on Page | 15+ min | **_ | _** |
| 50% Scroll Depth | 50%+ readers | **_ | _** |
| 100% Scroll Depth | 25%+ readers | **_ | _** |
| CTA Click Rate | 15%+ | **_ | _** |
| Demo Requests | 15-25 | **_ | _** |
| Assessment Starts | 100-150 | **_ | _** |
| Email Signups | 100-150 | **_ | _** |
| LinkedIn Impressions | 10K+ | **_ | _** |
| LinkedIn Reactions | 200+ | **_ | _** |
| HN Upvotes | 100+ (if posted) | **_ | _** |

---

### Month 1 Dashboard

**Metrics**:
| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Total Page Views | 5,000+ | **_ | _** |
| Unique Visitors | 3,000+ | **_ | _** |
| Returning Visitors | 10%+ | **_ | _** |
| Avg Time on Page | 15+ min | **_ | _** |
| Bounce Rate | <40% | **_ | _** |
| Demo Requests | 50-75 | **_ | _** |
| Assessment Completes | 400-500 | **_ | _** |
| Email Signups | 500+ | **_ | _** |
| Comments Submitted | 50+ | **_ | _** |
| Social Shares | 300+ | **_ | _** |
| Media Mentions | 2-3 | **_ | _** |
| Pipeline Value | $500K+ | **_ | _** |

---

## A/B Testing Plan

### Week 2-4: Optimization Tests

**Test 1: CTA Button Text**

- Control: "See Cryptographic Proof in Action"
- Variant A: "See How Cryptographic Proof Works"
- Variant B: "Protect Your CISO License"
- Measure: Click-through rate

**Test 2: CTA Button Position**

- Control: Top + Bottom
- Variant A: Top + Middle (Section 6) + Bottom
- Variant B: Every section end
- Measure: Overall CTA click rate

**Test 3: Headline A/B**

- Control: "The Sullivan Precedent: When 'I Didn't Know' Becomes a Felony"
- Variant A: "Your CISO Could Go to Jail: The Sullivan Precedent"
- Variant B: "The First CISO Ever Convicted: What It Means for You"
- Measure: Time on page, scroll depth, demo requests

---

## Social Media Monitoring

### LinkedIn Analytics

**Track**:

- Impressions (target: 10K+ Week 1)
- Reactions (target: 200+ Week 1)
- Comments (target: 50+ Week 1)
- Shares (target: 20+ Week 1)
- Profile views (founder account spike)
- Website clicks (track via UTM)

**Engagement Rate Formula**:

```
(Reactions + Comments + Shares) / Impressions × 100
Target: 3%+ engagement rate
```

---

### Hacker News Monitoring

**Track** (if posted):

- Upvotes (target: 100+ for front page)
- Comments (target: 50+)
- Position on front page (target: top 30)
- Time on front page (target: 4+ hours)
- Referral traffic (track via UTM)

---

### Media Mentions Tracking

**Monitor**:

- Google Alerts for "Sullivan Precedent" + "Halogate"
- Twitter/X mentions (@halogate, #Sullivan)
- Reddit discussions (r/cybersecurity, r/netsec, r/ciso)
- Industry blogs (Krebs, Dark Reading, TechCrunch)
- Trade publications (CSO Online, Security Magazine)

**Track**:

- Number of mentions
- Sentiment (positive, neutral, negative)
- Reach (publication audience size)
- Backlinks generated

---

## Implementation Checklist

### Google Analytics 4 Setup

- [ ] Create custom events (whitepaper_view, scroll_depth, etc.)
- [ ] Set up conversion goals (demo_request, assessment_start)
- [ ] Configure enhanced measurement (scroll depth, outbound links)
- [ ] Create custom dashboard for Sullivan tracking
- [ ] Set up real-time monitoring

### CRM Integration

- [ ] Create "Sullivan Precedent" lead source option
- [ ] Set up UTM parameter capture
- [ ] Configure lead scoring rules
- [ ] Create Sullivan-specific pipeline view
- [ ] Set up automated lead assignment

### Social Media Tracking

- [ ] Set up LinkedIn post analytics monitoring
- [ ] Create UTM-tagged links for all platforms
- [ ] Set up Google Alerts
- [ ] Configure Twitter/Reddit monitoring
- [ ] Create tracking spreadsheet for manual metrics

### Testing

- [ ] Test all GA4 events fire correctly
- [ ] Test UTM parameters capture correctly
- [ ] Test CRM lead source attribution
- [ ] Test demo request form → CRM flow
- [ ] Test assessment → lead capture flow

---

## Reporting Schedule

### Daily (Launch Week)

- Check page views, time on page, demo requests
- Monitor LinkedIn impressions and engagement
- Respond to comments (goal: <2 hour response time)
- Track referral sources

### Weekly (Month 1)

- Compile Week 1, Week 2, Week 3, Week 4 dashboards
- Analyze top-performing CTAs
- Review scroll depth and engagement
- Calculate conversion rates
- Identify optimization opportunities

### Monthly (Ongoing)

- Full analytics report (views, conversions, revenue)
- ROI calculation (pipeline value vs. creation cost)
- Content performance comparison (Sullivan vs. Screenshots whitepaper)
- Plan for next whitepaper based on learnings

---

## Success Criteria

### Launch Success (Week 1)

- ✅ 1,000+ page views
- ✅ 15-25 demo requests
- ✅ 10K+ LinkedIn impressions
- ✅ 200+ LinkedIn reactions
- ✅ Industry discussion sparked

### Month 1 Success

- ✅ 5,000+ page views
- ✅ 50-75 demo requests
- ✅ 2-3 media mentions
- ✅ $500K+ pipeline value

### Long-Term Success (6 Months)

- ✅ 20K+ page views
- ✅ 200+ demo requests
- ✅ $2M+ pipeline value
- ✅ Recognized thought leadership
- ✅ Momentum for whitepaper series

---

## Data Privacy Compliance

### GDPR/Privacy Considerations

- ✅ Cookie consent banner (if not already)
- ✅ Analytics anonymize IP addresses
- ✅ CRM lead capture: explicit consent
- ✅ Comment form: privacy notice included
- ✅ Email signups: double opt-in

---

## Tools Required

**Analytics**:

- Google Analytics 4
- Google Tag Manager (optional, for event tracking)
- Hotjar or similar (optional, for heatmaps)

**CRM**:

- HubSpot or Salesforce (lead attribution)
- UTM parameter capture
- Pipeline reporting

**Social Monitoring**:

- LinkedIn Analytics (native)
- Google Alerts (free)
- Mention.com or similar (optional, paid)

**Reporting**:

- Google Data Studio (dashboards)
- Google Sheets (manual tracking)
- CRM native reporting

---

## Next Steps

1. **Implement GA4 Events** (2 hours)
   - Create custom events
   - Test firing
   - Set up dashboard

2. **Configure CRM Tracking** (1 hour)
   - Add Sullivan lead source
   - Set up UTM capture
   - Test lead flow

3. **Create UTM Links** (30 min)
   - LinkedIn campaign link
   - Hacker News link
   - Email signature link

4. **Set Up Monitoring** (1 hour)
   - Google Alerts
   - Social media monitoring
   - Create tracking spreadsheet

5. **Test Everything** (1 hour)
   - Click all CTAs, verify tracking
   - Submit test demo request
   - Submit test comment
   - Verify CRM attribution

**Total Setup Time**: ~5-6 hours

---

**Status**: Setup Plan Complete, Ready for Implementation
**Next Task**: Test external links and add social meta tags
