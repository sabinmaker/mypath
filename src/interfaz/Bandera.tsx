/** La bandera de un país. Es un adorno: el nombre siempre va escrito al lado. */
export const Bandera = ({ pais }: { pais: string }) => <img className="bandera" src={`./banderas/${pais}.svg`} alt="" width={24} height={16} loading="lazy" />;
