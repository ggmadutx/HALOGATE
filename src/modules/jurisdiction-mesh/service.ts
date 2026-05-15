import { JURISDICTION_NODES } from './nodes';
import { LICENSING_EDGES } from './edges';
import { MARKET_ACCESS_PATHWAYS } from './pathways';
import * as storage from '../../../server/storage/jurisdictionStorage';
import { JurisdictionNode as DBNode, LicensingEdge as DBEdge, MarketAccessPathway as DBPathway } from '@shared/schema/jurisdictionMesh';
import { JurisdictionRegion, JurisdictionNode, LicensingEdge, MarketAccessPathway } from './types';

/**
 * Jurisdiction Mesh Service
 * 
 * Provides business logic for querying and navigating the regulatory mesh.
 */

/** Get all pathways for a given origin region */
export function getPathwaysByOrigin(originRegion: JurisdictionRegion): MarketAccessPathway[] {
  return MARKET_ACCESS_PATHWAYS.filter(p => p.originRegion === originRegion);
}

/** Get all edges connecting two jurisdictions */
export function getEdgesBetween(fromId: string, toId: string): LicensingEdge[] {
  return LICENSING_EDGES.filter(e =>
    (e.fromJurisdiction === fromId && e.toJurisdiction === toId) ||
    (e.direction === 'bidirectional' && e.fromJurisdiction === toId && e.toJurisdiction === fromId)
  );
}

/** Get all primary bridge jurisdictions */
export function getPrimaryBridges(): JurisdictionNode[] {
  return JURISDICTION_NODES.filter(n => n.bridgeRole === 'primary_bridge');
}

/** Get all bridge jurisdictions (primary + secondary) */
export function getAllBridges(): JurisdictionNode[] {
  return JURISDICTION_NODES.filter(n =>
    n.bridgeRole === 'primary_bridge' || n.bridgeRole === 'secondary_bridge'
  );
}

/** Get the recommended pathway for a US firm seeking EU market access */
export function getRecommendedUSToEUPathway(): MarketAccessPathway {
  return MARKET_ACCESS_PATHWAYS.find(p => p.id === 'US-EU-MAURITIUS-BRIDGE')!;
}

/** Get a jurisdiction node by ID */
export function getJurisdictionById(id: string): JurisdictionNode | undefined {
  return JURISDICTION_NODES.find(n => n.id === id);
}

/** Get the mesh summary for display */
export function getMeshSummary() {
  return {
    totalJurisdictions: JURISDICTION_NODES.length,
    primaryBridges: getPrimaryBridges().map(n => n.name),
    totalEdges: LICENSING_EDGES.length,
    totalPathways: MARKET_ACCESS_PATHWAYS.length,
    threeWayValue: {
      us: 'EU market access via African bridge jurisdiction (MiCA Article 60)',
      eu: 'US marketing distribution + African market access through Halogate network',
      africa: 'US institutional notoriety + premium valuations as EU licensing bridges',
      halogate: 'The compliance infrastructure connecting all three markets',
    },
  };
}
/** Get all pathways for a given origin region (Async) */
export async function getPathwaysByOriginAsync(originRegion: JurisdictionRegion): Promise<DBPathway[]> {
  const pathways = await storage.getAllMarketAccessPathways();
  return pathways.filter(p => p.originRegion === originRegion);
}

/** Get all edges connecting two jurisdictions (Async) */
export async function getEdgesBetweenAsync(fromId: string, toId: string): Promise<DBEdge[]> {
  const edges = await storage.getAllLicensingEdges();
  return edges.filter(e =>
    (e.fromJurisdiction === fromId && e.toJurisdiction === toId) ||
    (e.direction === 'bidirectional' && e.fromJurisdiction === toId && e.toJurisdiction === fromId)
  );
}

/** Get all primary bridge jurisdictions (Async) */
export async function getPrimaryBridgesAsync(): Promise<DBNode[]> {
  const nodes = await storage.getAllJurisdictionNodes();
  return nodes.filter(n => n.bridgeRole === 'primary_bridge' || n.bridgeRole === 'africa_gateway');
}

/** Get the mesh summary for display (Async) */
export async function getMeshSummaryAsync() {
  const [nodes, edges, pathways] = await Promise.all([
    storage.getAllJurisdictionNodes(),
    storage.getAllLicensingEdges(),
    storage.getAllMarketAccessPathways()
  ]);

  return {
    totalJurisdictions: nodes.length,
    primaryBridges: nodes.filter(n => n.bridgeRole === 'africa_gateway' || n.bridgeRole === 'primary_bridge').map(n => n.name),
    totalEdges: edges.length,
    totalPathways: pathways.length,
    threeWayValue: {
      us: 'EU market access via African bridge jurisdiction (MiCA Article 60)',
      eu: 'US marketing distribution + African market access through Halogate network',
      africa: 'US institutional notoriety + premium valuations as EU licensing bridges',
      halogate: 'The compliance infrastructure connecting all three markets',
    },
  };
}

/** Get a jurisdiction node by code (Async) */
export async function getJurisdictionByCodeAsync(code: string): Promise<DBNode | undefined> {
  return await storage.getJurisdictionNodeByCode(code.toUpperCase());
}

/** Get a pathway with its steps by code (Async) */
export async function getPathwayWithStepsAsync(code: string) {
  return await storage.getPathwayWithSteps(code.toUpperCase());
}
