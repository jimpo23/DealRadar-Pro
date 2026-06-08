---
name: Brand filter and search priority
description: How make/brand filtering and search result ranking work in CarContext and index.tsx
---

The `Filters` interface has `makeBrand?: string` which filters `filteredCars` to exact make match.

In `index.tsx`, `BRAND_CHIPS` array (All, Toyota, Honda, Ford, BMW, Mercedes, Porsche, Chevy, Tesla, Lexus, Dodge, Audi) drives the horizontal chips. `handleBrandPress` sets `filters.makeBrand` (undefined for All).

In `filteredCars` useMemo (CarContext), the search sort scores results:
- 4 = exact full string match
- 3 = starts with query
- 2 = all words present
- 1 = partial match

**Why:** User requirement that searching "2016 Toyota Camry LE" must never show unrelated brands in primary results. Brand filter and vehicleCategories filter are independent (brand chips clear vehicleCategories, FilterSheet can set vehicleCategories).
