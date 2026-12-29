# ArtHall

An app for artists to arrange their works and see them in an open 3D space. English and Persian, day and night.

Address: https://manamomaria.github.io/arthall/

## هر کس گالری خودش را دارد
- این لینک را می‌شود برای هر هنرمندی فرستاد. هر کس با آثار نمونه شروع می‌کند.
- عکس‌ها و نوشته‌ها فقط در مرورگر همان دستگاه می‌مانند. به گیت یا جای دیگری فرستاده نمی‌شوند و کسی با لینک آن‌ها را نمی‌بیند.
- نصب روی گوشی: در آیفون با Safari، دکمهٔ Share و بعد Add to Home Screen. در اندروید با Chrome، منو و بعد Add to Home screen.
- با پاک کردن برنامه یا داده‌های مرورگر، آثار هم پاک می‌شوند. در صفحهٔ «اشتراک» می‌شود فایل پشتیبان گرفت و روی همان دستگاه یا دستگاه دیگر باز کرد.

## هوش مصنوعی (اختیاری)
در تنظیمات، بخش «کمک هوش مصنوعی»: با کلید API خودتان از Anthropic، برنامه از روی عکس عنوان، متریال و داستان را می‌نویسد. حساب API جدا از اشتراک Claude و پولی است. کلید فقط در همان مرورگر می‌ماند. بدون آن همه چیز دستی کار می‌کند.

Optional AI: the artist's own Anthropic API key, kept in that browser only. Photos go straight from the browser to Anthropic when the artist asks for it. Set a low spending limit on the key's account.

## Files
- `app.js` (studio, storage, backup), `space.js` (the open 3D space), `style.css`, `sw.js` (offline use)
- `art/`: generated sample paintings
- `vendor/`: three.js (MIT) and two React Bits components, CircularGallery and LightRays (MIT + Commons Clause: usable inside a product, not to be sold on their own). `claude.js` is the Anthropic SDK (Apache 2.0) with a small wrapper. Licences are in the folder.

No server and no payment feature. Everything in this repository is public.
