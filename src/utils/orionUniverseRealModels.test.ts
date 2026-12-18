import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASE7_MODEL_REGISTRY,
  disposeObject3D,
  getAllPhase7ModelSpecs,
  getPhase7ModelStats,
  getScientificModelSpec,
} from './orionUniverseRealModels';
import { buildScientificReconstructionModel } from './orionUniverseReconstructions';
import { buildNodesForTier } from './orionUniverseData';
import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';

const EXPECTED_GALAXIES = [
  'milky-way',
  'm31-andromeda',
  'm33',
  'm51',
  'm104',
  'm82',
  'lmc-large-magellanic-cloud',
  'ngc-292-smc',
];

const EXPECTED_DSOS = [
  'cassiopeia-a',
  'm1',
  'ngc-6960',
  'ngc-3372',
  'm16',
  'ngc-7293',
  'm57',
  'm27',
  'eta-carinae',
  'm13-hercules',
  'ngc-5139',
  'pleiades-m45',
];

test('Phase 7 registry contains all 20 requested objects with unique IDs', () => {
  const primaries = getAllPhase7ModelSpecs(false);
  assert.equal(primaries.length, 20);

  const ids = PHASE7_MODEL_REGISTRY.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'Model IDs must be unique');

  for (const id of [...EXPECTED_GALAXIES, ...EXPECTED_DSOS]) {
    const spec = getScientificModelSpec(id);
    assert.ok(spec, `Missing required Phase 7 object: ${id}`);
    assert.equal(spec.isPrimaryCatalogEntry, true);
  }
});

test('Phase 7 stats and 3-tier classification integrity are exact and honest', () => {
  const stats = getPhase7ModelStats();
  assert.equal(stats.totalShowcaseObjects, 20);
  assert.equal(stats.galaxyCount, 8);
  assert.equal(stats.dsoCount, 12);
  assert.equal(stats.real3dCount, 4);
  assert.equal(stats.reconstructionCount, 16);
  assert.equal(stats.photo2dAvailableCount, 18);
  assert.equal(stats.unavailableReal3dIds.length, 16);
  assert.equal(stats.aliasesCount, 1);

  for (const spec of PHASE7_MODEL_REGISTRY) {
    assert.ok(spec.sourceOrg.length > 5);
    assert.match(spec.sourcePageUrl, /^https:\/\//);
    assert.ok(spec.licenseSk.length > 5);
    assert.ok(spec.observationalBasisSk.length > 15);
    assert.ok(spec.modeledPartsSk.length > 10);

    if (spec.qualityTier === 'real_3d_model') {
      assert.ok(spec.modelUrl && spec.modelUrl.startsWith('https://'));
      assert.ok(spec.modelFormat === 'glb' || spec.modelFormat === 'stl');
      assert.ok(typeof spec.fileSizeMb === 'number' && spec.fileSizeMb > 0);
    } else {
      assert.equal(spec.modelFormat, 'procedural_scientific');
      assert.ok(spec.unavailableReasonSk && spec.unavailableReasonSk.length > 10);
    }
  }
});

test('Heavy M16 NASA STL is opt-in (autoLoad: false) while GLB models auto-load', () => {
  const casA = getScientificModelSpec('cassiopeia-a');
  const crab = getScientificModelSpec('m1');
  const veil = getScientificModelSpec('ngc-6960');
  const veilEast = getScientificModelSpec('ngc-6992');
  const m16 = getScientificModelSpec('m16');

  assert.equal(casA?.autoLoad, true);
  assert.equal(crab?.autoLoad, true);
  assert.equal(veil?.autoLoad, true);
  assert.equal(veilEast?.autoLoad, true);
  assert.equal(veilEast?.modelUrl, veil?.modelUrl);
  assert.equal(m16?.autoLoad, false);
  assert.equal(m16?.modelFormat, 'stl');
});

test('All Phase 7 objects produce valid non-empty 3D reconstruction LOD groups and dispose cleanly', () => {
  for (const spec of PHASE7_MODEL_REGISTRY) {
    const built = buildScientificReconstructionModel(spec, spec.previewRadius, 0.7);
    assert.ok(built.highGroup.children.length > 0, `Empty highGroup for ${spec.id}`);
    assert.ok(built.midGroup.children.length > 0, `Empty midGroup for ${spec.id}`);
    assert.ok(built.farGroup.children.length > 0, `Empty farGroup for ${spec.id}`);
    assert.ok(built.disposableGeometries.length > 0, `No disposable geometries for ${spec.id}`);
    assert.ok(built.disposableMaterials.length > 0, `No disposable materials for ${spec.id}`);

    // Ensure recursive dispose helper executes cleanly without throwing
    disposeObject3D(built.highGroup);
    disposeObject3D(built.midGroup);
    disposeObject3D(built.farGroup);
  }
});

test('Every Phase 7 showcase object resolves inside its home Orion Universe tier without breaking 2000-article encyclopedia', () => {
  assert.equal(ENCYCLOPEDIA_ARTICLES.length, 2000);
  const now = Date.UTC(2026, 11, 18, 12, 0, 0);

  for (const spec of getAllPhase7ModelSpecs(true)) {
    const tierNodes = buildNodesForTier(spec.tierId, now, spec.id);
    const found = tierNodes.find((n) => n.id === spec.id);
    assert.ok(found, `Object ${spec.id} missing from home tier ${spec.tierId}`);
  }
});
