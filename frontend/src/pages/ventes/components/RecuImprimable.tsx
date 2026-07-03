import { forwardRef } from 'react'
import type { Vente } from '@/api/ventes'
import type { Boutique } from '@/contexts/BoutiqueContext'
import { formatDate } from '@/utils/format'

interface Props {
  vente: Vente
  boutique: Boutique
  logoBase64?: string | null
}

// ─── Utilitaires ──────────────────────────────────────────────────────────────

const fmt = (n: number) => n.toLocaleString('fr-FR')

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

// ─── Helper désignation ───────────────────────────────────────────────────────

/**
 * Construit le label complet d'une ligne de vente.
 *
 * - Sans variante (attributs null / vide) : "iPhone 16"
 * - Avec variante                         : "iPhone 12 · Couleur : Noir · Stockage : 128GB"
 */
function buildLabel(variante: {
  attributs: Record<string, string> | null
  produit?: { designation: string }
} | undefined): string {
  const designation = variante?.produit?.designation ?? ''
  const attributs   = variante?.attributs

  if (!attributs || Object.keys(attributs).length === 0) return designation

  const parts = Object.values(attributs).join('/')
  return `${designation} (${parts})`
}

// ─── Composant ────────────────────────────────────────────────────────────────

const RecuImprimable = forwardRef<HTMLDivElement, Props>(({ vente, boutique, logoBase64 }, ref) => {
  const totalEspeces = vente.paiements?.filter(p => p.mode === 'especes').reduce((s, p) => s + Number(p.montant), 0) ?? 0
  const totalMM      = vente.paiements?.filter(p => p.mode === 'mobile_money').reduce((s, p) => s + Number(p.montant), 0) ?? 0
  const totalCredit  = vente.paiements?.filter(p => p.mode === 'credit').reduce((s, p) => s + Number(p.montant), 0) ?? 0
  const lignes       = vente.details ?? []

  const solde = totalCredit > 0 ? totalCredit : vente.total_net
  const montantLettre = numberToWords(Math.round(solde))
  const montantLettreCapitalized = montantLettre.charAt(0).toUpperCase() + montantLettre.slice(1) + ' FCFA'

  const isRegle = totalCredit === 0

  return (
    <div
      ref={ref}
      id="recu-print"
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

        {/* Infos boutique droite + FACTURE + statut */}
        <div style={{ textAlign: 'right', flex: 1 }}>
          <div style={{ fontSize: '15px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
            {boutique.nom.toUpperCase()}
          </div>
          {boutique.adresse && (
            <div style={{ fontSize: '9px', marginTop: '1mm' }}>{boutique.adresse}</div>
          )}
          {boutique.telephone && (
            <div style={{ fontSize: '9px' }}>Tél : {boutique.telephone}</div>
          )}
          {boutique.ncc && (
            <div style={{ fontSize: '9px' }}>NCC : {boutique.ncc}</div>
          )}
          {boutique.slogan && (
            <div style={{ fontSize: '9px', fontStyle: 'italic', marginTop: '1mm' }}>{boutique.slogan}</div>
          )}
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
              {isRegle ? 'Payé' : 'Dette'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Titre FACTURE ── */}
      <div style={{
        textAlign: 'center',
        borderBottom: '1px solid #000',
        paddingBottom: '2mm',
        marginBottom: '2mm',
      }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '2px' }}>FACTURE</div>
        <div style={{ fontSize: '9px', color: '#555', marginTop: '0.5mm' }}>{vente.numero_facture}</div>
      </div>

      {/* ── Infos facture ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5mm', fontSize: '10px' }}>
        <div>
          Client :{' '}
          <span style={{ borderBottom: '1px solid #000', display: 'inline-block', minWidth: '50mm' }}>
            {vente.client ? [vente.client.prenom, vente.client.nom].filter(Boolean).join(' ') : 'Client anonyme'}
          </span>
        </div>
        <div>Date : <strong>{formatDate(vente.date_validation ?? vente.created_at)}</strong></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3mm', fontSize: '10px' }}>
        <div>Vendeur : <strong>{vente.vendeur?.prenom} {vente.vendeur?.nom}</strong></div>
        {vente.client?.telephone && (
          <div>Tél : <strong>{vente.client.telephone}</strong></div>
        )}
      </div>

      {/* ── Tableau articles ── */}
      <div style={{ flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
          <thead>
            <tr>
              <th style={thStyle({ width: '5mm' })}>N°</th>
              <th style={thStyle({ width: '22mm' })}>Référence</th>
              <th style={thStyle({})}>Désignation</th>
              <th style={thStyle({ width: '9mm' })}>Qté</th>
              <th style={thStyle({ width: '20mm' })}>P.Unit</th>
              <th style={thStyle({ width: '22mm' })}>Total TTC</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((d, i) => {
              const label     = buildLabel(d.variante)
              const reference = d.variante?.produit?.reference ?? '—'
              const total     = d.prix_applique * d.quantite - d.remise_montant
              return (
                <tr key={i}>
                  <td style={tdStyle({ textAlign: 'center' })}>{i + 1}</td>
                  <td style={tdStyle({ fontSize: '8px', color: '#555' })}>{reference}</td>
                  <td style={tdStyle({})}>{label}</td>
                  <td style={tdStyle({ textAlign: 'center' })}>{d.quantite}</td>
                  <td style={tdStyle({ textAlign: 'right' })}>{fmt(d.prix_applique)}</td>
                  <td style={tdStyle({ textAlign: 'right' })}>{fmt(total)}</td>
                </tr>
              )
            })}

            {/* Zone vide */}
            <tr>
              <td colSpan={6} style={{
                border: '1px solid #aaa',
                height: '20mm',
                verticalAlign: 'top',
                padding: '2px',
              }}>&nbsp;</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ── Pied : bloc gauche (montant lettre) + bloc droit (totaux) ── */}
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
              Arrêtée la présente facture à la somme de :
            </div>
            <div style={{ fontSize: '8px', color: '#444' }}>
              {montantLettreCapitalized}
            </div>
          </div>
        </div>

        {/* Droite : totaux structurés */}
        <div style={{ width: '55mm', fontSize: '9px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
            <span style={{ color: '#555' }}>Sous-total</span>
            <span style={{ fontWeight: 'bold' }}>{fmt(vente.total_brut)} FCFA</span>
          </div>
          {vente.total_remise > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
              <span style={{ color: '#555' }}>Remise</span>
              <span style={{ fontWeight: 'bold', color: '#dc2626' }}>- {fmt(vente.total_remise)} FCFA</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2.5mm 4mm', borderBottom: '0.5px solid #ccc', backgroundColor: '#f9fafb' }}>
            <span style={{ fontWeight: 'bold', fontSize: '10px' }}>TOTAL</span>
            <span style={{ fontWeight: 'bold', fontSize: '10px' }}>{fmt(vente.total_net)} FCFA</span>
          </div>
          {totalEspeces > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
              <span style={{ color: '#555' }}>Espèces</span>
              <span style={{ fontWeight: 'bold', color: '#16a34a' }}>{fmt(totalEspeces)} FCFA</span>
            </div>
          )}
          {totalMM > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 4mm', borderBottom: '0.5px solid #ccc' }}>
              <span style={{ color: '#555' }}>Mobile Money</span>
              <span style={{ fontWeight: 'bold', color: '#16a34a' }}>{fmt(totalMM)} FCFA</span>
            </div>
          )}
          {totalCredit > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2.5mm 4mm', backgroundColor: '#fef2f2' }}>
              <span style={{ fontWeight: 'bold', color: '#dc2626' }}>RESTE À PAYER</span>
              <span style={{ fontWeight: 'bold', color: '#dc2626' }}>{fmt(totalCredit)} FCFA</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Mentions légales + signatures ── */}
      <div style={{
        fontSize: '9px',
        marginTop: '2mm',
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
      }}>
        {boutique.mention_legale && (
          <div style={{ textAlign: 'center', fontStyle: 'italic', marginBottom: '1mm' }}>
            {boutique.mention_legale}
          </div>
        )}
        <div style={{ textAlign: 'center', fontStyle: 'italic', marginBottom: '3mm' }}>
          Les marchandises vendues ne sont ni reprises, ni échangées
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontStyle: 'italic' }}>
          <span>Le Vendeur</span>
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
        <span>Merci pour votre achat !</span>
        <span>{vente.numero_facture}</span>
      </div>
    </div>
  )
})

RecuImprimable.displayName = 'RecuImprimable'
export default RecuImprimable