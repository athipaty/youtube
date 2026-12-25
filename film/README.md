# Documentary videos

Explainers with realistic 3D pictures, made outside the app and then added to the video list.

1. `shots.py` and `base.py` build each shot in Blender: `pip install bpy`, then `python shots.py still soup brain` or `python shots.py anim vessel heart`. Subsurface light is kept to still pictures because it makes moving shots about ten times slower.
2. `salt/smooth.sh` fills in frames, so 48 rendered frames become 144.
3. `film.js` draws the shots with labels, numbers and graphs. `when('word')` gives the second at which the narrator says that word.
4. `salt/story.cjs` is the script, `salt/make.cjs` records it through the app and `salt/cover.cjs` makes the covers.
