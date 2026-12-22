# Portfolio Website

Welcome to my portfolio website! This project serves as both my **online resume** and in the future **personal blog**, showcasing my professional experience, projects, and thoughts on topics I'm passionate about.

---

## Features

- **Resume**: A detailed overview of my skills, work experience, and education.
- **Projects**: Highlights of key projects I've worked on, with links to repositories and live demos.
- **Blog** (`/blog`): articles with banner images, YouTube embeds and image galleries, plus search, tag filters and sorting. Posts are written in Ghost at `write.mzermeno.com`.
- **Responsive Design**: Optimized for all devices, including desktops, tablets, and mobile phones.

---

## Technologies Used

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS (black & green theme, Geist / Geist Mono fonts)
- **3D**: Three.js via React Three Fiber and drei (lazy-loaded procedural scenes: a BBOB-style optimization landscape and the Lorenz attractor)
- **Animation**: Framer Motion (respects `prefers-reduced-motion`)
- **Contact form**: EmailJS
- **Blog**: self-hosted [Ghost](https://ghost.org) 6 used as a headless CMS (Docker, published through Cloudflare Tunnel), read through its Content API; article text styled with Tailwind Typography
- **Hosting**: Deployed to Hostinger
- **Version Control**: Git and GitHub for source code management

---

## Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # outputs to dist/
```

Site content (experience, projects, skills) lives in `src/constants/index.js`.

### Blog

Posts come from Ghost, the writing app at `write.mzermeno.com`. To show them, copy `.env.example`
to `.env.local` and fill in `VITE_GHOST_URL` and `VITE_GHOST_CONTENT_API_KEY` (restart `npm run dev`
afterwards). Setting up Ghost on the home server and the Cloudflare subdomain is covered in
[`cms/README.md`](cms/README.md).

- `src/pages/BlogIndex.jsx`: `/blog`, the list with search, tag filters and sorting
- `src/pages/BlogPost.jsx`: `/blog/<slug>`, one article
- `src/blog/`: Ghost Content API client, caching and helpers
- `src/router/`: the small client-side router behind `/`, `/blog` and `/blog/<slug>`

---

## Deployment

This website is hosted at [mzermeno.com](https://mzermeno.com). Upload everything in `dist/`,
including the hidden `.htaccess` file, which lets addresses like `/blog/<slug>` load the app.

---

## Future Updates

- Comments on blog posts.
- Social preview cards (Open Graph) for individual posts.
- Dockerized for easy portability and hosted on home server.
- Optimize performance for high-traffic scenarios.

---

## Contact

- **Email**: maxzermeno03@gmail.com
- **LinkedIn**: [Max Zermeno](https://www.linkedin.com/in/max-zermeno/)
- **GitHub**: [Mazerman03](https://github.com/mazerman03)

Feel free to connect or reach out for collaborations and opportunities!

