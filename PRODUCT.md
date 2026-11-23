# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the repository and the owner's brief (28.10.2026); the owner delegated
> product decisions ("tamamen her şey sende"). Items marked *(inferred)* await client confirmation.

## Platform

web

## Users

- Drilling contractors, water-well drillers, quarry and mining site engineers, tunnelling
  subcontractors in Türkiye, Central Asia, the Middle East, the Balkans and Africa *(inferred)*.
- They arrive with a concrete job: a formation, a hole diameter, a compressor and a depth.
  They need the right DTH hammer, bit, rod or airlift head, and a quote, fast.
- Procurement staff who compare specs (shank standard, thread, CFM, bar) before ordering.

## Product Purpose

NMG Sondaj Malzemeleri San. ve Tic. Ltd. Şti. designs and manufactures heavy-duty drilling
equipment in Ankara (İvedikköy) since 1995. The site turns a visitor's field parameters into
a recommended tool and a request for quotation (RFQ). Success: qualified RFQs and calls.

## Positioning

A domestic manufacturer (not a reseller) that machines, heat-treats and tests in its own
plant, matching the shank standards of the global brands (DHD, Mission, QL, SD) and talking
in field parameters: formation hardness, hole diameter, compressor bar, depth.

## Operating Context

- Four product groups: Kaya Delgi ve Tünel; Su Sondaj; Kuyu Tahliyesi (airlift);
  Kuyu Dibi Tabanca ve Bit (DTH 3″–12″).
- Six catalog items in `src/lib/drillingEngine.js` (DTH 400, DTH 600, 165 mm concave bit,
  T51 SpeedRod, 89 mm drill pipe, AirLift 200) with shank, size, hole, bar, CFM, kg, thread.
- A drilling simulator (`drillingEngine.js`) estimates ROP, CFM, duration and recommends a
  hammer and bit face from formation, diameter, pressure and depth.
- RFQ form with product group, hole diameter, notes, honeypot and KVKK consent.
- Contact: +90 312 354 58 24, 444 4 889, info@nmgsondaj.com.tr; Mon–Fri 08:00–18:30,
  Sat 08:30–14:00.

## Capabilities and Constraints

- Vanilla HTML/CSS/ES modules, no framework, static deploy on Vercel (`public/`).
- No browser storage; state only in the URL (`?mod=`, `?lang=`).
- Languages TR (default), EN, RU.
- Every source file carries the 11Hopem header; no Turkish characters in code comments.

## Brand Commitments

- Name "NMG Sondaj"; logo: three navy (#1B2C6B) tiles with N, M, G (`assets/images/logo.svg`).
- The old slogan "Deler. Geçer. Durmaz." was dropped by the owner on 28.10.2026 as too harsh; the
  chosen concept leads with "Her formasyona doğru takım." instead.
- The owner rejected loud/garish palettes ("cırtlak") on 26.10.2026.

## Evidence on Hand

- Founded 1995, Ankara plant, API Spec 7-1 threads, DTH 3″–12″ range.
- Unconfirmed: "42 countries", "6,500 m²", "140 active products" *(inferred, needs client)*.
- Unconfirmed, carried over from the current site copy: every lot is tested with spectrometer, HRC hardness and
  ultrasonic crack testing; 3.1 mill certificate *(needs client)*.
- Real product photos on file since 23.11.2026: two 15-inch tricone bits (DGA517GT, DGA53xGKT) shot in the warehouse; the last digit of the second bit is stamped over and still needs the owner's confirmation. No factory photography, customer names, testimonials or certificates on file. Do not invent them.

## Product Principles

1. Speak in field parameters, not adjectives.
2. Every page path ends at a quote or a phone call.
3. Show the plant: manufacturer, not trader.
4. Specs are scannable and comparable.
