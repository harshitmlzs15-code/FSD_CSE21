# FSD Workshop I · 25VA351

Harshit Yadav · CSE 21

Use Node.js 20 or later. Run `npm ci` once inside this directory. The exercises share one package.json and lockfile. Start each exercise here. Stop servers with Ctrl+C.

| Folder | Command | Expected result |
|---|---|---|
| [ASSIGNMENT-01](ASSIGNMENT-01/) | `node ASSIGNMENT-01` | A simulated click triggers greet, then exit runs. Compare nextTick, the timer and setImmediate. |
| [ASSIGNMENT-02](ASSIGNMENT-02/) | `node ASSIGNMENT-02` | Create, read, update and delete a temporary file with fs. |
| [ASSIGNMENT-03](ASSIGNMENT-03/) | `node ASSIGNMENT-03` | GET http://127.0.0.1:3003/ returns Hello World with status 200 and a text header. |
| [ASSIGNMENT-04](ASSIGNMENT-04/) | `node ASSIGNMENT-04` | Query the GraphQL student schema on port 3004. |
| [ASSIGNMENT-05](ASSIGNMENT-05/) | `node ASSIGNMENT-05` | Manage books with GET, POST, PUT and DELETE on port 3005. |
| [ASSIGNMENT-06](ASSIGNMENT-06/) | `node ASSIGNMENT-06` | Visit http://127.0.0.1:3006/ and follow About and Contact. Express reads three HTML files with fs. |
| [ASSIGNMENT-07](ASSIGNMENT-07/) | `node ASSIGNMENT-07` | Create studentDB.students if missing. |
| [ASSIGNMENT-08](ASSIGNMENT-08/) | `node ASSIGNMENT-08` | Add five examples, find ages over 20, update one age with $set and delete one example. |
| [ASSIGNMENT-09](ASSIGNMENT-09/) | `npm start` | Run the MongoDB student REST API at http://127.0.0.1:3009/students. |
| [ASSIGNMENT-10](ASSIGNMENT-10/README.md) | [GitHub submission](https://github.com/harshitmlzs15-code/FSD_CSE21) | Reproduce the Express project and verify its endpoints. |

## Examples

Use a second terminal while the corresponding server is running.

```sh
curl -i http://127.0.0.1:3003/
curl -H 'Content-Type: application/json' -d '{"query":"{ hello students { id name } getStudent(id: 2) { age } }"}' http://127.0.0.1:3004/graphql
```

With a fresh books server, the first ID is 1. Restarting clears this in-memory list.

```sh
curl -H 'Content-Type: application/json' -d '{"title":"Node Basics"}' http://127.0.0.1:3005/books
curl http://127.0.0.1:3005/books
curl -X PUT -H 'Content-Type: application/json' -d '{"title":"Express Basics"}' http://127.0.0.1:3005/books/1
curl -i -X DELETE http://127.0.0.1:3005/books/1
```

## MongoDB and tests

Use a practice MongoDB server for 07–09. The default is mongodb://127.0.0.1:27017. Set FSD_MONGODB_URI to select another development server. The database is studentDB. Exercise 08 resets only the samples tagged cse21-lab08 with roll numbers 301–305 and leaves four after deletion.

Run `npm test` for the first six labs. The following command also tests 07–09 using a new temporary database that is removed afterward.

```sh
FSD_TEST_URI=mongodb://127.0.0.1:27017 npm test
```
