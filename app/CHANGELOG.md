# Øb_xesión v5 Reboot

## Stability and presentation repair
- Corrected the post-intro page flow: the hero is now a compact sticky visual stage rather than a full-screen section that makes scrolling feel excessive.
- The content layer now slides over the hero naturally while the hero animation remains intact.
- Repaired responsive project and demo grids so project titles, categories, and featured labels wrap predictably.
- Added polished visual fallbacks for projects and demos without images, so placeholder entries remain visible instead of appearing blank.
- Added mobile-specific sizing and reduced-motion handling.
- Kept the existing HTML/CSS/JavaScript architecture and all existing source modules.


## UI and motion refinement
- Removed the floating Knull quick button and toast/prompt injection; Knull remains accessible through the AI hub.
- Replaced oversized social orb footer links with a compact Terms / Privacy footer.
- Intro now automatically arms the site after its first complete loop; the Enter glass button is removed.
- Added a responsive mobile hero height and animated headline reveal.
- Added scroll-driven Services card scaling with IntersectionObserver and scroll-event fallbacks.
- Added animated atmospheric placeholders to Project cards where no project image is supplied.
- Added vertical-only press-and-hold dragging on the Settings dock button and anchored settings panel.
- Improved dock, labels, buttons and panel contrast in inverted theme.
