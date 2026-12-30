# Assignment 10 · Publish the Express and MongoDB project

[GitHub repository](https://github.com/harshitmlzs15-code/FSD_CSE21) · [Student API](../ASSIGNMENT-09/) · [Ignore rules](../.gitignore)

The submitted project uses [index.js](../ASSIGNMENT-09/index.js) for startup, [app.js](../ASSIGNMENT-09/app.js) for routing and [database.js](../lib/database.js) for connecting to studentDB. Keep the Assignment folder together when copying it.

## Reproduce the submission

With Node.js 20+ and MongoDB running locally, use a fresh checkout.

```sh
git clone https://github.com/harshitmlzs15-code/FSD_CSE21.git
cd FSD_CSE21/Assignment
npm ci
node ASSIGNMENT-07
npm start
```

This practice API listens on 127.0.0.1 without login. Use a second terminal for the requests.

```sh
url=http://127.0.0.1:3009/students
curl -i -H 'Content-Type: application/json' -d '{"name":"Asha","age":20}' "$url"
curl -i "$url"
```

Replace the placeholder below with the _id returned by POST. Only use the record you just created.

```sh
id=PASTE_THE_RETURNED_ID
curl -i -X PUT -H 'Content-Type: application/json' -d '{"name":"Asha","age":21}' "$url/$id"
curl -i "$url/$id"
curl -i -X DELETE "$url/$id"
```

Expect 201 for creation, 200 for reads and updates, and 204 for deletion. Invalid IDs return 400 and missing records return 404.

## Publishing updates

From the repository root, review the files before pushing. Keep credentials, dependencies and logs out of Git.

```sh
git status --short
git add Assignment
git diff --cached --stat
git commit -m "Update student API and workshop documentation"
git push origin main
```
