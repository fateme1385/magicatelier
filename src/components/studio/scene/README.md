# 3D assets

The dress form and dress are **parametric meshes** generated in
`src/lib/atelier/geometry.ts` (measured torso profile with bust/seat/shoulder-blade
shaping, wooden neck cap, brass pole and tripod). No licensed scanned dress-form
GLB was bundled, so this is an authored stand-in, not a photogrammetry scan.

## Replacing with a professional GLB

1. Get a CC0 / licensed dress-form GLB, optimize it (`npx gltf-transform optimize in.glb out.glb`).
2. Upload with `lovable-assets create --file out.glb > src/assets/dressform.glb.asset.json`.
3. In `DressForm.tsx`, replace the torso mesh with
   `const { scene } = useGLTF(asset.url)` and render `<primitive object={scene} />`,
   scaled so the waist sits at y = 0.27 and the neck top at y = 0.8 (local units, metres).
4. Garments are generated against `torsoPoint()`. If the scanned body differs,
   adjust the `KEYS` profile so garments still sit just outside the surface.
