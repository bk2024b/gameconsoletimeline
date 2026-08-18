export function computeStats(models) {
  const n = models.length || 1;

  const withStorage = models.filter((m) => m.storage_gb);
  const avgStorageGb = withStorage.length
    ? withStorage.reduce((s, m) => s + Number(m.storage_gb), 0) / withStorage.length
    : 0;

  const priced = models.filter((m) => m.price);
  const avgPrice = priced.length
    ? Math.round(priced.reduce((s, m) => s + Number(m.price), 0) / priced.length)
    : null;

  const resCounts = {};
  models.forEach((m) => {
    if (m.max_resolution && m.max_resolution !== '—') {
      resCounts[m.max_resolution] = (resCounts[m.max_resolution] || 0) + 1;
    }
  });
  const commonResolution = Object.entries(resCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  const brandCounts = {};
  models.forEach((m) => {
    brandCounts[m.brand_id] = (brandCounts[m.brand_id] || 0) + 1;
  });
  const topBrandId = Object.entries(brandCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    avgStorageGb: Math.round(avgStorageGb * 10) / 10,
    avgPrice,
    commonResolution,
    topBrandId,
  };
}
