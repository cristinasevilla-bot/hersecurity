# Images — drop the real photos here

Every image on the site is currently a **labelled placeholder** so the layout
is finished and you can add photos whenever they're ready. Placeholders show a
purple gradient with a small note (e.g. *"Photo slot 1 — swap image here"*).

## The moving panels (sliders)

The homepage hero and the About page use a **sliding panel** (feedback item 5).
Each has a `.slide` with a `<div class="slide-bg placeholder">`. To use a real
photo, replace the placeholder div with an image:

```html
<!-- before -->
<div class="slide-bg placeholder"></div>

<!-- after -->
<div class="slide-bg"><img src="assets/images/walk-home-safety.jpg" alt="Woman walking home safely at night"></div>
```

Remove the little `<span class="ph-tag">…</span>` tag once the real image is in.

## The single photo slots

Where you see a `.photo-slot` block (About story, Membership, eBook cover,
Community), drop an image inside it:

```html
<div class="photo-slot">
  <img src="assets/images/officers-on-tournament.jpg" alt="Female close protection officers on operation">
</div>
```

## Suggested filenames (match the marketing set you already have)

walk-home-safety.jpg · travel-smarter.jpg · night-out-safety.jpg ·
youre-not-alone.jpg · stay-safe-in-public.jpg · workplace-safety.jpg ·
home-security-basics.jpg · ebook-cover.jpg · officers-on-tournament.jpg ·
community-women.jpg

**Tips:** landscape ~1600×1000px for hero slides, portrait ~1000×1250px for
the 4:5 photo slots. Keep files under ~400KB (use JPG/WebP) for fast loading.
Always fill in a meaningful `alt=""` for accessibility.
