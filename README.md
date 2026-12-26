# DecaStep

Presentation site, support page and privacy policy for the DecaStep iOS app, served at https://decastep.com (GitHub Pages).

- Texts in 6 languages: `_src/strings.py`. Layout: `_src/build.py` and `_src/site.css`.
- 3D staircase: `_src/scene.js` (three.js); after changing it run `cd _src && npm i && npm run scene`. Page behaviour: `_src/site.js`.
- After a change run `python3 _src/build.py .` and commit; do not edit the generated `index.html` files or `assets/site.css` by hand.
- `privacy.html` is edited by hand. App Store Connect points to `/privacy.html` and `/#support`: keep both addresses.
