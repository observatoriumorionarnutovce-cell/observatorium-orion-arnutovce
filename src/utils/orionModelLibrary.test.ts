import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MODEL_LIBRARY_CATEGORIES,
  generateRealGlbFromParams,
  parseGlbDiagnostics,
} from './orionModelGenerator';
import {
  assignModelToObjectId,
  clearMemoryLibraryForTests,
  createOrRegenerateGeneratedModel,
  deleteLibraryModel,
  duplicateLibraryModel,
  ensureModelLibrarySeeded,
  getAssignedModelsBufferMap,
  importGlbFileIntoLibrary,
} from './orionModelLibrary';
import {
  buildNodesForTier,
  computeTwoBodyDistanceMetrics,
  computeTwoBodySizeComparison,
  getEncyclopediaArticleById,
  inferModelArchetype,
  inferVariableStarPulseSpec,
} from './orionUniverseData';
import { runModelLibraryAudit } from './orionUniverseAudit';
import { buildAppHash, parseAppLocation } from './appRouting';

test('generateRealGlbFromParams generates valid binary glTF 2.0 (.glb) across all 13 categories', async () => {
  for (const category of MODEL_LIBRARY_CATEGORIES) {
    const res = await generateRealGlbFromParams({
      name: `Test ${category}`,
      category,
      primaryColor: '#f59e0b',
      secondaryColor: '#38bdf8',
      accentColor: '#a855f7',
      detailLevel: 'low',
      scaleFactor: 1,
      roughness: 0.6,
      metalness: 0.1,
      emissiveStrength: 0.3,
      oblateness: 0.05,
      axialTiltDeg: 15,
      hasRings: category === 'Planéty',
      ringColor: '#fde68a',
      seed: 123,
      generateTextures: false,
    });

    assert.equal(res.stats.valid, true, `Expected valid GLB for category ${category}`);
    assert.equal(res.stats.magic, 'glTF');
    assert.equal(res.stats.gltfVersion, 2);
    assert.ok(res.stats.triangleCount > 0, `Category ${category} must have triangles`);
    assert.ok(res.stats.vertexCount > 0, `Category ${category} must have vertices`);
    assert.equal(res.stats.hasBoundingBox, true);
  }
});

test('Model Library CRUD, seeding across 13 categories, assignment exclusivity, versioning & audit', async () => {
  clearMemoryLibraryForTests();

  const seeded = await ensureModelLibrarySeeded();
  assert.ok(seeded.length >= 14, 'Should seed showcase models across categories');
  const seededCats = new Set(seeded.map((r) => r.category));
  for (const cat of MODEL_LIBRARY_CATEGORIES) {
    assert.equal(seededCats.has(cat), true, `Missing seeded showcase category: ${cat}`);
  }

  // Create & upgrade version of a custom generated model
  const created = await createOrRegenerateGeneratedModel({
    name: 'Mars Detail Test',
    category: 'Planéty',
    description: 'Detailný model Marsu',
    astronomicalSource: 'NASA MOLA',
    qualityTier: 'B',
    assignedObjectIds: ['mars'],
    params: {
      name: 'Mars',
      category: 'Planéty',
      primaryColor: '#c2410c',
      secondaryColor: '#7c2d12',
      accentColor: '#fdba74',
      detailLevel: 'medium',
      scaleFactor: 1,
      roughness: 0.85,
      metalness: 0.05,
      emissiveStrength: 0.05,
      oblateness: 0.006,
      axialTiltDeg: 25.19,
      hasRings: false,
      ringColor: '#cbd5e1',
      seed: 77,
    },
  });
  assert.equal(created.record.version, 1);

  const upgraded = await createOrRegenerateGeneratedModel({
    existingRecord: created.record,
    name: 'Mars Detail Test v2',
    category: 'Planéty',
    description: 'Vylepšená verzia',
    astronomicalSource: 'NASA MOLA v2',
    qualityTier: 'B',
    assignedObjectIds: ['mars'],
    params: {
      ...created.record.generatorParams!,
      detailLevel: 'high',
    },
  });
  assert.equal(upgraded.record.version, 2);
  assert.equal(upgraded.record.versions.length, 2);

  // Duplicate & test assignment exclusivity
  const copy = await duplicateLibraryModel(upgraded.record.id);
  assert.ok(copy);
  assert.equal(copy.assignedObjectIds.length, 0);

  await assignModelToObjectId(copy.id, 'mars', true);
  const bufferMap = await getAssignedModelsBufferMap();
  assert.equal(bufferMap['mars']?.recordId, copy.id, 'Copy should exclusively take over mars slot');

  // Import invalid binary fails cleanly
  const badImport = await importGlbFileIntoLibrary({
    fileName: 'broken.glb',
    buffer: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]).buffer,
    category: 'Asteroidy',
  });
  assert.equal(badImport.ok, false);

  // Import valid GLB succeeds
  const validImport = await importGlbFileIntoLibrary({
    fileName: 'imported-vesta.glb',
    buffer: created.glbBuffer,
    category: 'Asteroidy',
    assignedObjectIds: ['vesta'],
  });
  assert.equal(validImport.ok, true);
  assert.ok(validImport.record);

  // Run Model Library Audit -> zero errors & zero assignment conflicts
  const currentList = await ensureModelLibrarySeeded();
  const audit = runModelLibraryAudit(currentList);
  assert.equal(audit.metrics.errorModelCount, 0);
  assert.equal(audit.metrics.assignmentConflictCount, 0);

  // Parse diagnostic negative guard
  assert.equal(parseGlbDiagnostics(new ArrayBuffer(8)).valid, false);

  // Delete created model cleanly
  await deleteLibraryModel(copy.id);
  const afterDelMap = await getAssignedModelsBufferMap();
  assert.equal(afterDelMap['mars'], undefined);
});

