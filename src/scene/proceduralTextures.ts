import * as THREE from 'three';

let cachedTextures: {
  castIronBump: THREE.CanvasTexture;
  brushedSteelMap: THREE.CanvasTexture;
  nameplateMap: THREE.CanvasTexture;
  dcNameplateMap: THREE.CanvasTexture;
  terminalLabelMap: THREE.CanvasTexture;
  dcTerminalLabelMap: THREE.CanvasTexture;
} | null = null;

function createCastIronBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic pseudo-random sand-cast grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(110 + rand() * 48);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

function createBrushedSteelTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c8d0dc';
  ctx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const lum = Math.floor(175 + rand() * 55);
    ctx.fillStyle = `rgb(${lum},${lum + 2},${lum + 6})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Brushed dark aluminum plate background
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Laser-etched border
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);

  // Header band
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(18, 18, 476, 44);
  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('3~ SQUIRREL-CAGE INDUCTION MOTOR', 28, 48);

  // Spec grid
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 18px monospace';
  ctx.fillText('TYPE: IE3-160M-4P      IEC 60034-1', 28, 94);
  ctx.fillText('VOLT: 400V Δ / 690V Y   FREQ: 50/60 Hz', 28, 126);
  ctx.fillText('POWER: 15.0 kW          SPEED: 1460 RPM', 28, 158);
  ctx.fillText('INS. CL: F              ENCL: IP55 TEFC', 28, 190);

  // Cyan accent badge & CE mark
  ctx.fillStyle = '#d9ab73';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('COS φ 0.87   EFF 92.1%', 28, 224);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('CE', 444, 226);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createTerminalLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181825';
  ctx.fillRect(0, 0, 256, 192);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 184);

  const labelsTop = ['W2', 'U2', 'V2'];
  const labelsBot = ['U1', 'V1', 'W1'];
  const colors = ['#d15847', '#d9a441', '#5282cc'];
  const xs = [48, 128, 208];

  ctx.textAlign = 'center';
  ctx.font = 'bold 20px monospace';

  xs.forEach((x, idx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(labelsTop[idx], x, 30);
    ctx.fillStyle = colors[idx];
    ctx.fillText(labelsBot[idx], x, 174);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDcNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(18, 18, 476, 44);
  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SHUNT WOUND DC MOTOR', 28, 48);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 18px monospace';
  ctx.fillText('FRAME: IEC 160-4P      IEC 60034', 28, 94);
  ctx.fillText('ARM: 220V DC  58A     FLD: 220V 2.4A', 28, 126);
  ctx.fillText('POWER: 12.0 kW        SPEED: 1500 RPM', 28, 158);
  ctx.fillText('INS. CL: F            ENCL: IP23 / IC06', 28, 190);

  ctx.fillStyle = '#d9ab73';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('COMMUTATION: INTERPOLE', 28, 224);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('CE', 444, 226);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createDcTerminalLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181825';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 184);

  ctx.textAlign = 'center';
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#d9ab73';
  ctx.fillText('A1', 72, 34);
  ctx.fillText('A2', 72, 172);
  ctx.fillStyle = '#6995db';
  ctx.fillText('F1', 184, 34);
  ctx.fillText('F2', 184, 172);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function getProceduralTextures() {
  if (!cachedTextures) {
    cachedTextures = {
      castIronBump: createCastIronBumpTexture(),
      brushedSteelMap: createBrushedSteelTexture(),
      nameplateMap: createNameplateTexture(),
      dcNameplateMap: createDcNameplateTexture(),
      terminalLabelMap: createTerminalLabelTexture(),
      dcTerminalLabelMap: createDcTerminalLabelTexture(),
    };
  }
  return cachedTextures;
}
