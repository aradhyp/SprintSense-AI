# SprintSense AI — Agile Estimation & Prioritization Agent

SprintSense AI is a GitHub Pages-ready static web app that helps Agile teams create a baseline for backlog refinement and sprint planning.

It supports:

- Story-point baselining using weighted effort, complexity, risk, unknowns and dependencies
- Fibonacci story-point mapping
- RICE prioritization
- WSJF prioritization
- ICE scoring
- MoSCoW classification
- Sprint readiness scoring
- Planning Poker facilitation script
- Backlog save using browser localStorage
- CSV and JSON export

> Important: The tool creates a baseline recommendation. Final story points should still be discussed and owned by the development team.

---

## Demo Use Case

Use this in interviews to demonstrate:

- Agile estimation maturity
- Product prioritization thinking
- Sprint backlog planning discipline
- SAFe-style WSJF sequencing
- Data-driven Scrum Master / Agile Coach facilitation
- Product Owner and engineering collaboration

---

## Files

```text
sprintsense-ai-agent/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── LICENSE
```

---

## How to Run Locally

Open `index.html` directly in your browser.

No installation, backend, database, npm or build step required.

---

## How to Upload to GitHub

### Option 1: Upload through GitHub UI

1. Create a new GitHub repository named `sprintsense-ai-agent`.
2. Keep it **Public** if you want to share it with interviewers.
3. Click **Add file → Upload files**.
4. Upload all files from this folder.
5. Commit the changes.

### Option 2: Upload using Git

```bash
git init
git add .
git commit -m "Initial commit: SprintSense AI agile estimation agent"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sprintsense-ai-agent.git
git push -u origin main
```

---

## Enable GitHub Pages

1. Go to your repository on GitHub.
2. Open **Settings**.
3. Click **Pages**.
4. Under **Build and deployment**, choose:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Click **Save**.
6. Your public link will look like:

```text
https://YOUR_USERNAME.github.io/sprintsense-ai-agent/
```

---

## Interview Pitch

You can explain the tool like this:

> I built SprintSense AI as a lightweight Agile estimation and prioritization agent. It does not replace team estimation; it creates a structured baseline using story-point factors, RICE, WSJF, ICE, MoSCoW and sprint readiness. This helps a Product Owner, Scrum Master and engineering team enter sprint planning with better clarity, better sequencing and fewer ambiguous backlog items.

---

## Suggested Enhancements

- Add Jira API integration
- Add login and shared team backlog
- Add historical velocity calibration
- Add Monte Carlo forecast
- Add OpenAI API-based backlog refinement assistant
- Add role-based views for Product Owner, Scrum Master and Engineering Manager

---

## License

MIT License
