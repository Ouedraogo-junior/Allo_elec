import { forwardRef } from 'react'
import type { Client } from '@/api/clients'
import type { Boutique } from '@/contexts/BoutiqueContext'
import { formatMontant, formatDate } from '@/utils/format'

interface Paiement {
  montant: number
  mode: 'especes' | 'mobile_money'
  date: string
  vente?: {
    numero_facture: string
    total_net: number
    solde_restant: number
  }
}

interface Props {
  client: Client
  boutique: Boutique
  paiement: Paiement
  logoBase64?: string | null
}

// ─── Utilitaires ──────────────────────────────────────────────────────────────

function numberToWords(n: number): string {
  const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']

  if (n === 0) return 'zéro'

  function below1000(num: number): string {
    if (num === 0) return ''
    if (num < 20) return units[num]
    if (num < 100) {
      const t = Math.floor(num / 10)
      const u = num % 10
      if (t === 7) return 'soixante-' + units[10 + u]
      if (t === 9) return 'quatre-vingt-' + (u === 0 ? '' : units[u])
      return tens[t] + (u === 1 && t !== 8 ? '-et-un' : u > 0 ? '-' + units[u] : (t === 8 ? 's' : ''))
    }
    const h = Math.floor(num / 100)
    const rest = num % 100
    return (h === 1 ? 'cent' : units[h] + ' cent') + (rest === 0 && h > 1 ? 's' : rest > 0 ? ' ' + below1000(rest) : '')
  }

  let result = ''
  const millions  = Math.floor(n / 1_000_000)
  const thousands = Math.floor((n % 1_000_000) / 1000)
  const remainder = n % 1000

  if (millions  > 0) result += (millions  === 1 ? 'un million'  : below1000(millions)  + ' millions')  + ' '
  if (thousands > 0) result += (thousands === 1 ? 'mille'       : below1000(thousands) + ' mille')      + ' '
  if (remainder > 0) result += below1000(remainder)

  return result.trim().replace(/\s+/g, ' ')
}

// ─── Styles helper ────────────────────────────────────────────────────────────

const thStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  border: '1px solid #000',
  padding: '2px 4px',
  textAlign: 'center',
  fontWeight: 'bold',
  fontSize: '10px',
  backgroundColor: '#f3f4f6',
  ...extra,
})

const tdStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  border: '1px solid #aaa',
  padding: '2px 4px',
  fontSize: '9px',
  height: '7mm',
  ...extra,
})

// ─── Composant ────────────────────────────────────────────────────────────────

const MODE_LABELS: Record<string, string> = {
  especes:      'Espèces',
  mobile_money: 'Mobile Money',
}

