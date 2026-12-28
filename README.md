# ProfLine

ProfLine helps students find faculty, check office hours, send doubts, and follow responses. It was built at South Asian University to make it easier to find a professor before walking across campus.

## Open the project

Unzip the project and open `index.html` in a browser. The site has no build step, dependencies to install, or external asset requests.

To try the student and faculty workflows across tabs, serve this folder from one local address. In a terminal opened in the ProfLine folder, run the following command and open [localhost:8000](http://localhost:8000) in two tabs in the same browser profile.

```sh
python -m http.server 8000
```

## Publish on GitHub Pages

1. Extract this ZIP and upload the files together to the root of your new branch. In GitHub's file list, `index.html`, `style.css`, `data.js`, `accounts.js`, `app.js`, `campus-hero.webp`, and the font files should all be side by side.
2. In **Settings → Pages → Deploy from a branch**, select your new branch and **/ (root)**, then save.
3. Open **Visit site** when the deployment finishes. The navigation uses hash links, and the legacy HTML entry files redirect to the corresponding views.

This upload uses a single folder level. Keep the filenames as shipped. Use the HTTPS Pages URL to try local student sign-up. Accounts, requests, and preferences still live in the visitor's browser.

## Try a request

1. In the directory, open a faculty member’s hours or choose **Ask a doubt**. Select the **Ritwik** demo profile if prompted, then enter a topic and question.
2. In the second tab, open **Faculty View** and continue as **Dr. Riya Mehta**. Review the submitted request, choose a status, and save a reply.
3. Return to **My Requests** in the first tab. The status and response update through browser storage.
4. In the faculty workspace, change a professor’s availability. The directory and availability board will reflect the update.

You can also sort the directory by wait-list length, save faculty, search teaching and non-teaching contacts, and start a prefilled request from any class topic.

## Demo data

The directory starts with the original 17 faculty records and seeds a roster in localStorage. Active demo requests add to the starting queue counts. The roster, requests, favorites, availability overrides, and the theme are stored per browser origin. The selected demo profile is stored per tab.

The account dialog supports the four original demo profiles and student registration on this browser. Use sample IDs and a test password. Registered accounts store a password verifier in local browser storage. This frontend demo has no server-side authentication, access control, or data sharing across devices.

## Source layout

- `index.html` is the application entry point.
- `data.js` holds the faculty roster seed, staff records, and class topics.
- `app.js` handles views, filters, and requests.
- `accounts.js` handles the sign-in and sign-up forms and browser-local profiles.
- `style.css` contains the responsive layout and themes.
- The top-level contact, class topics, requests, faculty, login, and signup pages redirect into the app.
- Inter and DM Mono are bundled with their license files.

## Design references

- [Ritwik’s portfolio](https://ritwikcodes.github.io/portfolio/) for the large type, dotted grid, and small lime accents.
- [Jatin Jangid’s portfolio](https://jackhijack.com/#home) for the fine grid lines and compact status readouts.
- [Original ProfLine](https://ritwikcodes.github.io/FWD.023/) for the horizontal navigation and familiar faculty, topics, and request pages.
