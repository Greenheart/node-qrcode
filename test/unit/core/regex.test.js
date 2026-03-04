const test = require('node:test').test
const Regex = require('#core/regex.js')

test('Regex', function (t) {
  t.assert.ok(Regex.NUMERIC instanceof RegExp,
    'Should export a regex for NUMERIC')

  t.assert.ok(Regex.LETTERS_AND_CHARACTERS instanceof RegExp,
    'Should export a regex for LETTERS_AND_CHARACTERS')

  t.assert.ok(Regex.BYTE instanceof RegExp,
    'Should export a regex for BYTE')

  t.assert.ok(Regex.KANJI instanceof RegExp,
    'Should export a regex for KANJI')

  t.assert.ok(Regex.BYTE_KANJI instanceof RegExp,
    'Should export a regex for BYTE_KANJI')
})

test('Regex test', function (t) {
  t.assert.ok(Regex.testNumeric('123456'), 'Should return true if is a number')
  t.assert.ok(!Regex.testNumeric('a12345'), 'Should return false if is not a number')
  t.assert.ok(!Regex.testNumeric('ABC123'), 'Should return false if is not a number')

  t.assert.ok(Regex.testAlphanumeric('123ABC'), 'Should return true if is alphanumeric')
  t.assert.ok(Regex.testAlphanumeric('123456'), 'Should return true if is alphanumeric')
  t.assert.ok(!Regex.testAlphanumeric('ABCabc'), 'Should return false if is not alphanumeric')

  t.assert.ok(Regex.testKanji('乂ЁЖぞβ'), 'Should return true if is a kanji')
  t.assert.ok(!Regex.testKanji('皿a晒三A'), 'Should return false if is not a kanji')
  t.assert.ok(!Regex.testKanji('123456'), 'Should return false if is not a kanji')
  t.assert.ok(!Regex.testKanji('ABC123'), 'Should return false if is not a kanji')
  t.assert.ok(!Regex.testKanji('abcdef'), 'Should return false if is not a kanji')
})
