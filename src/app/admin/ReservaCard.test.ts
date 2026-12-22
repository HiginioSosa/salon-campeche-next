import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import ReservaCard, { type ReservaVista } from './ReservaCard'

vi.mock('./actions', () => ({}))

const reserva: ReservaVista = {
  id: 'r1',
  fecha: '2027-03-01',
  estado: 'EN_ESPERA',
  clienteNombre: 'Ana López',
  clienteTelefono: '5512345678',
  clienteEmail: null,
  tipoEvento: 'Boda',
  numInvitados: null,
  espacio: null,
  mensajeCliente: null,
  anticipoMonto: null,
  expiraEn: null,
}

const expiraMostrado = (expiraEn: string) =>
  renderToStaticMarkup(
    createElement(ReservaCard, { r: { ...reserva, expiraEn } })
  ).match(/Expira: ([\d/]+)/)?.[1]

// El servidor corre en UTC y el navegador en la zona del usuario. Si el texto
// depende de esa zona, React descarta el HTML del servidor al hidratar.
describe('ReservaCard: fecha de expiración', () => {
  it.each([
    ['2027-01-02T03:04:05.678Z', '1/1/2027'],
    ['2027-01-02T05:59:59.999Z', '1/1/2027'],
    ['2027-01-02T06:00:00.000Z', '2/1/2027'],
    ['2027-01-02T23:59:59.999Z', '2/1/2027'],
  ])('%s se muestra como %s, el día en la Ciudad de México', (iso, dia) => {
    expect(expiraMostrado(iso)).toBe(dia)
  })
})
