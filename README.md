# Variant 17 — Sports League
Assignment 1: Node.js Elo calculator. Author: Damir Seipenov.

## Run
Install Node.js 24 LTS. Run `npm install`, `npm test`, then `npm start`. Open http://localhost:3000. `npm run dev` enables watch mode.

## Environment
`PORT` defaults to 3000. Set it in your shell; `.env.example` documents it.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | / | Form |
| GET | /style.css | Styles |
| POST | /calculate | Form calculation |
| GET | /api/calculate?ratingA=1600&ratingB=1400&result=a&k=32 | JSON calculation |
| GET | /api/history?limit=20 | History |
| DELETE | /api/history | Clear history |
| GET | /history | Last ten results |
| GET | /about | Author |

## Decisions
ES modules keep imports consistent. The calculator is pure and keeps full precision. A promise queue serializes history operations. A route map centralizes method checks. Since the variant does not specify rating limits, inputs are restricted to 0–4000; categories represent match outcomes. Elo expected scores are used as the requested probability estimates (not a separate draw probability).

## Before submission
Replace REPLACE_WITH_ID in server.js, public/index.html and data/history.json. Capture your own screenshots of form, result, 400 page and Postman here. Review and modify the scaffold yourself, update AI_USAGE.md, and make at least six meaningful commits over several days on branch a1. Merge via PR and tag a1-final.

## Screenshots
![alt text](<Снимок экрана 2026-12-14 184516.png>)
![alt text](<Снимок экрана 2026-12-14 183440.png>)
![alt text](<Снимок экрана 2026-12-14 183539.png>)
![alt text](<Снимок экрана 2026-12-14 183628.png>)
![alt text](<Снимок экрана 2026-12-14 183741.png>)
![alt text](<Снимок экрана 2026-12-14 183811.png>)
![alt text](<Снимок экрана 2026-12-14 183845.png>)
![alt text](<Снимок экрана 2026-12-14 183913.png>)
![alt text](<Снимок экрана 2026-12-14 184016.png>)