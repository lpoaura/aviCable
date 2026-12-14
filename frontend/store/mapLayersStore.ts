import { defineStore } from "pinia";
import { readPersisted } from "~/utils/localStorage";

const persistedSelectedBaseLayerId = readPersisted<number | null>("mapLayers:selectedBaseLayerId", null);
const persistedVisibleOverlays = readPersisted<Record<string, boolean>>("mapLayers:visibleOverlays", {});

export const useMapLayersStore = defineStore("mapLayers", {
  state: () => {
    return {
      baseLayers: [] as BaseLayer[],
      selectedBaseLayerId: persistedSelectedBaseLayerId as number | null,
      visibleOverlays: persistedVisibleOverlays as Record<string, boolean>,
    };
  },
  actions: {
    async getMapBaseLayers() {
      const baseLayers = await api.get<BaseLayer[]>("/api/v1/map-layers/baselayers/");
      console.log()
      if (baseLayers && Array.isArray(baseLayers)) {
        this.baseLayers = baseLayers as BaseLayer[]; // Type assertion
        // Si aucune couche de fond n'est encore sélectionnée, utiliser celle par défaut
        if (this.selectedBaseLayerId === null) {
          const defaultLayer = baseLayers.find((l) => l.default);
          if (defaultLayer) {
            this.selectedBaseLayerId = defaultLayer.id;
          }
        }
      } else {
        console.error("Unexpected data format:", baseLayers, Array.isArray(baseLayers));
      }
    },
    setSelectedBaseLayerId(id: number) {
      this.selectedBaseLayerId = id;
    },
    setOverlayVisibility(name: string, visible: boolean) {
      this.visibleOverlays = { ...this.visibleOverlays, [name]: visible };
    },
  },
});

interface BaseLayer {
  id: number;
  url: string;
  name: string;
  attribution?: string | undefined;
  default: boolean | undefined;
  layer_type?: string;
}
