const express = require('express')
const path = require('node:path')
const fs = require('node:fs/promises')
const app = express()
app.get("/lab.css", (req, res) => res.sendFile(path.join(__dirname, "lab.css")))

// Only these three routes can read HTML files.
for (const name of ['home', 'about', 'contact']) {
  const route = name === 'home' ? '/' : '/' + name
  app.get(route, async (req, res) => {
    const html = await fs.readFile(path.join(__dirname, name + '.html'), 'utf8')
    res.type('html').send(html)
  })
}

if (require.main === module) app.listen(3006, '127.0.0.1')
module.exports = app
