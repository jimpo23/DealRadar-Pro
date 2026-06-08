# DealRadar Auto — Project Proposal
### Car Dealer Price Comparison Mobile App

---

## Executive Summary

**DealRadar Auto** is a consumer-facing mobile application that aggregates vehicle listings from dealerships and private sellers, then presents them sorted by price so shoppers can instantly identify the best deals in their area. The app empowers car buyers with real-time, location-aware pricing data, side-by-side comparison tools, and smart "Best Deal" scoring — cutting through the confusion of scattered listings and high-pressure dealership visits.

---

## Problem Statement

Car buyers in the United States waste an average of 15+ hours researching vehicle purchases across dozens of disconnected websites. Prices for the same make, model, and year can vary by thousands of dollars within a single metro area, yet consumers have no easy way to see all listings in one place, sorted and filtered to match their exact needs.

**DealRadar Auto** solves this by becoming the single source of truth for local car pricing.

---

## Product Vision

> "Find your next car at the best price, within miles of where you live — in under 5 minutes."

The app will serve first-time car buyers, budget-conscious shoppers, and deal-hunters who want transparency and confidence before ever stepping into a dealership.

---

## Core Features

### 1. Search & Discovery
- **Smart search bar** — Search by make, model, trim, and year (e.g., *2016 Toyota Camry LE*)
- **Autocomplete suggestions** — Instant make/model/trim lookup as the user types
- **Location-aware results** — Defaults to the user's current city (e.g., Fresno, CA) using device GPS
- **City search** — Manually search any city: Los Angeles, San Diego, Sacramento, etc.

### 2. Filters & Sorting
| Filter | Options |
|---|---|
| Distance | 25 / 50 / 100 / 250 miles |
| Price Range | Slider with min/max |
| Mileage | Under 30K, 50K, 75K, 100K+ |
| Title Status | Clean title only |
| Accident History | No accidents reported |
| Seller Type | Dealership / Private seller |
| Sort Order | Price: Low to High (default), High to Low, Mileage, Newest |

### 3. Listing Details
Each car listing displays:
- **Price** (prominently displayed)
- **Mileage**
- **Dealer or seller name**
- **City and distance** from user
- **Phone number** (tap-to-call)
- **Direct listing link** (opens original ad)
- **Vehicle history badge** (clean title, accident reported)
- **Photos** (sourced from original listing)

### 4. Best Deal Label
A proprietary **DealScore™** algorithm calculates a "Best Deal" badge based on:
- Price vs. average market value for that make/model/year/trim
- Mileage relative to age of vehicle
- Title and accident history
- Listings in the top 15% of value receive a **"Best Deal 🏷"** label

### 5. Favorites
- Save any listing to a personal **Favorites** list
- Favorites persist across sessions
- Receive optional price-drop notifications on saved cars

### 6. Side-by-Side Comparison
- Select 2–4 cars to compare simultaneously
- Comparison table shows: price, mileage, year, trim, dealer, distance, DealScore™
- Highlight best value cell in each row

---

## Data Sources & Integration Strategy

The app will aggregate listings via:

| Source Type | Method | Examples |
|---|---|---|
| Public listing APIs | API integration (where available) | Cars.com, CarGurus, AutoTrader |
| Structured data scraping | Scheduled crawlers (compliance-checked) | Craigslist, Facebook Marketplace |
| Dealer direct feeds | CSV/XML inventory feeds | Franchise & independent dealers |
| User-submitted listings | In-app private seller form | Peer-to-peer |

> **Note:** All data collection will comply with each platform's Terms of Service. Legal review of scraping agreements is included in Phase 1.

Data is refreshed every **4–6 hours** for API sources and **12–24 hours** for scraped sources.

---

## Technical Architecture

### Platform
- **Mobile App:** React Native (iOS + Android) via Expo
- **Backend API:** Node.js / Express with PostgreSQL database
- **Search Engine:** Elasticsearch or Meilisearch for fast vehicle search
- **Geocoding:** Google Maps API / Mapbox for location search and distance filtering
- **Data Pipeline:** Scheduled Node.js workers for listing ingestion and deduplication

