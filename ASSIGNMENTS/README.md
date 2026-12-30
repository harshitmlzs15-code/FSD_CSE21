# FSD Workshop I · CSE 21

Harshit Yadav · ABES Engineering College

Run the numbered labs from the ASSIGNMENTS directory. Use Node 20 or newer.
One install covers all the numbered scripts. Older submissions remain in their own directories.

```sh
cd ASSIGNMENTS
npm ci
npm test
```

| Lab | Run | What to check |
|---|---|---|
| 01 | node 01-events.js | A simulated click emits a registration event before the next tick. |
| 02 | node 02-files.js | Create, read, append and remove a temporary notes file. |
| 03 | node 03-http.js | Visit http://127.0.0.1:3003/ for Hello World. Compare the status with /missing. |
| 04 | node 04-graphql.js | Send a query to /graphql on port 3004. The original student queries are supported. |
| 05 | node 05-books.js | Use GET, POST, PUT and DELETE on the books API on port 3005. Restarting clears the books. |
| 06 | node 06-pages.js | Open http://127.0.0.1:3006/ and visit About and Contact. |
| 07 | node 07-setup.js | Create studentDB.students if missing. |
| 08 | node 08-crud.js | Insert five samples, list ages over 20, change one age and delete one sample. |
| 09 | npm start | Start the Express student API at http://127.0.0.1:3009/students. |
| 10 | [GitHub submission](https://github.com/harshitmlzs15-code/FSD_CSE21/tree/main/ASSIGNMENTS) | Clone the project, install and run the API with the instructions below. |

Stop each server with Ctrl+C. Run these examples in a second terminal while the matching server runs.

```sh
curl -H 'Content-Type: application/json' -d '{"query":"{ hello students { id name } getStudent(id: 2) { age } }"}' http://127.0.0.1:3004/graphql
curl -H 'Content-Type: application/json' -d '{"title":"Node Basics"}' http://127.0.0.1:3005/books
curl http://127.0.0.1:3005/books
curl -X PUT -H 'Content-Type: application/json' -d '{"title":"Express Basics"}' http://127.0.0.1:3005/books/1
curl -X DELETE http://127.0.0.1:3005/books/1
```

## Assignment 06 · Login and upload

The implementation of the file-upload exercise described in ASSIGNMENT-06/setup.txt is [06-upload.js](06-upload.js) with [upload.html](upload.html). On macOS with zsh, enter a temporary lab password at the hidden prompt.

```sh
read -rs "labpass?Lab password: "
UPLOAD_PASSWORD="$labpass" npm run upload
unset labpass
```

Open http://127.0.0.1:3010/ in a private window. Sign in as **student** with that password.
Choose one file up to 5 MiB. Multer saves it under a generated name in ~/fsd-uploads outside the project. Close the private window to clear browser login. Keep this HTTP exercise on localhost.

## Exercises 07–10 · Student API

For a fresh checkout with MongoDB running locally on port 27017, run

```sh
git clone https://github.com/harshitmlzs15-code/FSD_CSE21.git
cd FSD_CSE21/ASSIGNMENTS
npm ci
node 07-setup.js
node 08-crud.js
npm start
```

Use a practice database. FSD_MONGODB_URI optionally selects another server. Exercise 08 reserves records tagged cse21-lab08 with roll numbers 301–305. Running it again resets those samples and leaves four. The API has no login and listens on loopback only.

| Method | URL path | JSON body | Success |
|---|---|---|---|
| GET | /students | — | 200 with the list |
| POST | /students | {"name":"Asha","age":20} | 201 with an _id |
| GET | /students/:id | — | 200 with one record |
| PUT | /students/:id | {"name":"Asha","age":21} | 200 with the update |
| DELETE | /students/:id | — | 204 with no body |

Replace :id with the returned _id. Use application/json for POST and PUT.
Invalid IDs or fields return 400. A missing record returns 404.

For the full test suite, use a disposable local MongoDB server. The integration test creates and drops a unique fsd_test_ database. Without FSD_TEST_URI only this test is skipped.

```sh
FSD_TEST_URI=mongodb://127.0.0.1:27017 npm test
```
