# www.janvi.com — Local Love Website for Janvi

A playful, interactive love & crush website built with pure HTML, CSS, and vanilla JavaScript, hosted locally via Python's built-in HTTP server.

## Features
- **Custom `www.janvi.com` browser-bar styling** right inside the page header.
- **Playful Confession Arena** with a runaway **"No"** button (mouse + touch friendly) and an official **VIP Date Pass** reveal when she clicks **Yes**.
- **Secret Wax-Sealed Love Letter** that smoothly opens on tap.
- **6 Interactive 3D Flip-Cards** highlighting reasons Janvi is special.
- **Vibe Quiz & Love-O-Meter Scanner** that playfully calculates compatibility.
- **In-Page Customizer (`Customize ✏️`)** to edit names, confession question, and letter text (saved in `localStorage` and shareable via URL parameters).

## Run Locally
```bash
python3 server.py --port 8080
```
Then open:
- `http://localhost:8080`
- or `http://127.0.0.1:8080`

> Note: A local server on Android/Termux cannot bind the public `.com` domain `www.janvi.com` globally without buying the domain and hosting it publicly (or modifying system-wide DNS/hosts with root access). So `http://localhost:8080` is used for local hosting, with `www.janvi.com` featured as the site's custom branding.
