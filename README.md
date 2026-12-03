# Portfolio Website

Welcome to my portfolio website! This project serves as both my **online resume** and in the future **personal blog**, showcasing my professional experience, projects, and thoughts on topics I'm passionate about.

---

## Features

- **Resume**: A detailed overview of my skills, work experience, and education.
- **Projects**: Highlights of key projects I've worked on, with links to repositories and live demos.
- **Responsive Design**: Optimized for all devices, including desktops, tablets, and mobile phones.

---

## Technologies Used

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS (black & green theme, Geist / Geist Mono fonts)
- **3D**: Three.js via React Three Fiber and drei (lazy-loaded procedural scenes: a BBOB-style optimization landscape and the Lorenz attractor)
- **Animation**: Framer Motion (respects `prefers-reduced-motion`)
- **Contact form**: EmailJS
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

---

## Credits

- 3D chess knight and king: extracted from ["A Beautiful Game"](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame)
  (© 2020 ASWF / MaterialX Project, © 2022 Ed Mackey), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  See `public/models/CREDITS.md` for the changes made.

---


## Deployment

This website is hosted at [mzermeno.com](https://mzermeno.com). 

---

## Future Updates

- Add blog and blog features (e.g., comments, search).
- Implement a CMS for easy content management.
- Dockerized for easy portability and hosted on home server.
- Optimize performance for high-traffic scenarios.

---

## Contact

- **Email**: maxzermeno03@gmail.com
- **LinkedIn**: [Max Zermeno](https://www.linkedin.com/in/max-zermeno/)
- **GitHub**: [Mazerman03](https://github.com/mazerman03)

Feel free to connect or reach out for collaborations and opportunities!

