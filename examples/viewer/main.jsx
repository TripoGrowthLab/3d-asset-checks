import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Box, RefreshCw, FileUp, Check, AlertTriangle, RotateCcw, Scan, MousePointer2 } from 'lucide-react';
import { inspectGlb } from '../../packages/glb-load-check/src/index.js';
import sample from '../../packages/glb-load-check/fixtures/scooter.glb?url';
import missing from '../../packages/glb-load-check/fixtures/missing.glb?url';
import './style.css';

function Stage({ asset, reset, wire, ready }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room, .04);
    scene.environment = environment.texture;
    scene.environmentIntensity = .65;
    generator.dispose();
    room.dispose();
    return () => { scene.environment = null; environment.dispose(); };
  }, [gl, scene]);

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    camera.position.set(-4.25, 1.65, -4.55);
    orbit.target.set(0, .05, 0);
    orbit.enablePan = false;
    orbit.minDistance = 1.7;
    orbit.maxDistance = 10;
    orbit.maxPolarAngle = Math.PI * .52;
    orbit.addEventListener('change', invalidate);
    orbit.update();
    invalidate();
    return () => orbit.dispose();
  }, [camera, gl, reset, invalidate, asset]);
  useEffect(() => {
    if (!asset) return;
    asset.scene.traverse(o => {
      if (!o.isMesh) return;
      const materials = Array.isArray(o.material) ? o.material : [o.material];
      materials.forEach(material => { material.wireframe = wire; });
    });
    invalidate();
    ready(true);
  }, [asset, wire, ready, invalidate]);

  return <>
    <hemisphereLight args={['#ffffff', '#bba48a', 1.1]} />
    <directionalLight position={[-4, 7, -2]} intensity={2.1} castShadow
      shadow-mapSize={[2048, 2048]} shadow-bias={-.00035}
      shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2}/>
    {asset && <group scale={asset.factor} position={asset.offset}>
      <primitive object={asset.scene} />
    </group>}
    {asset && <mesh position={[0, asset.floor - .003, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} /><shadowMaterial transparent opacity={.17} />
    </mesh>}
  </>;
}

function free(object) {
  if (!object) return;
  const seen = new Set();
  object.traverse(child => {
    child.geometry?.dispose();
    for (const material of [child.material].flat().filter(Boolean)) {
      if (seen.has(material)) continue;
      seen.add(material);
      Object.values(material).forEach(v => { if (v?.isTexture) v.dispose(); });
      material.dispose();
    }
  });
}

async function loadModel(buffer) {
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(url => {
    if (!url.startsWith('blob:') && !url.startsWith('data:'))
      throw new Error('External resources are disabled in this viewer.');
    return url;
  });
  const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(buffer, '');
  scene.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const box = new THREE.Box3().setFromObject(scene);
  const extent = box.getSize(new THREE.Vector3());
  const longest = Math.max(...extent.toArray());
  if (!(longest > 0 && Number.isFinite(longest))) {
    free(scene);
    throw new Error('The model has empty or invalid bounds.');
  }
  const factor = 2.65 / longest;
  const offset = box.getCenter(new THREE.Vector3()).multiplyScalar(-factor);
  return { scene, factor, offset: offset.toArray(), floor: -extent.y * factor / 2 };
}