### Key Infrastructure Components
```
User Device (iOS/Android)
    ↓
React Native App (Expo)
    ↓
REST API (Express / Node.js)
    ↓
PostgreSQL (listings, users, favorites)
    ↓
Elasticsearch (search index)
    ↓
Data Workers (ingestion, dedup, DealScore™ calc)
    ↓
External Sources (APIs, scrapers, dealer feeds)
```

### Third-Party Services
| Service | Purpose |
|---|---|
| Google Maps API | Geocoding, distance calculation |
| Firebase / OneSignal | Push notifications (price drops) |
| Stripe | Future: premium subscription |
| Sentry | Error tracking |
| AWS S3 | Image caching |

---

## Go-to-Market Strategy

**Phase 1 Launch Market:** Fresno, CA
- Dense dealership market, mid-sized city, ideal for testing
- Expand to Los Angeles, San Diego, Sacramento in Month 3

**Target Users:**
- Age 22–45, smartphone-first car buyers
- Households earning $35K–$85K/year (value-conscious buyers)
- First-time buyers and people replacing a vehicle within 12 months

**User Acquisition Channels:**
- App Store Optimization (ASO)
- Social media (TikTok & Instagram — "best car deal of the day" content)
- Google UAC (universal app campaigns)
- Partnerships with local credit unions and insurance brokers

---

## Monetization Model

### Free Tier
- Full search and filtering
- View all listings
- Save up to 5 favorites
- 2 side-by-side comparisons

### DealRadar Pro — $4.99/month or $39.99/year
- Unlimited favorites
- Unlimited comparisons
- Price drop alerts
- VIN history summary (via CARFAX/AutoCheck integration)
- No ads

### B2B — Dealer Spotlight (Advertising)
- Dealers can pay for featured placement in search results
- "Certified Partner Dealer" badge
- Lead generation reporting dashboard
- Estimated: $299–$999/month per dealer

---

## Project Timeline

### Phase 1 — Foundation (Months 1–2)
| Week | Deliverable |
|---|---|
| 1–2 | Legal review of data sources; finalize data partnerships |
| 3–4 | Backend API scaffold; database schema; data ingestion pipeline |
| 5–6 | Search engine setup; geocoding integration; listing dedup logic |
| 7–8 | Mobile app scaffold; core search screen; listing detail screen |

### Phase 2 — Core Features (Months 3–4)
| Week | Deliverable |
|---|---|
| 9–10 | Filters + sorting; location search; distance filter |
| 11–12 | Favorites system; user accounts; push notifications |
| 13–14 | Side-by-side comparison; DealScore™ algorithm |
| 15–16 | UI polish; performance testing; beta build |

### Phase 3 — Beta & Launch (Month 5)
| Week | Deliverable |
|---|---|
| 17 | Closed beta (Fresno, CA — 200 test users) |
| 18 | Feedback iteration + bug fixes |
| 19 | App Store & Google Play submission |
| 20 | **Public launch — Fresno, CA** |

### Phase 4 — Growth (Months 6–9)
- Expand to Los Angeles, San Diego, Sacramento
- Launch DealRadar Pro subscription
- Dealer advertising portal
- VIN history integration
- Price history charts per listing

---

## Team & Resources

### Core Team Required

| Role | Headcount | Type |
|---|---|---|
| Product Manager | 1 | Full-time |
| Backend Engineer (Node.js / PostgreSQL) | 1–2 | Full-time |
| Mobile Engineer (React Native / Expo) | 1–2 | Full-time |
| Data Engineer (pipeline, scrapers) | 1 | Full-time or contract |
| UI/UX Designer | 1 | Contract (Phases 1–2) |
| QA Engineer | 1 | Contract (Phases 2–3) |
| Legal Counsel | — | As-needed / retainer |

