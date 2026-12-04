import test from 'node:test';
import assert from 'node:assert/strict';
import { getNnbPaletteColor, NNB_PALETTE } from '../nnb-art-direction.mjs';

test('NNB keeps its electric lime as a deliberate signal accent', () => {
  assert.equal(getNnbPaletteColor(0x1bfd9c), NNB_PALETTE.lime);
});

test('NNB maps dark and neutral materials into its approved palette', () => {
  assert.equal(getNnbPaletteColor(0x050607), NNB_PALETTE.black);
  assert.equal(getNnbPaletteColor(0x303030), NNB_PALETTE.ink);
  assert.equal(getNnbPaletteColor(0xffffff), NNB_PALETTE.khaki);
});

test('the NNB palette preserves the requested black, olive, khaki and lime anchors', () => {
  assert.deepEqual(Object.values(NNB_PALETTE), [
    '#0b0b0b', '#161616', '#1c1c18', '#2a462b',
    '#565f3a', '#687050', '#9a8b64', '#7cff00',
  ]);
});
