const test = require('node:test').test
const Utils = require('#core/utils.js')

/**
 * QR Code sizes. Each element refers to a version
 * @type {Array}
 */
const EXPECTED_SYMBOL_SIZES = [
  21, 25, 29, 33, 37, 41, 45,
  49, 53, 57, 61, 65, 69, 73,
  77, 81, 85, 89, 93, 97, 101,
  105, 109, 113, 117, 121, 125,
  129, 133, 137, 141, 145, 149,
  153, 157, 161, 165, 169, 173, 177]

test('Symbol size', function (t) {
  t.assert.throws(function () { Utils.getSymbolSize() }, 'Should throw if version is undefined')
  t.assert.throws(function () { Utils.getSymbolSize(0) }, 'Should throw if version is not in range')
  t.assert.throws(function () { Utils.getSymbolSize(41) }, 'Should throw if version is not in range')

  for (let i = 1; i <= 40; i++) {
    t.assert.strictEqual(Utils.getSymbolSize(i), EXPECTED_SYMBOL_SIZES[i - 1], 'Should return correct symbol size')
  }
})

test('Symbol codewords', function (t) {
  for (let i = 1; i <= 40; i++) {
    t.assert.ok(Utils.getSymbolTotalCodewords(i), 'Should return positive number')
  }
})

test('BCH Digit', function (t) {
  const testData = [
    { data: 0, bch: 0 },
    { data: 1, bch: 1 },
    { data: 2, bch: 2 },
    { data: 4, bch: 3 },
    { data: 8, bch: 4 }
  ]

  testData.forEach(function (d) {
    t.assert.strictEqual(Utils.getBCHDigit(d.data), d.bch,
      'Should return correct BCH for value: ' + d.data)
  })
})

test('Set/Get SJIS function', function (t) {
  t.assert.throws(function () { Utils.setToSJISFunction() },
    'Should throw if param is not a function')

  t.assert.ok(!Utils.isKanjiModeEnabled(),
    'Kanji mode should be disabled if "toSJIS" function is not set')

  const testFunc = function testFunc (c) {
    return 'test_' + c
  }

  Utils.setToSJISFunction(testFunc)

  t.assert.ok(Utils.isKanjiModeEnabled(),
    'Kanji mode should be enabled if "toSJIS" function is set')

  t.assert.strictEqual(Utils.toSJIS('a'), 'test_a',
    'Should correctly call "toSJIS" function')
})
