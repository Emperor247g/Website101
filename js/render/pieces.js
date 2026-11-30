import * as THREE from '../../vendor/three.module.js';
import { isKing, pieceColor, WHITE } from '../engine.js';
import { createCircleTexture, createCrownShape } from './utils.js';

const PIECE_RADIUS = 0.36;
const PIECE_HEIGHT = 0.176;

function createDiscGeometry() {
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.292, 0),
    new THREE.Vector2(0.326, 0.007),
    new THREE.Vector2(0.348, 0.024),
    new THREE.Vector2(0.359, 0.052),
    new THREE.Vector2(0.36, 0.09),
    new THREE.Vector2(0.354, 0.124),
    new THREE.Vector2(0.336, 0.15),
    new THREE.Vector2(0.302, 0.166),
    new THREE.Vector2(0.258, 0.174),
    new THREE.Vector2(0.205, 0.176),
    new THREE.Vector2(0, 0.176),
  ];
  return new THREE.LatheGeometry(profile, 80);
}

function createCrownGroup(materials, dark = false) {
  const group = new THREE.Group();
  group.name = 'red-crown';
  const crownMaterial = dark ? materials.crownDark : materials.crown;
  const peakMaterial = dark ? materials.crownDarkHighlight : materials.crownHighlight;
  const jewelMaterial = dark ? materials.jewelDark : materials.jewel;

  const geometry = new THREE.ExtrudeGeometry(createCrownShape(), {
    depth: 0.04,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    curveSegments: 10,
    steps: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();

  const crown = new THREE.Mesh(geometry, crownMaterial);
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  // Raised band across the front, with small beads set into it.
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.014, 0.012), crownMaterial);
  band.position.set(0, 0.02, 0.094);
  band.castShadow = true;
  group.add(band);

  const beadGeometry = new THREE.SphereGeometry(0.0085, 10, 8);
  for (const x of [-0.16, -0.08, 0.08, 0.16]) {
    const bead = new THREE.Mesh(beadGeometry, peakMaterial);
    bead.position.set(x, 0.027, 0.102);
    bead.castShadow = true;
    group.add(bead);
  }

  // Faceted center stone with a small glint, plus two smaller side stones.
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.019, 0), jewelMaterial);
  jewel.scale.set(1, 0.78, 0.55);
  jewel.position.set(0, 0.044, 0.086);
  jewel.rotation.z = Math.PI / 4;
  jewel.castShadow = true;
  group.add(jewel);

  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 6), peakMaterial);
  glint.position.set(-0.004, 0.05, 0.096);
  group.add(glint);

  const sideStoneGeometry = new THREE.OctahedronGeometry(0.009, 0);
  for (const x of [-0.128, 0.128]) {
    const stone = new THREE.Mesh(sideStoneGeometry, jewelMaterial);
    stone.scale.set(1, 0.8, 0.5);
    stone.position.set(x, 0.036, 0.08);
    stone.rotation.z = Math.PI / 4;
    group.add(stone);
  }

  // Rounded bases and sharpened finials give each crown point more depth.
  const tipBaseGeometry = new THREE.SphereGeometry(0.012, 12, 8);
  const finialGeometry = new THREE.ConeGeometry(0.012, 0.032, 10);
  const peaks = [
    [-0.228, 0.012],
    [-0.078, 0.108],
    [0, 0.155],
    [0.078, 0.108],
    [0.228, 0.012],
  ];
  for (const [x, y] of peaks) {
    const base = new THREE.Mesh(tipBaseGeometry, peakMaterial);
    base.position.set(x, 0.045, -y);
    base.castShadow = true;
    group.add(base);

    const finial = new THREE.Mesh(finialGeometry, peakMaterial);
    finial.position.set(x, 0.061, -y);
    finial.castShadow = true;
    group.add(finial);
  }

  group.position.y = PIECE_HEIGHT + 0.002;
  return group;
}

