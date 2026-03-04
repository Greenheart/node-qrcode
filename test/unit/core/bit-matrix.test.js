const test = require('node:test').test
const BitMatrix = require('#core/bit-matrix.js')

test('Bit Matrix', function (t) {
  t.assert.throws(function () { BitMatrix(0) }, 'Should throw if size is 0')
  t.assert.throws(function () { BitMatrix(-1) }, 'Should throw if size less than 0')

  const bm = new BitMatrix(2)

  t.assert.strictEqual(bm.size, 2, 'Should have correct size')
  t.assert.strictEqual(bm.data.length, 4, 'Should correctly set buffer size')

  bm.set(0, 1, true, true)
  t.assert.ok(bm.get(0, 1), 'Should correctly set bit to true')
  t.assert.ok(bm.isReserved(0, 1), 'Should correctly set bit as reserved')

  bm.xor(0, 1, 1)
  t.assert.ok(!bm.get(0, 1), 'Should correctly xor bit')

  bm.set(0, 1, false)
  t.assert.ok(!bm.get(0, 1), 'Should correctly set bit to false')
})
