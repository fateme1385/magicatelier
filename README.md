# Magicatelier

MAGIC ATELIER — PREMIUM 3D FASHION DESIGN STUDIO

You are a world-class creative director, senior UI/UX designer, 3D web experience developer, and expert React/Three.js engineer.

Build a visually exceptional, fully interactive, frontend-only web application called Magic Atelier.

This project is a creative digital fashion atelier where beginners and fashion enthusiasts can design clothing on a realistic tailor's dress form.

I want an actual working application, not a static mockup or conceptual explanation.

THE MOST IMPORTANT DESIGN DIRECTIVE

The previous prototype failed visually because the mannequin, garments, and entrance animation looked like crude combinations of primitive shapes.

DO NOT repeat this mistake.

I want an elegant, high-quality 3D experience with realistic proportions, convincing fabric materials, refined lighting, and professional visual composition.

Think of a modern boutique fashion studio combined with an award-winning interactive editorial website.

The result should feel creative, colorful, premium, welcoming, and memorable.

Avoid generic SaaS dashboards, childish graphics, excessive purple gradients, and basic geometric mannequins.

PART 1 — CINEMATIC LANDING EXPERIENCE

The First Impression

The website must open with a beautiful cinematic fabric animation.

The animation concept:

The user opens the website.

A large piece of luxurious, colorful fabric drops naturally from above.

The fabric unfolds, drapes, and settles gracefully.

It becomes the central visual surface of the introduction.

The main introductory content fades and slides elegantly into view, visually positioned on or integrated with the fabric.

The user sees one clear primary action: Get Started.

Clicking Get Started transitions smoothly into the 3D design studio.

This animation should feel like real textile movement, with convincing folds, shadows, and lighting.

Do not implement it as a flat rectangle sliding down the screen.

Preferred methods:

React Three Fiber

Three.js

GSAP

A high-quality animated GLB/GLTF fabric asset

A performant custom cloth mesh with a believable draping animation, if feasible

Prefer a carefully authored, visually convincing animation over unstable real-time cloth simulation.

If high-quality cloth simulation is not feasible, use a pre-authored animated 3D fabric asset or a polished alternative with convincing fabric movement.

Do not use crude procedural geometry as a substitute for realistic fabric.

Landing Page Content

The landing page must focus ONLY on introducing the fashion design studio.

Do not display:

Login or signup buttons

Marketplace features

Social network sections

Multiple start modes

Pricing tables

Unrelated navigation menus

Create an editorial-style introduction.

Suggested content:

Brand: MAGIC ATELIER

Headline:
"Your Imagination, Tailored."

Description:
"Discover a playful new way to design fashion. Explore fabrics, experiment with silhouettes, and bring your ideas to life in an interactive 3D atelier."

Primary button:
"Get Started"

Optional small supporting text:
"No design experience needed."

The text should appear after the fabric animation settles.

The layout should be visually sophisticated, spacious, and easy to understand.

Include a Skip Intro option and respect reduced-motion preferences.

The landing page should look beautiful even if WebGL is unavailable.

Transition Into the Studio

Clicking Get Started should trigger a refined transition.

For example:

The fabric moves aside or folds away.

The camera or viewport transitions toward the studio.

The editor interface fades in.

Keep the animation short, smooth, and professional.

Avoid excessive loading screens.

PART 2 — VISUAL IDENTITY

Create a colorful, fresh, modern fashion atelier identity.

Use:

Warm off-white and cream as primary backgrounds

Coral or peach as a main accent

Soft butter yellow

Mint green

Sky blue

Selective lavender accents

Dark charcoal for readable text

Use vivid colors thoughtfully.

The interface should be joyful without becoming visually chaotic.

Use clean typography, elegant rounded components, subtle shadows, and tasteful micro-interactions.

The interface should work for users of different ages and genders.

The visual style should feel like a premium creative application, not a children's game.

Use high-quality illustrations or fabric textures only where they genuinely improve the design.

Create an original visual identity rather than copying a specific website.

PART 3 — THE 3D TAILOR'S MANNEQUIN

This is the most important technical and visual feature.

Realistic Dress Form

The central 3D object must resemble a real professional tailor's dress form.

It should have:

A realistic torso silhouette

Fabric-covered body

Natural proportions

Subtle textile surface texture

A wooden or metallic neck cap

A realistic stand

Professional studio lighting

Soft contact shadows

No human head, face, arms, or legs.

Avoid cylinders, cones, spheres, or other obvious primitive shapes that make the mannequin look artificial.

3D Assets

Use a suitable, legally reusable, high-quality GLB/GLTF dress-form model.

Use real 3D geometry and materials.

If no suitable asset is available:

Create a clean asset-loading architecture.

Include an attractive fallback.

Clearly document how to replace the fallback with a professional model.

