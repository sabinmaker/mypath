import { Component, type ReactNode } from 'react';

/** Si una pantalla falla, solo falla ella: la partida sigue viva y se puede guardar o ir a otra parte. */
export class Red extends Component<{ children: ReactNode; lugar: string; alVolver?: (() => void) | undefined }, { rota: boolean }> {
  override state = { rota: false };
  static getDerivedStateFromError = () => ({ rota: true });
  // Al cambiar de sitio se vuelve a intentar.
  override componentDidUpdate(antes: { lugar: string }) { if (this.state.rota && antes.lugar !== this.props.lugar) this.setState({ rota: false }); }
  override render() {
    if (!this.state.rota) return this.props.children;
    return (
      <section role="alert">
        <h2>No se ha podido mostrar esta pantalla</h2>
        <p>Tu partida está bien y puedes guardarla. Prueba con otro apartado; si vuelve a pasar, envejece un año.</p>
        <div className="acciones">
          {this.props.alVolver && <button className="boton principal" onClick={this.props.alVolver}>Volver a este año</button>}
          <button className="boton" onClick={() => this.setState({ rota: false })}>Intentarlo de nuevo</button>
        </div>
      </section>
    );
  }
}
