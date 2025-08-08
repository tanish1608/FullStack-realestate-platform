import { kml } from '@tmcw/togeojson';

export const convertKMLToGeoJSON = async (kmlUrl: string) => {
  try {
    const response = await fetch(kmlUrl);
    const kmlText = await response.text();
    const parser = new DOMParser();
    const kmlDoc = parser.parseFromString(kmlText, 'text/xml');
    const geoJson = kml(kmlDoc);

    // Add state centers for zooming
    const features = geoJson.features.map(feature => {
      const coordinates = feature.geometry.coordinates[0];
      const bounds = coordinates.reduce(
        (acc, coord) => ({
          minLat: Math.min(acc.minLat, coord[1]),
          maxLat: Math.max(acc.maxLat, coord[1]),
          minLng: Math.min(acc.minLng, coord[0]),
          maxLng: Math.max(acc.maxLng, coord[0]),
        }),
        {
          minLat: 90,
          maxLat: -90,
          minLng: 180,
          maxLng: -180,
        }
      );

      const center = {
        latitude: (bounds.minLat + bounds.maxLat) / 2,
        longitude: (bounds.minLng + bounds.maxLng) / 2,
        zoom: 6.5,
      };

      return {
        ...feature,
        properties: {
          ...feature.properties,
          center,
        },
      };
    });

    return {
      type: 'FeatureCollection',
      features,
    };
  } catch (error) {
    console.error('Error converting KML to GeoJSON:', error);
    return null;
  }
};