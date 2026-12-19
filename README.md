# Steppe League | Variant 17 · Sports League
Damir Seipenov · 251276 · Assignment 2

## Start on Node.js 24
Run `npm ci`, then `npm test` and `npm start`. Visit http://localhost:3000 or set PORT before starting. Use `npm run dev` for watch mode. Tests use an isolated copy of the seed file.

## Pages
|Method|URL|Result|
|---|---|---|
|GET|/|Home|
|GET|/about|Author and variant|
|GET|/teams|Standings and filters, 400 for invalid options|
|GET|/teams/new|Create form|
|POST|/teams|Create, 303 to details|
|GET|/teams/:id|Team details|
|GET|/teams/:id/edit|Edit form|
|POST|/teams/:id|Update, 303 to details|
|POST|/teams/:id/delete|Confirm in browser, 303 to list|
|GET|/calculator|Elo form and results, 400 for invalid inputs|

## Read-only API
|GET|Response|
|---|---|
|/api/teams?q=astana&division=Premier&sort=name&order=asc|Array or 400|
|/api/teams/:id|Object or 404|
|/api/calculate?ratingA=1600&ratingB=1400&result=a&k=32|Expected scores and ratings or 400|

Search covers name, coach, division and city. Division accepts Premier or First. Sort by rating (default), name, city or founded. Order is desc by default or asc. Pages start at 1 with six records by default. Limit accepts 1–100. API returns all matches unless page or limit is supplied. Calculator results accept a, b or draw and K of 16, 24 or 32.

## Architecture and rule
The team model uses name, city, division, rating, founded and coach plus UUID and timestamps. The repository serializes changes to data/teams.json in one server process. The service rejects duplicate trimmed team names ignoring case with Conflict (409). An edit excludes its own UUID. Unknown IDs return 404.

For a validation demo, enter two spaces for city and complete all other fields. The URL-encoded parser fills req.body. Static middleware passes POST through. The logger registers a finish listener. The teams router selects POST / and the form middleware sets the template. validate(schema) trims the city and calls next(err) with all errors. Express skips save and the regular 404 middleware. The four-argument error handler renders the form with submitted values and status 400. The logger records completion. A successful POST uses 303 so refresh repeats only the GET.

## Browser checks
![Filtered standings](screenshots/list.png)
![Server validation with native checks bypassed for demonstration](screenshots/errors.png)
![Team details](screenshots/details.png)
![Missing page](screenshots/404.png)

Create a team named `<script>alert(1)</script>`. EJS escapes the name and the browser shows literal text. The browser check found no script element.
![Escaped team name](screenshots/escaped.png)
