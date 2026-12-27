import * as d3 from 'd3';
import { MultiPolygon as TopologyMultiPolygon, Polygon as TopologyPolygon, Topology } from 'topojson-specification';
import { GeoJsonProperties } from 'geojson';

export interface IsoCountryRow {
    name: string;
    'country-code': string;
    region: string;
    'sub-region': string;
}

export interface WorldAtlas {
    topology: Topology;
    isoCountries: IsoCountryRow[];
}

// A country's shape as the 110m file holds it: a polygon or several, with properties attached
export type SourcePolygonalGeometry =
    | TopologyPolygon<GeoJsonProperties>
    | TopologyMultiPolygon<GeoJsonProperties>;

// The same shape stripped to its arcs, which is all the mesh and the merge ask for
export type PlainPolygonalGeometry = TopologyPolygon | TopologyMultiPolygon;

const TOPOLOGY_URL = './maps/countries-110m.json';
const ISO_CODES_URL = './maps/ISO-3166.csv';

// Russia is filed under Europe, and the Ural cut is made inside that shape at draw time.
export const RUSSIA_COUNTRY_CODE = 643;

// France owns a piece of South America, and the map should know whose it is.
export const FRANCE_COUNTRY_CODE = 250;

/**
 * Copies a geometry down to its bare arcs. The merge step only wants shapes,
 * not their baggage, and a property-free copy fits its typing either way.
 */
export function stripProperties(geometry: SourcePolygonalGeometry): PlainPolygonalGeometry {
    if (geometry.type === 'Polygon') {
        return { type: 'Polygon', arcs: geometry.arcs };
    } else {
        return { type: 'MultiPolygon', arcs: geometry.arcs };
    }
}

/**
 * Fetches the world's shapes and the UN's list of countries. Each map exercise sorts them its own
 * way and keeps its own result, so nothing is remembered here.
 */
export async function loadWorldAtlas(): Promise<WorldAtlas> {
    const [topology, isoRows] = await Promise.all([
        d3.json<Topology>(TOPOLOGY_URL),
        d3.csv(ISO_CODES_URL)
    ]);

    if (!topology || !isoRows) {
        throw new Error('World map data failed to load.');
    }

    const isoCountries: IsoCountryRow[] = isoRows.map((row) => ({
        name: row['name'] || '',
        'country-code': row['country-code'] || '',
        region: row['region'] || '',
        'sub-region': row['sub-region'] || ''
    }));

    return { topology, isoCountries };
}