Do not claim that a primitive placeholder is a finished realistic mannequin.

The model should be centered and large enough to inspect.

3D Controls

Implement:

Orbit rotation

Smooth zoom

Camera reset

Front view

Back view

Left and right views

Optional turntable mode

Garment-part selection

Selection highlighting

Adjustable background

Optional grid

Use appropriate camera limits and lighting.

The 3D workspace should remain the visual centerpiece.

PART 4 — REALISTIC GARMENT PRESENTATION

Display a garment fitted to the tailor's mannequin.

Start with a dress as the primary functional garment.

The dress should look like clothing, not geometric blocks.

Use a modular garment structure where possible:

Bodice

Neckline

Sleeves

Skirt

Waistline

Use high-quality compatible garment assets or carefully authored garment meshes.

Prioritize beautiful visual quality and working interactions.

Support:

Change sleeve style

Change sleeve length

Change neckline

Change skirt length

Change silhouette

Apply different materials to garment parts

Select garment components directly in the 3D scene

If an advanced shape change requires additional 3D assets, implement it as an asset-based preset swap.

Do not fake complex geometry transformations with unrealistic scaling.

Additional garment categories may appear as clearly labeled future options, but do not pretend they are functional.

PART 5 — THE STUDIO INTERFACE

Create a sophisticated, intuitive, desktop-first editor.

Top Toolbar

The top toolbar must contain clearly visible:

Magic Atelier logo

Editable project name

Undo button with left-curving arrow icon

Redo button with right-curving arrow icon

Save button with disk icon and the text "Save"

Project saved/unsaved status

Preview mode

Focus mode

Export button with a clear label

The Undo, Redo, Save, and Export buttons must be immediately discoverable.

Do not hide essential controls in obscure menus.

Use appropriate keyboard shortcuts:

Ctrl/Cmd + Z: Undo

Ctrl/Cmd + Shift + Z: Redo

Ctrl/Cmd + S: Save

Disable Undo and Redo buttons appropriately when no history exists.

Show feedback when saving.

Left Toolbar

Organize tools into beginner-friendly groups:

Mannequin

Garments

Shape & Cut

Fabrics

Colors & Patterns

Details

Creative Tools

Layers & History

Use attractive icons and readable tooltips.

Clicking a tool opens a contextual panel.

Central Workspace

Show the 3D mannequin and garment prominently.

The canvas must occupy most of the screen.

Right Properties Panel

Display contextual controls based on the selected garment part.

Use:

Sliders

Color pickers

Fabric swatches

Visual style thumbnails

Toggles

Reset buttons

Avoid overwhelming users with advanced settings.

PART 6 — COLOR AND PATTERN DESIGN

This section must be particularly beautiful and visual.

Create an interactive swatch library with thumbnail previews.

Colors

Include:

Solid colors

Curated fashion color palettes

Custom color picker

Recent colors

Apply to selected garment part

Fabric Patterns

Include:

Solid

Polka dots

Stripes

Gingham checks

Plaid

Small floral prints

Larger floral prints

Geometric patterns

Minimal abstract prints

Each pattern must have a visual thumbnail.

The user must be able to preview the pattern before applying it.

Support:

Pattern color

Background color

Pattern scale

Pattern rotation when technically supported

Apply to selected garment part

Generate seamless patterns using Canvas or SVG textures where practical.

Patterns must visibly update the actual 3D garment.

Do not implement patterns as decorative UI-only previews.

PART 7 — FABRIC LIBRARY

Create an elegant digital fabric collection.

Include:

Fabric cards

Search

Filters

Preset materials

Fabric image upload

Preview uploaded texture

Apply texture to selected garment part

Supported material settings:

Color

Roughness

Shininess

Opacity

Texture scale

Use physically based rendering materials where appropriate.

Do not claim that an uploaded fabric photo provides accurate physical drape or real textile properties.

PART 8 — GARMENT DETAILS

Create a small interactive collection of garment decorations.

Examples:

Bows

Buttons

Belts

Pockets

Decorative trims

Allow users to add, select, customize, and remove supported details.

Use attractive 3D or 2D representations.

Do not present decorative tools as functional unless they actually change the garment.

PART 9 — AI DESIGN COMPANION

Create a beautiful, always-accessible AI companion interface.

It should include:

Compact quick prompt

Expandable chat panel

Suggested design commands

Contextual sparkle button near selected parts

Proposed edit preview

Apply and Cancel actions

The AI should understand the current editor state through a structured command interface.

Example:

User:
"Make the skirt coral."

Assistant:
"I can apply coral to the skirt."

Show the proposed change.

After confirmation, update the actual garment.

For this frontend-only version, implement a clearly labeled local demo command interpreter.

Do not pretend that it is a fully connected AI model.

