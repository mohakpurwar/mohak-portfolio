# 🚀 Mohak's Professional Portfolio

## Overview

This repository holds the source code for my personal portfolio website, designed to showcase my technical skills, projects, and professional journey as a **Software Engineer** and **Web Developer**.

My work is guided by a commitment to **simple content structure, clean design patterns, and thoughtful interactions**. I believe in delivering high-quality, impactful products through **team collaboration** and a sharp **attention to detail**.

## 🌟 Professional Experience & Focus

I'm an **SDE at Bank of America**, working on **DevOps and cloud**. Before that I was an **SDE intern at UIDAI (Aadhaar)**, doing full-stack development in Python across the backend and databases.

My focus is backend services and the infrastructure that runs them: Docker, Kubernetes, AWS, CI/CD pipelines and Linux, with Java, Python and Node.js on PostgreSQL, MongoDB and Redis.

Related repos: [DevOps-Project](https://github.com/mohakpurwar/DevOps-Project) (URL shortener on Kubernetes and Amazon EKS with a full CI/CD pipeline) and [web-server-using-docker](https://github.com/mohakpurwar/web-server-using-docker) (hardened nginx image that serves this site).

## 🛠️ Tech Stack

This project is built using the following technologies:

| Category | Technologies Used |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, vanilla JavaScript |
| **Styling** | Plain CSS with custom properties (dark and light mode), AOS scroll animations |
| **Contact form** | [FormSubmit](https://formsubmit.co) AJAX endpoint (no backend, no API key) |
| **Deployment** | Vercel |
| **Other Tools** | Git, Figma |
| **Skill icons** | [Devicon](https://devicon.dev) (MIT) in `src/svg/skills/` |

## 🌐 Live Demo

You can view the live, deployed version of the website here:

**https://mohakpurwar.vercel.app**

## 💻 Running Locally

There is no build step.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/mohakpurwar/mohak-portfolio
    ```
2.  **Navigate to the project directory:**
    ```bash
    cd mohak-portfolio
    ```
3.  **Serve it:** open `index.html` with VS Code Live Server, or run `npx serve .` and open the address it prints.

## ✉️ Contact Form

The `</Contact>` section asks two questions (Recruiter or Stalker? Hire or just connect?) and then an email address. `contact.js` posts the answers to FormSubmit, which emails them to `er.mohakpurwar@gmail.com`.

One-time setup after deploying:

1. Open the live site and send the form once.
2. FormSubmit emails an **Activate Form** link to `er.mohakpurwar@gmail.com`. Click it.
3. Every submission after that arrives as a normal email, and replying goes straight to the visitor.

Optional: the activation email also gives a random string. Put it in place of the address in `CONTACT_ENDPOINT` (top of `contact.js`) to keep the email out of the page source.

If FormSubmit can't be reached, the form shows a pre-filled `mailto:` link so the message still gets through.

## ➕ Adding a Project

- **Featured card:** copy one `project-box-wrapper` block in `index.html` and drop a wide screenshot in `src/webp/`.
- **Smaller card:** copy one `<li>` inside `.more-projects-grid`. Use a 16:9 screenshot, or the terminal-style preview used by the code-only projects.

## ✍️ Connect with Mohak

* **LinkedIn:** https://www.linkedin.com/in/mohakpurwar/
* **GitHub:** https://github.com/mohakpurwar
