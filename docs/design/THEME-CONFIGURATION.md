# Theme configuration

The appearance select exposes System, Light and Dark. The next-themes provider resolves the saved preference and applies the root class. System follows the device colour scheme. A browser profile can keep its choice across public and authenticated routes.

Define defaults in :root and dark values in html.dark in design.css. Reference the semantic tokens from component rules. Choose foreground and background together. Keep the logo on its light backing and test native selects, dialogs and feedback states.

Run `node tests/responsive.mjs --quick` with the local production server running. It selects each preference and reloads in both simulated system schemes. To restore automatic switching, select System.
