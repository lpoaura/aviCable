// Nuxt Store module: cablesStore for Cables module
import { defineStore } from 'pinia'
import type { FeatureCollection } from 'geojson'
import type { GeoAreaFeatureCollection , GeoAreasFetchParams} from '~/types/geoAreas';
import { readPersisted } from '~/utils/localStorage';

const persistedMunicipalitiesVisible = readPersisted<boolean>("geoAreas:municipalitiesVisible", false);

export const useGeoAreasStore = defineStore('geoAreas', {
  state: () => ({
    municipalities: { type: 'FeatureCollection', features: [] } as GeoAreaFeatureCollection,
    departements: { type: 'FeatureCollection', features: [] } as GeoAreaFeatureCollection,
    municipalitiesVisible: persistedMunicipalitiesVisible,
    departmentsVisible: false,
    // pointData: {}, // Pole and Pylon data
    // lineData: {}, // Cable lines data
    controllers: new Set<AbortController>(),
  }),
  actions: {
    async getMunicipalities(params: GeoAreasFetchParams) {
      const controller = new AbortController();
      this.controllers.add(controller);
      const { signal } = controller;
      console.debug('<getMunicipalities> controller', controller)
      try {
        params['type__code'] = "ADMIN_COM"
        console.debug("getMunicipalities signal", signal)
        const data = await api.get<GeoAreaFeatureCollection>(
          '/api/v1/geoareas/', { signal, params }
        )
        this.municipalities = data
      } catch (error: unknown ) {
        if (error instanceof Error && error.name === "AbortError") {
          console.debug("Requête annulée");
        } else {
          console.error(error);
        }
      } finally {
        // Reset loading status and controller
        this.controllers.delete(controller);
      }
    },

    cancelRequest() {
      this.controllers.forEach((controller) => controller.abort());
      this.controllers.clear();
    },
  }
})
