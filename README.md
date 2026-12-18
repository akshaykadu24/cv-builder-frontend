# CV Builder

Make a resume online: sign up, fill in a form, pick one of 9 designs, see a live preview, and download it as a PDF.

This repo is the **frontend** (Next.js + MUI). It needs the [backend API](https://github.com/akshaykadu24/cv-builder-backend) (Node + Express + MongoDB).

**Choose your path:**

- **A. [Clone and run it](#a-clone-and-run)**: for developers
- **B. [See how it works](#b-how-it-works)**: for users, or a quick overview

---

## A. Clone and run

You need **Node.js 18.18+** and **npm**.

**1. Backend** (runs on `http://localhost:8080`)

```bash
git clone https://github.com/akshaykadu24/cv-builder-backend.git
cd cv-builder-backend
npm install
cp .env.example .env    # then fill in the values (ask the project owner)
npm start
```

Every key in `.env.example` has a comment: what it is, where it's used, and its local and deployed value.

**2. Frontend** (runs on `http://localhost:3000`)

```bash
git clone https://github.com/akshaykadu24/cv-builder-frontend.git
cd cv-builder-frontend
npm install
```

Copy the example settings, then fill in the Razorpay test key:

```bash
cp .env.example .env.local
```

| Key | Local | Deployed (Vercel) |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` (must end with `/`) | `http://localhost:8080/` | `https://cv-builder-backend-1syk.onrender.com/` |
| `NEXT_PUBLIC_RAZORPAY_KEY` | Razorpay test key (`rzp_test_…`) | same as backend `RAZORPAY_KEY_ID` |

Then start it:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build, run `npm run build` and then `npm start`.

**Live site:** [cv-builder-frontend-seven.vercel.app](https://cv-builder-frontend-seven.vercel.app) (frontend on Vercel, API on Render)

> **Forgot-password emails:** add `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` and `EMAILJS_PRIVATE_KEY` to the backend `.env`. The EmailJS template must send to `{{to_email}}` and include `{{reset_link}}`. Without them, the reset link is printed in the backend terminal, which is enough for local testing.

---

## B. How it works

| 1. Create an account | 2. Log in |
| :---: | :---: |
| ![Register](docs/screenshots/01-register.png) | ![Login](docs/screenshots/02-login.png) |
| Name, email and a password of at least 6 characters. | You stay logged in for 1 day. Use **Forgot password?** if needed. |

| 3. Forgot password | 4. Check your email | 5. Set a new password |
| :---: | :---: | :---: |
| ![Forgot password](docs/screenshots/03-forgot-password.png) | ![Link sent](docs/screenshots/04-forgot-password-sent.png) | ![Reset password](docs/screenshots/05-reset-password.png) |
| Enter your email. | Open the link. It works for 15 minutes and only once. | Type the new password twice, then log in with it. |

| 6. Pick a template | 7. Fill in the editor |
| :---: | :---: |
| ![Template gallery](docs/screenshots/08-template-gallery.png) | ![Editor](docs/screenshots/09-editor.png) |
| 9 designs: Classic, Modern, Simple Modern, Sidebar, Minimal, Timeline, Compact, Color Pop and Elegant. | Form on the left, live preview on the right. |

**In the editor you can edit:** basic details and a photo, education, experience, projects, skills (with a level in %), social profiles, and font settings. Use **Add …** to add more entries. Fields marked \* are required.

| 8. Switch design any time | 9. Save and manage | 10. Download as PDF |
| :---: | :---: | :---: |
| ![Change template](docs/screenshots/11-editor-change-template.png) | ![Dashboard](docs/screenshots/12-dashboard.png) | ![Payment](docs/screenshots/13-download-payment.png) |
| Your content stays the same. | Click **Submit Resume**. Each card has **Edit**, **Download** and **Delete**. | Pay through Razorpay, and the A4 PDF downloads. |

---

<details>
<summary><b>Developer reference</b> (pages, API, folders)</summary>

**Pages:** `/register`, `/login`, `/forgot-password`, `/reset-password?token=…`, `/` (dashboard), `/layout` (templates), `/editor?template=…&rid=…`

**API** (all under `NEXT_PUBLIC_API_URL`): `register`, `login`, `forgotPassword`, `resetPassword`, `verifyToken`, `fetchUserResume`, `fetchSingleResume`, `createResume`, `updateResume/:id`, `deleteResume/:id`, `razerPayment`

**Folders:**

```
pages/        login, register, forgot-password, reset-password, layout, editor, index (dashboard)
components/   ResumeForm (editor form), DownloadPDF (Razorpay + PDF), Navbar, AuthShell
components/templates/   9 designs + registry.js (add a new template here)
docs/screenshots/       images used in this README
```

**Deploy:** push to Vercel and set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_RAZORPAY_KEY` there.

**Common problems:**
- **You keep getting sent back to `/login`.** The backend isn't running, or `NEXT_PUBLIC_API_URL` is wrong.
- **API calls fail.** Check that `NEXT_PUBLIC_API_URL` ends with `/`.
- **You changed `.env.local` and nothing happened.** Restart `npm run dev`.

</details>
