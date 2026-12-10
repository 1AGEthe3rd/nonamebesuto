import assert from 'node:assert/strict';
import { test } from 'node:test';
import { besutoFromHQ1, besutoTravelState, hq1FromBesuto } from '../shared/besuto-travel.mjs';

test('HQ1 round trip keeps the selected outfit and sensitivity on approved routes', () => {
  const exterior = new URL(hq1FromBesuto(new URL('https://nonamebesuto.com/suite-2021-space.html'),
    {headwear:'rainwear', lookSensitivity:1.2}));
  assert.equal(exterior.origin, 'https://1age.space');
  assert.equal(exterior.searchParams.get('return'), 'hq1-nnb-gym');
  const interior = new URL(besutoFromHQ1(exterior, besutoTravelState(exterior.search)));
  assert.equal(interior.href, 'https://nonamebesuto.com/suite-2021-space.html?avatar=besuto&headwear=rainwear&lookSensitivity=1.2&from=hq1&venue=hq1-nnb-gym');
});

test('arbitrary outfit values cannot select other assets or turn production into review', () => {
  const base = new URL('https://nonamebesuto.com/?travelReview=1');
  const url = new URL(hq1FromBesuto(base,{headwear:'../../bad',lookSensitivity:100}));
  assert.equal(url.origin,'https://1age.space');
  assert.equal(url.searchParams.get('headwear'),'standard');
  assert.equal(url.searchParams.get('lookSensitivity'),'2');
});