function App() {
  const [copied, setCopied] = useState(false);
  const [report, setReport] = useState(null);
  const [asset, setAsset] = useState(null);
  const [label, setLabel] = useState('scooter.glb');
  const [wire, setWire] = useState(false);
  const [reset, setReset] = useState(0);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const request = useRef(0);
  const fileInput = useRef();
  async function openFile(input, name) {
    const token = ++request.current;
    setAsset(null); setReady(false); setReport(null); setError(''); setWire(false);
    setLabel(name);
    try {
      if (input instanceof File && input.size > 64 * 1024 * 1024)
        throw new Error('Choose a GLB under 64 MiB.');
      const buffer = await (input instanceof File ? input : await fetch(input)).arrayBuffer();
      if (token !== request.current) return;
      const info = inspectGlb(buffer);
      setReport(info);
      if (!info.ok) throw new Error(info.problems.some(p => p.code === 'external-image')
        ? 'The base color image is external. Embed textures when exporting your GLB.'
        : 'Fix the reported issues and export again.');
      if (info.decoders.some(d => d !== 'MeshoptDecoder'))
        throw new Error('This viewer ships with Meshopt. Use the indicated decoder in your app.');
      const model = await loadModel(buffer);
      if (token !== request.current) { free(model.scene); return; }
      setAsset(model);
    } catch (err) { if (token === request.current) setError(err.message); }
  }
  useEffect(() => { openFile(sample, 'scooter.glb'); }, []);
  useEffect(() => () => free(asset?.scene), [asset]);
  const maps = report?.materials.filter(m => m.used) ?? [];
  const metrics = [['Triangles', report?.triangles?.toLocaleString('en-US')], ['Images', report?.images],
    ['Decoder', report ? report.decoders.map(n => n.replace('Decoder', '')).join(', ') || 'None' : null]];
  return <main>
    <header>
      <div className="mark"><Box size={24} strokeWidth={1.65}/> Mesh check</div>
      <label className="upload" onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.current.click(); }
      }} tabIndex={0} role="button">
        <FileUp size={17} /> Open GLB
        <input type="file" hidden accept=".glb" ref={fileInput} onChange={e => {
          const f = e.target.files[0];
          if (f) openFile(f, f.name);
          e.target.value = '';
        }} />
      </label>
    </header>
    <section className="workspace">
      <div className="studio" onDragOver={e => e.preventDefault()} onDrop={e => {
        e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) openFile(f, f.name);
      }}>
        <div className="legend"><span>01</span> / Model preview</div>
        <div className="viewport">
          <Canvas shadows frameloop="demand" camera={{ fov: 33, near: .01, far: 100 }}
            dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
            <Stage asset={asset} wire={wire} reset={reset} ready={setReady}/>
          </Canvas>
        </div>
        {error && <article><AlertTriangle size={30}/><h2>Preview paused</h2><p>{error}</p>
          <button onClick={() => openFile(sample, 'scooter.glb')}>Load sample</button></article>}
        <footer>
          <span><MousePointer2 size={14} /> Drag to orbit</span>
          <div>
            <button disabled={!ready} className={wire ? 'active' : ''} onClick={() => setWire(!wire)}
              aria-pressed={wire}><Scan size={16}/> {wire ? 'Shaded' : 'Wireframe'}</button>
            <button disabled={!ready} aria-label="Reset view" onClick={() => setReset(reset+1)}><RotateCcw size={16}/></button>
          </div>
        </footer>
      </div>
      <aside>
        <div className="eyebrow">GLB / 2.0</div>
        <h1 title={label}>{label}</h1>
        <div className={'status ' + (error ? 'bad' : '')} role="status">
          {error ? <AlertTriangle size={15}/> : ready ? <Check size={15}/> : <RefreshCw size={15}/>}
          {error ? 'Needs attention' : ready ? 'Loaded in Three.js' : 'Opening model'}
        </div>
        <ul>{metrics.map(([key, value]) => <li key={key}><span>{key}</span><b>{value ?? '—'}</b></li>)}</ul>
        <h2>{error ? 'Issues' : 'Texture maps'}</h2>
        {error ? <p className="issue">{[...new Set(report?.problems.map(p => p.code))].join(' · ') || error}</p> :
        <ul>{[['baseColor', 'Base color'], ['normal','Normal'], ['metallicRoughness','Metallic + roughness']].map(([key, name]) =>
          <li key={key}>{name}{maps.length && maps.every(m => m.maps[key]) ? <Check size={17} color="#177254"/> : '—'}</li>)}</ul>}
        <div className="footnote">
          <p>Files stay in this tab. Try an example or drop a model on the stage.</p>
          <div className="demos"><button onClick={() => openFile(sample, 'scooter.glb')}>Scooter</button>
          <button onClick={() => openFile(missing, 'missing.glb')}>Missing image</button></div>
        </div>
      </aside>
    </section>
    <div className="connection">
      <small>React Three Fiber &nbsp; / &nbsp; Tripo Studio MCP sample</small>
      <details>
        <summary>Create another model</summary>
        <p>To connect a compatible agent, copy this setup request. Confirm credits separately before generating.</p>
        <p className="prompt">Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.</p>
        <div className="demos">
          <button onClick={async () => {
            try { await navigator.clipboard.writeText("Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available."); setCopied(true); }
            catch { window.getSelection()?.selectAllChildren(document.querySelector('.prompt')); }
          }}>{copied ? 'Copied' : 'Copy setup request'}</button>
          <a href="https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=m21_viewer_guide_v1" target="_blank" rel="noreferrer">Setup guide ↗</a>
        </div>
      </details>
    </div>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