### Optional / Later Hires
- Growth / Marketing Manager (Month 4+)
- Sales Representative for dealer advertising (Month 6+)
- DevOps / Infrastructure Engineer (Month 5+)

---

## Budget Estimate

### One-Time Development Costs (Months 1–5)

| Category | Estimated Cost |
|---|---|
| Backend Engineering (5 months × 2 devs) | $80,000 – $100,000 |
| Mobile Engineering (5 months × 2 devs) | $80,000 – $100,000 |
| Data Engineering (5 months × 1 dev) | $35,000 – $50,000 |
| UI/UX Design (contract, 2 months) | $15,000 – $25,000 |
| QA Testing (contract, 2 months) | $10,000 – $15,000 |
| Legal Review & Compliance | $5,000 – $10,000 |
| **Total Development** | **$225,000 – $300,000** |

### Monthly Operating Costs (Post-Launch)

| Category | Estimated Monthly Cost |
|---|---|
| Cloud infrastructure (AWS/GCP) | $2,000 – $4,000 |
| Google Maps API | $500 – $1,500 |
| Push notifications (Firebase) | $0 – $500 |
| Monitoring & error tracking | $200 – $500 |
| Data source licensing / API fees | $1,000 – $3,000 |
| Marketing & user acquisition | $3,000 – $10,000 |
| **Total Monthly OpEx** | **$6,700 – $19,500** |

### Summary

| Phase | Cost |
|---|---|
| Development (Months 1–5) | $225,000 – $300,000 |
| Operating (Months 6–12) | $80,000 – $234,000 |
| **Total First-Year Budget** | **$305,000 – $534,000** |

> **Recommended seed funding target: $400,000** to cover development, launch, and 6 months of operations.

---

## Revenue Projections (Year 1)

| Revenue Stream | Conservative | Optimistic |
|---|---|---|
| Pro Subscriptions (Year 1 users × ~5% conversion) | $12,000 | $48,000 |
| Dealer Advertising (10–30 dealer partners) | $36,000 | $120,000 |
| **Total Year 1 Revenue** | **$48,000** | **$168,000** |

> Break-even target: Month 18–24, contingent on dealer advertising scale.

---

## Risks & Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Data source access revoked (ToS changes) | Medium | Diversify to 5+ sources; prioritize API partnerships |
| Listing data staleness / inaccuracy | Medium | 4–6 hour refresh cycles; flag stale listings |
| App Store rejection | Low | Follow Apple/Google guidelines from day one |
| Low user acquisition / slow growth | Medium | Start narrow (Fresno) before scaling |
| Competitor launches similar product | Medium | Move fast; differentiate with DealScore™ and UX |
| Legal challenges from data aggregation | Low–Medium | Legal review upfront; use only ToS-compliant sources |

---

## Success Metrics

| Metric | 3-Month Target | 6-Month Target | 12-Month Target |
|---|---|---|---|
| App Downloads | 2,000 | 10,000 | 40,000 |
| Monthly Active Users | 800 | 4,000 | 18,000 |
| Pro Subscribers | 50 | 300 | 1,500 |
| Dealer Ad Partners | 5 | 15 | 35 |
| Avg. Session Duration | 4 min | 5 min | 6+ min |
| App Store Rating | ≥ 4.0 | ≥ 4.2 | ≥ 4.4 |

---

## Conclusion & Next Steps

DealRadar Auto addresses a genuine, widespread pain point in the consumer automotive market. With a focused MVP launch in Fresno, CA, a clear path to monetization through dealer advertising and Pro subscriptions, and a compelling data-driven differentiator in the DealScore™ algorithm, the app is positioned for strong regional traction and national expansion.

### Immediate Next Steps
1. ✅ Approve project proposal and secure seed funding
2. Begin legal review of data source agreements
3. Hire or contract backend and mobile engineers
4. Finalize data partnership agreements with Cars.com, CarGurus, or AutoTrader
5. Begin Phase 1 development sprint

---

*Prepared by: [Your Name / Team]*
*Date: June 8, 2026*
*Version: 1.0*
