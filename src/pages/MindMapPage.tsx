import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FitToWidth from '../components/FitToWidth';
import Icon from '../components/Icon';
import MapGrid, { gridMinWidth, mapHues } from '../components/MapGrid';
import NodeModal from '../components/NodeModal';
import Page from '../components/Page';
import { findPath, getMindMap, gridsOf, mindmaps } from '../data';
import { rememberMap } from '../lastMap';
import { loadReads, markRead } from '../reads';
import NotFound from './NotFound';

export default function MindMapPage() {
  const { mapId = '', nodeId } = useParams();
  const navigate = useNavigate();
  const map = getMindMap(mapId);
  const path = map && nodeId ? findPath(map.nodes, nodeId) : undefined;
  const selected = path?.at(-1);
  const minWidth = useMemo(() => (map ? Math.max(...gridsOf(map).map(gridMinWidth)) : 0), [map]);
  const hues = useMemo(() => (map ? mapHues(map) : new Map<string, string>()), [map]);
  const [reads, setReads] = useState(loadReads);
  const counted = useRef<string>();
  const keyOf = (id: string) => `${mapId}/${id}`;
  const openKey = selected && keyOf(selected.id);

  const open = (id: string) => navigate(`/map/${mapId}/${id}`);
  const close = () => navigate(`/map/${mapId}`);

  useEffect(() => {
    if (map) rememberMap(map.id);
  }, [map]);

  // Count each opening of a topic. In development StrictMode runs this twice when the page
  // loads with a topic open; the ref keeps that one opening from counting twice.
  useEffect(() => {
    if (openKey === counted.current) return;
    counted.current = openKey;
    if (openKey) setReads(markRead(openKey));
  }, [openKey]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate(`/map/${mapId}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, mapId, navigate]);

  if (!map || (nodeId && !selected)) return <NotFound />;

  const index = mindmaps.indexOf(map);
  const prev = mindmaps[index - 1];
  const next = mindmaps[index + 1];
  const domainMaps = mindmaps.filter((m) => m.domain === map.domain);

  return (
    <Page className="map-page">
      <header className="map-toolbar">
        <Link to="/" className="icon-btn" aria-label="All mind maps" title="All mind maps">
          <Icon name="back" />
        </Link>
        <span className="toolbar-divider" aria-hidden="true" />
        <div className="map-heading">
          <span className="map-eyebrow">
            Domain {map.domain} · Map {domainMaps.indexOf(map) + 1} of {domainMaps.length}
          </span>
          <h1>{map.title}</h1>
        </div>
        <ul className="legend">
          <li>
            <span className="legend-mark exam">★</span> Exam key
          </li>
          <li>
            <span className="legend-mark">
              <Icon name="external" size={13} />
            </span>{' '}
            Own mind map
          </li>
          <li>
            <span className="legend-mark">✓</span> Read
          </li>
        </ul>
        <nav className="map-pager" aria-label="Other mind maps">
          {prev && (
            <Link to={`/map/${prev.id}`} className="icon-btn" aria-label={prev.title} title={prev.title}>
              <Icon name="prev" />
            </Link>
          )}
          {next && (
            <Link to={`/map/${next.id}`} className="icon-btn" aria-label={next.title} title={next.title}>
              <Icon name="next" />
            </Link>
          )}
        </nav>
      </header>

      <div className="map-body">
        <FitToWidth minWidth={minWidth}>
          {gridsOf(map).map((nodes) => (
            <MapGrid
              key={nodes[0]?.id}
              nodes={nodes}
              sectionHeader={map.layout === 'stacked'}
              selectedId={selected?.id}
              timesRead={(id) => reads[keyOf(id)] ?? 0}
              onSelect={open}
            />
          ))}
        </FitToWidth>
      </div>

      <NodeModal
        node={selected}
        context={path?.slice(0, -1).map((n) => n.title).join(' › ')}
        hue={selected && hues.get(selected.id)}
        timesRead={openKey ? reads[openKey] ?? 0 : 0}
        onClose={close}
      />
    </Page>
  );
}
