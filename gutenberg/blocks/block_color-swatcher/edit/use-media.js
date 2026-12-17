/**
 * Editor previews: attachment IDs → `{ url, thumbUrl, width, height }` from
 * the `core` store. Nothing here is stored in the block.
 */
const { useSelect } = wp.data;
const { useMemo } = wp.element;

/**
 * @param {number[]} ids Attachment IDs (duplicates and zeros allowed).
 * @return {Object<number, Object>} Preview data keyed by ID; missing IDs are absent.
 */
export default function useMedia(ids) {
  const key = [...new Set(ids.filter(Boolean))].sort().join(",");

  const records = useSelect(
    (select) => {
      const core = select("core");
      const out = {};
      (key ? key.split(",") : []).forEach((id) => {
        out[id] = core.getMedia(Number(id)) || null;
      });
      return out;
    },
    [key],
  );

  return useMemo(() => {
    const media = {};
    Object.entries(records).forEach(([id, record]) => {
      if (!record) {
        return;
      }
      const details = record.media_details || {};
      const sizes = details.sizes || {};
      const thumb = sizes.thumbnail || sizes.medium || {};
      media[id] = {
        url: record.source_url,
        thumbUrl: thumb.source_url || record.source_url,
        width: details.width || 0,
        height: details.height || 0,
      };
    });
    return media;
  }, [records]);
}
