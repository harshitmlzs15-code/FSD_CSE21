const { runLab } = require('../lib/database')

async function practice(db) {
  const students = db.collection('students')
  const names = ['Aarav', 'Diya', 'Kabir', 'Nisha', 'Karan']
  // MongoDB generates ObjectIds so these records also work in exercise 09.
  for (let i = 0; i < names.length; i++) {
    const key = { sample: 'cse21-lab08', rollno: 301 + i }
    await students.updateOne(key, { $set: { name: names[i], age: 19 + i } }, { upsert: true })
  }
  console.table(await students.find({ age: { $gt: 20 } }).toArray())
  const first = { sample: 'cse21-lab08', rollno: 301 }
  await students.updateOne(first, { $set: { age: 21 } })
  console.log('Updated:', await students.findOne(first))
  const result = await students.deleteOne({ sample: 'cse21-lab08', rollno: 305 })
  console.log('Deleted:', result.deletedCount)
}

if (require.main === module) runLab(practice)
module.exports = practice