Use whitelisted editor actions and validated parameters.

Prepare the architecture for future integration with a real AI backend.

PART 10 — EXPORT AND SAVE

This section is essential.

The user must be able to save a design and export it in different ways.

Save

Implement:

Save project locally

Restore saved project

Clear saved project

Save feedback

Project name

Undo and Redo

Use localStorage or another appropriate browser-local solution.

Export Menu

The Export button must open a clearly designed menu with separate options:

1. Export 3D Preview

Export a PNG image of the current 3D design.

2. Export 3D Model

Export the supported garment/mannequin scene as GLB or GLTF.

Preserve geometry and compatible materials where possible.

Clearly distinguish exporting the scene from exporting only the garment.

3. Export Simple Sewing Pattern

Generate a simple printable 2D pattern layout for the supported garment design.

This should be a real vector or printable output, not a screenshot of the 3D model.

Support:

SVG export

Printable PDF if feasible

Labeled pattern pieces

Scale information

Basic reference measurements

Page size or printing instructions

IMPORTANT:

A true production-ready sewing pattern requires accurate body measurements, pattern drafting rules, seam allowances, garment construction logic, and grading.

Do not falsely claim that a simplified pattern generated from a 3D garment is professionally accurate.

For the MVP, implement a clearly labeled Illustrative Pattern Draft for one supported garment style, with deterministic 2D geometry and explicit measurements or scale assumptions.

If the current 3D model cannot be converted into a valid sewing pattern, do not fake a 3D-to-2D conversion.

Instead, implement a separate simplified parametric pattern generator for the supported garment.

Make the limitations clear in the UI.

4. Export Project

Download the editable project state as JSON.

5. Import Project

Allow the user to reopen a compatible JSON project.

Validate imported data.

All available export buttons must work.

Disable unsupported export formats and explain why they are unavailable.

PART 11 — ACCESSIBILITY AND RESPONSIVENESS

The application should be easy to use even for people with no design experience.

Requirements:

Readable labels

Clear icons

Large click targets

Contextual tooltips

Keyboard shortcuts

Accessible focus indicators

Reduced-motion support

Clear error states

Smooth transitions

Helpful empty states

Desktop is the primary platform.

Tablet should have a simplified layout.

Mobile may offer a limited preview experience if the full editor cannot fit comfortably.

Prepare the structure for future localization and RTL support.

PART 12 — TECHNOLOGY STACK

Use:

React

TypeScript

Next.js or Vite

Tailwind CSS

Three.js

React Three Fiber

Drei

GSAP for cinematic transitions

Zustand or equivalent for editor state

Lucide React

GLTFExporter for 3D export where applicable

Use free and open-source dependencies.

Do not use paid APIs.

Do not use a single-file vanilla JavaScript implementation.

Use reusable components and a clear multi-file architecture.

Separate:

Landing page

Animation

3D scene

Garment models

Editor tools

Fabric library

AI companion

Project state

Export logic

PART 13 — IMPLEMENTATION PRIORITIES

Work in this order:

Establish the design system.

Build the cinematic fabric landing page.

Build the beautiful studio shell.

Implement the realistic 3D dress-form viewer.

Implement garment and fabric editing.

Implement colors and seamless patterns.

Implement save, undo, redo, and export.

Implement the contextual AI demo assistant.

Add polished transitions and accessibility.

Test the complete user journey.

If a realistic mannequin or garment asset is unavailable, identify this as an explicit dependency rather than hiding it behind poor placeholder geometry.

Do not sacrifice the quality of the landing page and mannequin merely to implement more features.

PART 14 — ACCEPTANCE TEST

The completed MVP must allow the following flow:

Open the website.

Watch or skip the fabric entrance animation.

Read the introduction on the fabric-inspired landing screen.

Click Get Started.

Enter the fashion studio.

See a convincing tailor's dress form and garment.

Rotate and zoom the 3D scene.

Select a garment component.

Change its color.

Apply a polka-dot or floral pattern.

Change a supported garment property.

Undo and redo an edit.

Save the project.

Reload and restore the project.

Export a PNG preview.

Export supported 3D geometry.

Export a clearly labeled simple illustrative 2D pattern.

Open the AI assistant and apply a supported command.

Test the app in the browser.

Fix runtime errors, broken buttons, missing imports, and rendering issues.

Do not claim a feature works unless it is implemented and verified.

FINAL INSTRUCTION

Build the actual application with production-quality visual design.

Prioritize:

Visual excellence.

Realistic 3D assets.

Beautiful cinematic fabric animation.

Beginner-friendly user experience.

Working interactive tools.

Honest, functional export options.

I want this to feel like a memorable digital fashion atelier, not a basic student project.

Start building now.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/896a5cb6-6a45-59f8-990f-03d0c8f0b6d5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
