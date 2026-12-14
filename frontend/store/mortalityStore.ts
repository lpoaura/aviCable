/**
 * mapLayerStore to handle map layers loading
 */

import { defineStore } from "pinia";
import type { FeatureCollection, Feature } from "geojson";
import type { MortalityStoreState, Species, MortalityData } from "~/types/mortality";


export const useMortalityStore = defineStore("mortality", {
  state: (): MortalityStoreState => ({
    mortalityData: {} as FeatureCollection,
    mortalityItem: {} as Feature,
    mortalityDataLoadingStatus: false,
    error: null,
    controllers: new Set<AbortController>(),
  }),
  getters: {
    // // get FeatureCollection data
    // infstrData(state) {
    //   return state.infstrData
    // },
    // get FeatureCollection array containing data (Json Object)
    getMortalityFeatures(state): Feature[] {
      return state.mortalityData?.features;
    },
    getMortalitySpecies(state): Species[] {
      const rowList = state.mortalityData?.features?.map(
        (i) => i.properties?.species
      );
      const unique = rowList.filter(
        (value, index, self) =>
          index === self.findIndex((t) => t.id === value.id)
      );
      return unique;
    },
    getMortalityItem(state): Feature {
      return state.mortalityItem;
    },
    getterMortalityData(state): FeatureCollection {
      return state.mortalityData;
    },
    countMortality(state) {
      return state.mortalityData?.features?.length
    },
  },
  actions: {
    async getMortalityData(params: { [key: string]: string | null }) {
      const controller = new AbortController();
      this.controllers.add(controller);
      const { signal } = controller;
      console.debug("getMortalityData", controller, signal);
      try {
        this.mortalityDataLoadingStatus = true;
        const data = await api.get<FeatureCollection>("/api/v1/mortality/", { signal, params });
        if (data) { this.mortalityData = data };
      } catch (error: any) {
        if (error instanceof Error && error.name === "AbortError") {
          console.debug("Requête annulée");
        } else {
          console.error(error);
        }
      } finally {
        this.mortalityDataLoadingStatus = false;
        this.controllers.delete(controller);
      }
    },
    cancelRequest() {
      this.controllers.forEach((controller) => controller.abort());
      this.controllers.clear();
    },
    setMortalityItem(data: Feature) {
      this.mortalityItem = data;
    },
    setMortalityData(data: FeatureCollection) {
      this.mortalityData = data;
    },
  },
});