test('Galaxy lenticular/dust-lane morphologies, variable star pulse, and two-body measurement/size math', () => {
  const sombrero = getEncyclopediaArticleById('m104');
  assert.ok(sombrero);
  assert.equal(inferModelArchetype(sombrero), 'galaxy_dust_lane');
  assert.equal(
    inferModelArchetype({
      ...sombrero,
      id: 'ngc-5866',
      objectType: { sk: 'Šošovkovitá galaxia (S0)', en: 'Lenticular galaxy (S0)' },
    }),
    'galaxy_lenticular'
  );

  assert.ok(
    inferVariableStarPulseSpec({
      id: 'betelgeuse',
      objectType: { sk: 'Červený nadobor', en: 'Red supergiant' },
    })
  );
  assert.ok(
    inferVariableStarPulseSpec({
      id: 'polaris',
      objectType: { sk: 'Cefeida premenná hviezda', en: 'Cepheid variable' },
    })
  );
  assert.equal(
    inferVariableStarPulseSpec({
      id: 'random-non-var',
      objectType: { sk: 'Hviezda hlavnej postupnosti', en: 'Main sequence star' },
    }),
    undefined
  );

  const solarNodes = buildNodesForTier('slnecna-sustava', Date.UTC(2026, 5, 1));
  const earth = solarNodes.find((n) => n.id === 'earth');
  const mars = solarNodes.find((n) => n.id === 'mars');
  assert.ok(earth && mars);

  const distMetrics = computeTwoBodyDistanceMetrics(earth, mars);
  assert.ok(distMetrics.sceneDistanceUnits > 0);
  assert.ok(distMetrics.distanceKm !== null && distMetrics.distanceKm > 1e7);
  assert.ok(distMetrics.lightTravelTimeSk !== 'Údaj nie je dostupný');

  const sizeMetrics = computeTwoBodySizeComparison(earth, mars);
  assert.ok(sizeMetrics.diameterKmA && sizeMetrics.diameterKmB);
  assert.ok(sizeMetrics.ratioAToB! > 1.7 && sizeMetrics.ratioAToB! < 2.1);

  // Transparent missing data fallback when physical diameter is absent
  const syntheticMissing = { ...mars, referenceRecord: undefined, planetMeta: undefined };
  const missingSize = computeTwoBodySizeComparison(earth, syntheticMissing);
  assert.equal(missingSize.diameterKmB, null);
  assert.equal(missingSize.ratioAToB, null);
});

test('Routing for #orion-universe/kniznica parses and builds consistently', () => {
  const hash = buildAppHash('orion-universe', { universeView: 'library', universeObjectId: 'saturn' });
  assert.equal(hash, '#orion-universe/kniznica?objekt=saturn');

  const parsed = parseAppLocation(hash, '/', '');
  assert.equal(parsed.page, 'orion-universe');
  assert.equal(parsed.universeView, 'library');
  assert.equal(parsed.universeObjectId, 'saturn');
});
