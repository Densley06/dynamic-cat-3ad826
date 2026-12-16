# Noire Mobile Detailing Site Code

This folder contains a phone-first static website for Noire Mobile Detailing.

## Pages

- `index.html` - homepage with packages, pricing, add-ons, fleet CTA, and quote CTAs
- `booking.html` - quote request page that opens a prepared text or email
- `gallery.html` - favorite detail photo gallery linked from the homepage
- `gallery.js` - gallery arrows, swipe, and tap-to-preview behavior
- `monthly-plans.html` - monthly maintenance plan page
- `styles.css` - shared styling
- `booking.js` - booking page text/email message builder
- `robots.txt` and `sitemap.xml` - local SEO basics
- `assets/` - Noire images, gallery photos, and the downloadable contact card

## Important

The booking form is static. It does not save messages to a database. It creates a text or email the customer can send to Noire.

Before going live, replace placeholder/social links if needed and make sure the file names match your host. If your current site uses `/monthly-plans` without `.html`, your host can either redirect `/monthly-plans` to `monthly-plans.html` or rename the file according to your hosting setup.
