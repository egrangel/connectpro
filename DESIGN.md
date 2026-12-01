---
name: Rede Connect UPP
description: A search-first directory for finding and contacting professionals in the Rede Connect UPP community.
colors:
  primary: "#1A3D8A"
  accent: "#B8741A"
  surface: "#F7F3EA"
  text: "#0F1E40"
  panel: "color-mix(in srgb, var(--color-surface, #F7F3EA) 54%, white)"
  muted: "color-mix(in srgb, var(--color-text, #0F1E40) 68%, white)"
  line: "color-mix(in srgb, var(--color-text, #0F1E40) 19%, transparent)"
  action: "color-mix(in srgb, var(--color-primary, #1A3D8A) 73%, black)"
  action-hover: "color-mix(in srgb, var(--color-primary, #1A3D8A) 57%, black)"
  soft-primary: "color-mix(in srgb, var(--color-primary, #1A3D8A) 8%, white)"
  white: "#FFFFFF"
  admin-workspace: "#F1F5F9"
  admin-rail: "#172438"
  admin-current: "#30435D"
  admin-ink: "#0F172A"
  admin-nav: "#E2E8F0"
  admin-focus: "#557CAC"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 2.5vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 1.25rem + 1.2vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.17
    letterSpacing: "-0.03em"
  category:
    fontSize: "1.125rem"
    fontWeight: 700
  meta:
    fontSize: "0.8125rem"
    fontWeight: 600
  caption:
    fontSize: "0.75rem"
    fontWeight: 600
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 650
rounded:
  control: "10px"
  pill: "9999px"
  admin-control: "6px"
spacing:
  frame: "76rem"
  gutter: "clamp(1rem, 4vw, 3.5rem)"
  hero-inset: "clamp(1.5rem, 4vw, 4rem)"
  grid-gap: "1.375rem"
  admin-inset: "clamp(1.25rem, 4vw, 3.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.625rem 0.75rem"
  directory-search:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.375rem"
  category-current:
    backgroundColor: "{colors.soft-primary}"
    textColor: "{colors.action}"
  listing-preview:
    backgroundColor: "{colors.white}"
    textColor: "{colors.text}"
    typography: "{typography.title}"
  account-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.text}"
  admin-nav-current:
    backgroundColor: "{colors.admin-current}"
    textColor: "{colors.white}"
    rounded: "{rounded.admin-control}"
    padding: "0.6rem 0.7rem"
---

# Design System: Rede Connect UPP

## Overview

**Creative North Star — Find someone in the network**

The homepage places the search inside a high-contrast masthead. Three intersecting rings echo the network emblem and turn into place on entry. A compact category index and cards prioritize finding a professional and reaching them directly.

Public branding comes from runtime settings. The administration workspace uses a fixed slate palette so its controls remain legible while staff edit the public theme.

## Colors

The masthead and primary actions use a 73% primary mix with black. Hovering actions deepens the mix to 57% primary. The accent marks ratings, curation and the selected sort. The public focus outline mixes 55% accent with ink.

White defines interactive surfaces. A soft tint of primary marks active categories, profile headings and the invitation to advertise. The configured surface sets the canvas and ink supplies text and hairlines. Slate supplies the admin canvas, rail, navigation and focus colors.

The four public colors and base radius in the tokens are the shipped defaults. The root layout injects the configured values and globals.css derives the supporting colors. The settings preview has its own scope for previewing changes.

## Typography

Geist runs throughout the interface. Heavy display headlines use compact line heights and letter spacing, with listing names one step above the body. Category counts, carousel controls and admin tables use tabular digits.

## Layout

The public frame caps at 76rem with fluid side gutters. The masthead is full width and its search stays within 38rem. Filtered routes keep the search above the results within the frame. Categories wrap on narrow screens and sit beside results at 48rem. Results use 15.75rem as the preferred minimum column width and reserve empty tracks for sparse result sets.

On profiles, contact methods come before the description in the reading order and move to the right column at 48rem. Account panels use a narrow measure and increase their inset padding at 40rem.

The admin rail sits above content on narrow screens and becomes a 13.75rem left column at 54rem. The workspace uses a 75rem content cap and fluid padding.

## Elevation & Depth

Tonal changes and hairlines establish boundaries. The masthead orbit turns once over 1100ms. Results and profile headers enter with a 180ms opacity and position transition. Reduced-motion preferences show these elements in their settled state. The account member card uses layered tinted shadows and a 420ms straightening transition.

## Shapes

Controls, result cards and contact panels share the configured radius. The masthead meets the viewport edges. Sort options use pills. Admin rail links have 6px corners.

## Components

- **Primary action and text field** share a 44px minimum height. The action uses white text on darkened primary. The white field gains a primary border on focus. The public keyboard outline is 3px with a 3px offset.
- **Search** combines a labeled field, icon and submit button in one white group. The form wraps at narrow sizes and keeps the button readable.
- **Categories** show the current choice with a primary tint and stronger weight. The homepage shows published counts and uses a disclosure for additional categories.
- **Listing preview** pairs a framed white card with optional 4:3 media, a link to the profile and an independent WhatsApp link when available. Ratings depend on review settings and recorded data.
- **Profile contact** presents each channel with an icon, action label and destination. The first available channel takes the primary treatment, with WhatsApp first when supplied.
- **Admin navigation** uses pale slate text on a dark rail, a lighter active surface and an underline for the current page.

## Do's and Don'ts

- Do use the configured colors and radius on public controls.
- Do keep search above categories and results, and contacts early in profile reading order.
- Do show rating data when reviews are enabled and data is available.
- Do use fixed slate colors in the admin workspace and scope public theme experiments to its settings preview.

## Default banner photography

The two bundled banner slides use original illustrative photography generated for the directory. Each WebP has a provenance sidecar. The directory displays the configured banner when the network adds its own photography, below the search masthead. Stored references to earlier bundled banner artwork resolve to the current assets.

## Account and member listings

Sign-in, registration, password recovery, and the member listing index and editors share the same site gutter, heading position, and white panel through MemberPage. The content column caps at 44rem. Registration places optional support beside the form on desktop and after it on phones, with the live name preview beside the name field on mobile.
