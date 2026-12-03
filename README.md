# THE BOPP BAGS - Website

Static site (HTML, CSS, vanilla JavaScript). No build step: open `index.html`, or upload the whole folder to any host.

## Structure
- `index.html` - home: 4-slide banner, parallax sections, product cards
- `pages/` - about, products, 6 category pages, why-choose-us, contact
- `css/style.css` - theme (light theme; colours are variables at the top)
- `js/main.js` - slider, parallax, scroll reveal, contact form to WhatsApp
- `assets/` - logo and images. Files ending `-sky` are recoloured copies (green changed to light blue); the originals sit beside them.

## WhatsApp number (+91 81246 21135)
Every Enquire button is a `https://wa.me/918124621135?text=...` link with the product name filled in.
To change the number, find and replace `918124621135` in all `.html` files and `js/main.js`,
and replace the visible text `+91 81246 21135` in the `.html` files.

## Parallax
Add `data-speed="0.2"` to an element to make it move with scroll (negative = opposite direction).
Parallax and autoplay are switched off for visitors who have "reduce motion" turned on.
Small screens use half the movement.
