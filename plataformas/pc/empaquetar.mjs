import { packager } from '@electron/packager';

const [carpeta] = await packager({
  dir: '.', out: process.argv[2] ?? 'programa', name: 'MyPath', platform: 'win32', arch: 'x64',
  overwrite: true, asar: true, icon: 'plataformas/pc/icono.ico',
  // React y las fuentes ya van dentro de `dist`: solo se incluye lo imprescindible.
  ignore: (ruta) => ruta !== '' && !/^\/(package\.json$|dist(\/|$)|plataformas$|plataformas\/pc(\/|$))/.test(ruta),
});
console.log(`Programa creado en ${carpeta}`);