const RecuPaiementImprimable = forwardRef<HTMLDivElement, Props>(
  ({ client, boutique, paiement, logoBase64 }, ref) => {
    const nouveauSolde = (paiement.vente?.solde_restant ?? 0) - paiement.montant
    const isRegle      = nouveauSolde <= 0

    const montantLettre = numberToWords(Math.round(paiement.montant))
    const montantLettreCapitalized = montantLettre.charAt(0).toUpperCase() + montantLettre.slice(1) + ' FCFA'

    return (
      <div
        ref={ref}
        id="recu-paiement-print"
        style={{
          width: '148mm',
          minHeight: '210mm',
          fontFamily: 'Arial, sans-serif',
          fontSize: '10px',
          color: '#000',
          backgroundColor: '#fff',
          boxSizing: 'border-box',
          padding: '5mm 6mm',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ── En-tête ── */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '3mm',
          borderBottom: '2px solid #000',
          paddingBottom: '3mm',
          gap: '4mm',
        }}>
          {/* Logo gauche */}
          <div style={{ width: '20mm', flexShrink: 0 }}>
            {logoBase64 ? (
              <img src={logoBase64} alt="Logo" style={{ width: '20mm', height: '20mm', objectFit: 'contain' }} />
            ) : (
              <div style={{
                width: '20mm', height: '20mm', border: '1px solid #ccc',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '8px', color: '#aaa',
              }}>Logo</div>
            )}
          </div>

          {/* Infos boutique droite + statut */}
          <div style={{ textAlign: 'right', flex: 1 }}>
            <div style={{ fontSize: '15px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
              {boutique.nom.toUpperCase()}
            </div>
            {boutique.adresse   && <div style={{ fontSize: '9px', marginTop: '1mm' }}>{boutique.adresse}</div>}
            {boutique.telephone && <div style={{ fontSize: '9px' }}>Tél : {boutique.telephone}</div>}
            {boutique.ncc       && <div style={{ fontSize: '9px' }}>NCC : {boutique.ncc}</div>}
            {boutique.slogan    && <div style={{ fontSize: '9px', fontStyle: 'italic', marginTop: '1mm' }}>{boutique.slogan}</div>}

            <div style={{ marginTop: '2mm', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px' }}>
              <span style={{
                padding: '1px 7px',
                border: `1.5px solid ${isRegle ? '#16a34a' : '#dc2626'}`,
                color: isRegle ? '#16a34a' : '#dc2626',
                fontWeight: 'bold',
                fontSize: '10px',
                borderRadius: '3px',
                textTransform: 'uppercase',
              }}>
                {isRegle ? 'Soldé' : 'Partiel'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Titre ── */}
        <div style={{
          textAlign: 'center',
          borderBottom: '1px solid #000',
          paddingBottom: '2mm',
          marginBottom: '3mm',
        }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '2px' }}>
            REÇU DE PAIEMENT
          </div>
          <div style={{ fontSize: '9px', color: '#555', marginTop: '0.5mm' }}>
            {paiement.vente?.numero_facture ?? '—'}
          </div>
        </div>

        {/* ── Infos client ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5mm', fontSize: '10px' }}>
          <div>
            Client :{' '}
            <strong>{[client.prenom, client.nom].filter(Boolean).join(' ')}</strong>
          </div>
          <div>Date : <strong>{formatDate(paiement.date)}</strong></div>
        </div>
        {client.telephone && (
          <div style={{ marginBottom: '3mm', fontSize: '10px' }}>
            Tél : <strong>{client.telephone}</strong>
          </div>
        )}

        {/* ── Tableau paiement ── */}
        <div style={{ flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
            <thead>
              <tr>
                <th style={thStyle({})}>Facture</th>
                <th style={thStyle({})}>Montant facture</th>
                <th style={thStyle({})}>Mode</th>
                <th style={thStyle({})}>Montant versé</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={tdStyle({ textAlign: 'center' })}>{paiement.vente?.numero_facture ?? '—'}</td>
                <td style={tdStyle({ textAlign: 'right' })}>{formatMontant(paiement.vente?.total_net ?? 0)}</td>
                <td style={tdStyle({ textAlign: 'center' })}>{MODE_LABELS[paiement.mode]}</td>
                <td style={tdStyle({ textAlign: 'right', fontWeight: 'bold' })}>{formatMontant(paiement.montant)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ── Pied : bloc gauche (montant en lettres) + bloc droit (soldes) ── */}
        <div style={{
          display: 'flex',
          border: '1px solid #000',
          marginTop: '0',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
        }}>
          {/* Gauche : nom boutique + montant en lettres */}
          <div style={{
            flex: 1,
            padding: '3mm 4mm',
            borderRight: '1px solid #000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '2mm',
          }}>
            <div style={{ fontWeight: 'bold', fontSize: '11px' }}>
              {boutique.nom.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '8px', fontStyle: 'italic', textDecoration: 'underline', marginBottom: '1mm' }}>
                Reçu la somme de :
              </div>
              <div style={{ fontSize: '8px', color: '#444' }}>
                {montantLettreCapitalized}
              </div>
            </div>
          </div>

          {/* Droite : soldes structurés */}
          <div style={{ width: '55mm', fontSize: '9px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
              <span style={{ color: '#555' }}>Ancien solde</span>
              <span style={{ fontWeight: 'bold', color: '#dc2626' }}>{formatMontant(paiement.vente?.solde_restant ?? 0)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
              <span style={{ color: '#555' }}>Montant versé</span>
              <span style={{ fontWeight: 'bold', color: '#16a34a' }}>{formatMontant(paiement.montant)}</span>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '2.5mm 4mm',
              backgroundColor: isRegle ? '#f0fdf4' : '#fef2f2',
            }}>
              <span style={{ fontWeight: 'bold', fontSize: '10px' }}>NOUVEAU SOLDE</span>
              <span style={{ fontWeight: 'bold', fontSize: '10px', color: isRegle ? '#16a34a' : '#dc2626' }}>
                {formatMontant(Math.max(0, nouveauSolde))}
              </span>
            </div>
          </div>
        </div>

        {/* ── Mentions + signatures ── */}
        <div style={{
          fontSize: '9px',
          marginTop: '3mm',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
        }}>
          {boutique.mention_legale && (
            <div style={{ textAlign: 'center', fontStyle: 'italic', marginBottom: '1mm' }}>
              {boutique.mention_legale}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontStyle: 'italic' }}>
            <span>Le Caissier</span>
            <span>Le Client</span>
          </div>
        </div>

        {/* ── Bas de page ── */}
        <div style={{
          borderTop: '0.5px solid #e5e7eb',
          marginTop: '3mm',
          paddingTop: '2mm',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '8px',
          color: '#9ca3af',
          fontStyle: 'italic',
        }}>
          <span>{isRegle ? 'Dette entièrement réglée — Merci !' : 'Merci pour votre paiement !'}</span>
          <span>{paiement.vente?.numero_facture ?? '—'}</span>
        </div>
      </div>
    )
  }
)

RecuPaiementImprimable.displayName = 'RecuPaiementImprimable'
export default RecuPaiementImprimable