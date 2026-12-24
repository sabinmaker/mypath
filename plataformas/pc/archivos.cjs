const fs = require('node:fs/promises');
const path = require('node:path');

/** Partidas en archivos. Nunca deja un guardado a medias. */
function crearArchivos(carpeta) {
  const ruta = (espacio, final = '') => {
    if (espacio !== 1 && espacio !== 2) throw new Error('Espacio de guardado no válido');
    return path.join(carpeta, `partida-${espacio}.json${final}`);
  };
  const leer = async (archivo) => {
    try {
      return await fs.readFile(archivo, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  };

  return {
    leer: async (espacio) => leer(ruta(espacio)),
    leerCopia: async (espacio) => leer(ruta(espacio, '.anterior')),

    async escribir(espacio, texto) {
      if (typeof texto !== 'string') throw new Error('Partida no válida');
      const final = ruta(espacio);
      const temporal = ruta(espacio, '.nuevo');
      await fs.mkdir(carpeta, { recursive: true });
      const archivo = await fs.open(temporal, 'w');
      try {
        await archivo.writeFile(texto, 'utf8');
        await archivo.sync();
      } finally {
        await archivo.close();
      }
      if ((await leer(temporal)) !== texto) throw new Error('El disco no ha escrito bien la partida');
      if ((await leer(final)) !== null) await fs.copyFile(final, ruta(espacio, '.anterior'));
      await fs.rename(temporal, final); // Sustitución de una sola vez.
    },

    /** La copia anterior se va primero: si algo falla a medias, queda la partida buena. */
    async borrar(espacio) {
      for (const final of ['.nuevo', '.anterior', '']) await fs.rm(ruta(espacio, final), { force: true });
    },
  };
}

module.exports = { crearArchivos };
