# ArtHall

An app for arranging artworks and showing them in a 3D gallery. English and Persian, day and night.

- **Customer gallery:** the site address itself
- **Artist studio:** the same address with `#studio` at the end

## راه‌اندازی
1. در همین مخزن: Settings، بعد Pages، بعد Deploy from a branch، شاخهٔ `main` و پوشهٔ `/ (root)`، سپس Save.
2. آدرس را با `#studio` در گوشی باز کنید. در آیفون با Safari: دکمهٔ Share و بعد Add to Home Screen. در اندروید با Chrome: منو و بعد Add to Home screen.
3. نوشته‌ها و عکس‌ها را تغییر دهید. تغییرات اول فقط روی همان گوشی است.
4. دکمهٔ «انتشار» را بزنید تا مشتری‌ها هم ببینند. بار اول یک کلید گیت‌هاب با دسترسی Contents: Read and write فقط برای همین مخزن لازم است. کلید روی همان دستگاه می‌ماند و نباید در این مخزن گذاشته شود.

## هوش مصنوعی (اختیاری)
در استودیو، صفحهٔ تنظیمات، بخش «کمک هوش مصنوعی»: با کلید API خودتان از Anthropic، برنامه از روی عکس عنوان، متریال و داستان را می‌نویسد. حساب API جدا از اشتراک Claude و پولی است. کلید فقط در همان مرورگر می‌ماند، منتشر نمی‌شود و نباید در این مخزن گذاشته شود. بدون آن همه چیز دستی کار می‌کند.

Optional AI: the artist's own Anthropic API key, kept in that browser only. Photos go straight from the browser to Anthropic when the artist asks for it. Set a low spending limit on the key's account.

## Files
- `data/gallery.json` and `data/img/`: the published works. The app writes these when you press Publish.
- `app.js` (studio, storage, publishing), `space.js` (the open 3D space), `style.css`, `sw.js` (offline use)
- `art/`: generated sample paintings
- `vendor/`: three.js (MIT) and two React Bits components, CircularGallery and LightRays (MIT + Commons Clause: usable inside a product, not to be sold on their own). `claude.js` is the Anthropic SDK (Apache 2.0) with a small wrapper. Licences are in the folder.

No server and no payment feature. Everything in this repository is public.