export function createPieceAssets(renderer) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const discGeometry = createDiscGeometry();
  const shadowTexture = createCircleTexture('rgba(0,0,0,.9)', 'rgba(0,0,0,0)');
  shadowTexture.anisotropy = anisotropy;

  const whiteMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf1e9dd,
    roughness: 0.17,
    metalness: 0.015,
    clearcoat: 1,
    clearcoatRoughness: 0.055,
    envMapIntensity: 1.25,
  });
  const blackMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x171311,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.7,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.9,
  });

  const whiteGrooveMaterial = new THREE.MeshStandardMaterial({
    color: 0x8d8172,
    roughness: 0.64,
    metalness: 0.05,
    envMapIntensity: 0.25,
  });
  const blackGrooveMaterial = new THREE.MeshStandardMaterial({
    color: 0x15161a,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.12,
  });

  const crownMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd92438,
    roughness: 0.18,
    metalness: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    emissive: 0x5e0710,
    emissiveIntensity: 0.38,
    envMapIntensity: 1.5,
  });
  const crownHighlightMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xff5966,
    roughness: 0.14,
    metalness: 0.65,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    emissive: 0x7a0b18,
    emissiveIntensity: 0.32,
    envMapIntensity: 1.6,
  });
  const jewelMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd0a456,
    roughness: 0.18,
    metalness: 0.95,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.5,
  });

  // Bright golden-yellow crown for the black pieces. The glow is crown-only;
  // the piece itself keeps the original near-black material.
  const crownDarkMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffd400,
    roughness: 0.04,
    metalness: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.015,
    emissive: 0xffc21a,
    emissiveIntensity: 0.7,
    envMapIntensity: 2.7,
  });
  const crownDarkHighlightMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xfff0a0,
    roughness: 0.03,
    metalness: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.012,
    emissive: 0xffd45c,
    emissiveIntensity: 0.6,
    envMapIntensity: 2.8,
  });
  const jewelDarkMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffd400,
    roughness: 0.04,
    metalness: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.015,
    emissive: 0xffb800,
    emissiveIntensity: 0.65,
    envMapIntensity: 2.7,
  });

  const ringGeometries = [0.075, 0.132, 0.185].map(
    (radius) => new THREE.RingGeometry(radius, radius + 0.011, 72),
  );
  for (const geometry of ringGeometries) geometry.rotateX(-Math.PI / 2);

  const shadowGeometry = new THREE.PlaneGeometry(0.91, 0.91);
  shadowGeometry.rotateX(-Math.PI / 2);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    color: 0x000000,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    toneMapped: false,
  });

  return {
    discGeometry,
    ringGeometries,
    shadowGeometry,
    shadowMaterial,
    materials: {
      white: whiteMaterial,
      black: blackMaterial,
      whiteGroove: whiteGrooveMaterial,
      blackGroove: blackGrooveMaterial,
      crown: crownMaterial,
      crownHighlight: crownHighlightMaterial,
      jewel: jewelMaterial,
      crownDark: crownDarkMaterial,
      crownDarkHighlight: crownDarkHighlightMaterial,
      jewelDark: jewelDarkMaterial,
    },
  };
}

export function createPieceVisual(assets, index, piece) {
  const color = pieceColor(piece);
  const white = color === WHITE;
  const king = isKing(piece);
  const group = new THREE.Group();
  group.userData.type = 'piece';

  const disc = new THREE.Mesh(
    assets.discGeometry,
    white ? assets.materials.white : assets.materials.black,
  );
  disc.castShadow = true;
  disc.receiveShadow = true;
  disc.userData.cell = index;
  disc.userData.type = 'piece';
  group.add(disc);

  const grooveMaterial = white ? assets.materials.whiteGroove : assets.materials.blackGroove;
  for (const ringGeometry of assets.ringGeometries) {
    const ring = new THREE.Mesh(ringGeometry, grooveMaterial);
    ring.position.y = PIECE_HEIGHT + 0.0007;
    ring.receiveShadow = true;
    group.add(ring);
  }

  const crown = createCrownGroup(assets.materials, !white);
  crown.visible = king;
  crown.scale.setScalar(king ? 1 : 0.001);
  group.add(crown);

  const shadow = new THREE.Mesh(assets.shadowGeometry, assets.shadowMaterial);
  shadow.renderOrder = 1;

  return {
    group,
    disc,
    crown,
    shadow,
    cell: index,
    color,
    lift: 0,
    liftTarget: 0,
    arcOffset: 0,
    scale: 1,
    offsetX: 0,
    offsetZ: 0,
  };
}

export function setCrownVisible(handle, visible, scale = null) {
  handle.crown.visible = visible;
  handle.crown.scale.setScalar(scale === null ? (visible ? 1 : 0.001) : scale);
}

export const pieceMetrics = {
  radius: PIECE_RADIUS,
  height: PIECE_HEIGHT,
};
