const test = require('node:test').test
const pattern = require('#core/finder-pattern.js')

test('Finder pattern', function (t) {
  for (let i = 1; i <= 40; i++) {
    t.equal(pattern.getPositions(i).length, 3, 'Should always return 3 pattern positions')
  }

  t.end()
})
