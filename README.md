# ArtHall

An app for artists to arrange their works and see them in an open 3D space. English and Persian, day and night.

Address: https://manamomaria.github.io/arthall/

## هر کس گالری خودش را دارد
- این لینک را می‌شود برای هر هنرمندی فرستاد. هر کس با آثار نمونه شروع می‌کند.
- عکس‌ها و نوشته‌ها فقط در مرورگر همان دستگاه می‌مانند. به گیت یا جای دیگری فرستاده نمی‌شوند و کسی با لینک آن‌ها را نمی‌بیند.
- نصب روی گوشی: در آیفون با Safari، دکمهٔ Share و بعد Add to Home Screen. در اندروید با Chrome، منو و بعد Add to Home screen.
- با پاک کردن برنامه یا داده‌های مرورگر، آثار هم پاک می‌شوند. در صفحهٔ «اشتراک» می‌شود فایل پشتیبان گرفت و روی همان دستگاه یا دستگاه دیگر باز کرد.

## پورتفولیو و رزومه
- صفحهٔ «پورتفولیو»: رزومه از روی چیزی که هنرمند یک بار می‌نویسد مرتب می‌شود و یک فایل PDF فارسی یا انگلیسی روی خود گوشی ساخته می‌شود.
- آثار بر اساس نوع، موضوع، رنگ، نمایشگاه، مجموعه، سال یا وضعیت چیده می‌شوند. هیچ‌کدام به هوش مصنوعی یا کلید نیاز ندارد.
- تحویل گالری آماده: فایل پشتیبان را برای هنرمند بفرستید تا با «باز کردن فایل گالری» بازش کند.

## دسترسی دادن به بازدیدکننده (روی هاست خودتان)
روی GitHub Pages این بخش دیده نمی‌شود. برای روشن شدنش:
1. یک هاست لینوکس با PHP 8 یا بالاتر، SSL و دامنه لازم است. دیتابیس لازم نیست.
2. همهٔ فایل‌ها را در پوشهٔ `public_html` بگذارید.
3. از `api/config.sample.php` یک کپی با نام `api/config.php` بسازید و رمزی با دست‌کم ۱۲ حرف در آن بنویسید. این فایل را هرگز روی گیت نگذارید.
4. نشانی سایت با `/admin.html` را باز کنید و برای هر هنرمند یک کد بسازید.

Sharing needs PHP 8+ with mbstring and HTTPS, no database. Galleries are kept in `arthall-data`, next to the public folder and not inside it.

## هوش مصنوعی (اختیاری)
با ChatGPT یا Gemini خود هنرمند: در صفحهٔ هر اثر، سؤال و عکس را بفرستید و جواب را بچسبانید. کلید لازم نیست.

راه پیشرفته، در پایین تنظیمات: با کلید API خودتان از Anthropic، برنامه از روی عکس عنوان، متریال و داستان را می‌نویسد. حساب API جدا از اشتراک Claude و پولی است. کلید فقط در همان مرورگر می‌ماند. بدون آن همه چیز دستی کار می‌کند.

Optional AI: the artist's own Anthropic API key, kept in that browser only. Photos go straight from the browser to Anthropic when the artist asks for it. Set a low spending limit on the key's account.

## Files
- `app.js` (studio, storage, backup), `space.js` (the open 3D space), `portfolio.js` (the PDF), `api/` and `admin.html` (optional sharing on a PHP host), `style.css`, `sw.js` (offline use)
- `art/`: generated sample paintings
- `vendor/`: three.js (MIT) and two React Bits components, CircularGallery and LightRays (MIT + Commons Clause: usable inside a product, not to be sold on their own). `claude.js` is the Anthropic SDK (Apache 2.0) with a small wrapper. Licences are in the folder.

No payment feature, and no server unless you host `api/` yourself. Everything in this repository is public.
