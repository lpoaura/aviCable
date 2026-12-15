/**
 * Nuxt Point module: coordinatesStore to handle creation of new Point
 */

import { defineStore } from "pinia";
import type { LineString, Feature } from "geojson";
import type { LatLng } from "leaflet";
import type { CablesFeature } from "~/types/cables";
import { readPersisted } from "~/utils/localStorage";

interface NewPointCoord {
  lat: number | null;
  lng: number | null;
  default?: null;
}

const persistedCenter = readPersisted<LatLng>("coordinates:center", { lat: 46.64, lng: 2.2 });
const persistedZoom = readPersisted<number>("coordinates:zoom", 6);
const persistedBbox = readPersisted<string | null>("coordinates:bbox", null);

export const useCoordinatesStore = defineStore("coordinates", {
  state: () => ({
    selectedFeature: null as Feature | null,
    center: persistedCenter as LatLng,
    zoom: persistedZoom,
    newPointCoord: {} as NewPointCoord,
    newLineCoord: [],
    newGeoJSONLine: { coordinates: [], type: "LineString" } as LineString,
    newGeoJSONObject: null as Feature | null,
    bbox: persistedBbox as string | null,
    mortalityGetInfrastructure: false,
    mortalityInfrastructure: {} as CablesFeature | null,
  }),
  getters: {
    /**
     * Getter for newPointCoord state values
     *
     * @param {state} state of this store module
     * @return {JSON object} object with latitude and longitude data
     */
    getNewPointCoord(state) {
      return state.newPointCoord;
    },
    /**
     * Getter for newLineCoord state values
     *
     * @param {state} state of this store module
     * @return {JSON object} object with Line coordinates data (latitude and longitude)
     */
    getNewLineCoord(state) {
      return state.newLineCoord;
    },
    getNewGeoJSONObject(state) {
      return state.newGeoJSONObject;
    },
    bufferedSelectedFeature(state) {
      return state.selectedFeature
    }
  },
  actions: {
    setbbox(data: string) {
      this.bbox = data;
    },
    setSelectedFeature(data: Feature) {
      console.debug("setSelectedFeature", data)
      this.selectedFeature = data;
    },
    setCenter(data: LatLng) {
      this.center = data;
    },
    setZoom(data: number) {
      this.zoom = data;
    },
    setNewPointCoord(data: NewPointCoord) {
      this.newPointCoord = data;
    },
    setNewLineCoord(data: []) {
      this.newLineCoord = data;
    },
    setNewGeoJSONObject(data: Feature | null) {
      this.newGeoJSONObject = data;
    },
    setNewGeoJSONLine(data: LineString) {
      this.newGeoJSONLine = data;
    },
  },
});
