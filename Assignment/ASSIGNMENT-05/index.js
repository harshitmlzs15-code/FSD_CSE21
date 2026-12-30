const express = require('express')
const app = express()
const books = []
let nextId = 1
app.use(express.json())

function checkTitle(req, res, next) {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Enter a book title' })
  }
  res.locals.title = title.trim()
  next()
}

app.param('id', (req, res, next, id) => {
  const book = books.find(item => String(item.id) === id)
  if (!book) return res.status(404).json({ error: 'Book not found' })
  res.locals.book = book
  next()
})

app.get('/books', (req, res) => res.json(books))
app.get('/books/:id', (req, res) => res.json(res.locals.book))
app.post('/books', checkTitle, (req, res) => {
  const book = { id: nextId++, title: res.locals.title }
  books.push(book)
  res.status(201).json(book)
})
app.put('/books/:id', checkTitle, (req, res) => {
  res.locals.book.title = res.locals.title
  res.json(res.locals.book)
})
app.delete('/books/:id', (req, res) => {
  books.splice(books.indexOf(res.locals.book), 1)
  res.sendStatus(204)
})

if (require.main === module) app.listen(3005, '127.0.0.1')
module.exports = app
