# FSD Workshop I · CSE 21

Harshit Yadav · ABES Engineering College · 25VA351

[Assignments 01–10](Assignment/README.md) cover Node events, file operations, HTTP, GraphQL, Express and MongoDB. Each numbered folder corresponds to one core syllabus experiment.

- [Assignment](Assignment/) contains the current submissions, shared dependencies and tests.
- [CLASS WORK](CLASS%20WORK/) contains the original classroom exercises.
- [Archive/Assignment](Archive/Assignment/) preserves the previous submissions and extra projects, including the [local file upload exercise](Archive/Assignment/ASSIGNMENT-06/uploadFile/).

## Quick start

Use Node.js 20 or later. From the repository root run

```sh
cd Assignment
npm ci
node ASSIGNMENT-01
npm test
```

For the MongoDB exercises start a local practice server on port 27017. Follow the [student API guide](Assignment/ASSIGNMENT-10/README.md) to create the collection and test all four operations.
