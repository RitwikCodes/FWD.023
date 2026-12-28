# ProfLine

ProfLine helps students find faculty, check office hours, send doubts, and follow responses. It was built at South Asian University to make it easier to find a professor before walking across campus.

## Open the project

Unzip the project and open `index.html` in a browser. The site has no build step, dependencies to install, or external asset requests.

To try the student and faculty workflows across tabs, serve this folder from one local address. In a terminal opened in the ProfLine folder, run the following command and open [localhost:8000](http://localhost:8000) in two tabs in the same browser profile.

```sh
python -m http.server 8000
```

## Publish on GitHub Pages

1. Upload the ZIP contents to the root of your repository so `index.html`, `.nojekyll`, `assets/`, and `pages/` sit at the top level.
2. In **Settings → Pages**, select **Deploy from a branch**, then select your publishing branch, usually `main`, and **/ (root)**. Save the settings.
3. Once Pages displays **Visit site**, open that HTTPS URL. Navigation, assets, and legacy entry pages use relative paths, so they work under a project path such as `/FWD.023/`.

Try **Sign up** with a sample student ID, sign out, then sign back in from the same browser. For the faculty flow, open the same published site in a second tab and choose a faculty demo account. Browser-local accounts and requests are specific to the site origin. Data created on localhost will not appear on GitHub Pages.

See [GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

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
- `assets/data.js` holds the faculty roster seed, staff records, and class topics.
- `assets/app.js` handles views, filters, and requests.
- `assets/accounts.js` handles the sign-in and sign-up forms and browser-local profiles.
- `assets/style.css` contains the responsive layout and themes.
- `pages/` keeps the original page URLs usable.
- Inter and DM Mono are bundled with their license files.

## Design references

- [Ritwik’s portfolio](https://ritwikcodes.github.io/portfolio/) for the large type, dotted grid, and small lime accents.
- [Jatin Jangid’s portfolio](https://jackhijack.com/#home) for the fine grid lines and compact status readouts.
- [Original ProfLine](https://ritwikcodes.github.io/FWD.023/) for the horizontal navigation and familiar faculty, topics, and request pages.
