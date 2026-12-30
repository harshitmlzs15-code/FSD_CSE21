const express = require('express')
const { buildSchema } = require('graphql')
const { createHandler } = require('graphql-http/lib/use/express')

const students = [
  { id: 1, name: 'Amit', age: 20 },
  { id: 2, name: 'Riya', age: 21 },
  { id: 3, name: 'Rahul', age: 22 }
]

const schema = buildSchema(`
  type Student { id: Int!, name: String!, age: Int! }
  type Query {
    hello: String!
    students: [Student!]!
    getStudents: [Student!]!
    getStudent(id: Int!): Student
    getStudentByName(name: String!): Student
  }
`)
const rootValue = {
  hello: () => 'Welcome to GraphQL API',
  students: () => students,
  getStudents: () => students,
  getStudent: ({ id }) => students.find(s => s.id === id),
  getStudentByName: ({ name }) => students.find(s => s.name === name)
}

const app = express()
app.all('/graphql', createHandler({ schema, rootValue }))
if (require.main === module) app.listen(3004, '127.0.0.1')
module.exports = app
