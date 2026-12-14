import { writePersisted } from "~/utils/localStorage";

export default defineNuxtPlugin((nuxtApp) => {
  const pinia = nuxtApp.$pinia;
  if (!pinia) return;

  // coordinates store — persiste zoom, center, bbox
  pinia.use(({ store }) => {
    if (store.$id === "coordinates") {
      store.$subscribe(() => {
        const s = store.$state as Record<string, unknown>;
        writePersisted("coordinates:zoom", s.zoom);
        writePersisted("coordinates:center", s.center);
        writePersisted("coordinates:bbox", s.bbox);
      });
    }
    // mapLayers store — persiste la couche de fond et les overlays visibles
    if (store.$id === "mapLayers") {
      store.$subscribe(() => {
        const s = store.$state as Record<string, unknown>;
        writePersisted("mapLayers:selectedBaseLayerId", s.selectedBaseLayerId);
        writePersisted("mapLayers:visibleOverlays", s.visibleOverlays);
      });
    }
    // geoAreas store — persiste municipalitiesVisible
    if (store.$id === "geoAreas") {
      store.$subscribe(() => {
        const s = store.$state as Record<string, unknown>;
        writePersisted("geoAreas:municipalitiesVisible", s.municipalitiesVisible);
      });
    }
  });
});
