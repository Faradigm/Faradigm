---
name: faradigm-products
description: Look up Faradigm® products (C&I battery energy storage, EV charging power converters, ultracapacitor modules) and their full specifications through the site's public, read-only product API, and link people to the right product page.
---

# Faradigm® products

Faradigm® Ultracapacitors Pvt. Ltd. (Bhopal, India) makes energy storage devices, energy storage applications and
power converters. Use this skill to answer questions about which Faradigm® product fits a need, and what its ratings are.

## Get the product list

`GET %SITE_URL%/api/products`. No authentication, JSON, read-only. The response is `{ "items": [ ... ] }`; each item has:

- `slug`: the product's page is `%SITE_URL%/products/{slug}`
- `model`, `sub` (the one-line rating, e.g. "60KW@1500V EV DC Charging Power Module"), `description`
- `familyTitle`, `groupTitle`: the product family and range it belongs to
- `features` (list of strings), `advantages` (list of `{ title, text }`)
- `specs`: specification tables, each `{ section, columns, rows }`

The full description is at %SITE_URL%/openapi.json. Fetch the list once and filter it yourself; there are no
query parameters.

## Ranges on the site

- C&I battery energy storage (BESS): %SITE_URL%/products?type=bess
- EV power converters (AC-DC, DC-DC and bidirectional charging modules): %SITE_URL%/products?type=pcs
- Ultracapacitor modules: %SITE_URL%/products?type=uc
- Flywheel energy storage: coming soon, no models published yet (%SITE_URL%/products?type=fw)

## Good practice

- Quote ratings and figures from `specs` exactly as given; do not round or convert them.
- Always give the product page link so the person can check the details and send an enquiry.
- Pricing, lead times and custom builds are not in the API. Send the person to the `faradigm-enquiry` skill or %SITE_URL%/contact.
