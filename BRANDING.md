# Icon source and conversion

- Application source: public/icon.png, edited from C:/Users/pc/Desktop/logo/SV Browser Neon Icon-4.png.
- Built-in imagegen edit with transparent_background=true. Only the outside black background was requested for removal; the dark teal interior is retained.
- Prompt: Edit this exact SV Browser logo for a desktop app icon. Remove ONLY the solid black background outside the rounded teal square, making that outer area fully transparent alpha, with clean antialiased edges. Preserve the complete rounded square, teal luminous border, all dark teal interior shading, the exact white browser outline, exact SV letterforms and the word Browser, all original colors and composition. Do not redraw, redesign, add padding, or remove the dark interior of the icon. Output a square transparent PNG.
- scripts/generate-branding.cjs converts PNG to ICO (16–256px) and ICNS (16–1024px), preserving alpha. It also syncs the ICO embedded in packaged EXE launchers.
- App logo: public/icon.*, public/runtime_icon.*, src/assets/logo.png, src/assets/runtime_logo.png.
- Document logo: public/svblaunch.* — lightning bolt. Keep this separate from application branding.
- Both .svblaunch and legacy .gpmlaunch file associations use the lightning document icon. Install the new Editor installer to refresh the Windows association. Existing EXEs require rebuilding to change their embedded icon. Do not rewrite historical release assets.
