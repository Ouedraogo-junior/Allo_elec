// src/pages/approvisionnements/components/RecuApprovisionnement.tsx
import { forwardRef } from 'react'
import type { Approvisionnement } from '@/api/approvisionnements'
import type { Boutique } from '@/contexts/BoutiqueContext'
import { formatDate } from '@/utils/format'

interface Props {
  appro: Approvisionnement
  boutique: Boutique
  logoBase64?: string | null
}

// ─── Utilitaires ──────────────────────────────────────────────────────────────

const fmt = (n: number) => Number(n).toLocaleString('fr-FR')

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

const RecuApprovisionnement = forwardRef<HTMLDivElement, Props>(({ appro, boutique, logoBase64 }, ref) => {
  const lignes       = appro.lignes ?? []
  const totalGeneral = lignes.reduce((s, l) => s + Number(l.prix_achat) * l.quantite, 0)

  const montantLettre = numberToWords(Math.round(totalGeneral))
  const montantLettreCapitalized = montantLettre.charAt(0).toUpperCase() + montantLettre.slice(1) + ' FCFA'

  return (
    <div
      ref={ref}
      id="recu-appro-print"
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

          {/* Référence sous les infos boutique */}
          <div style={{ marginTop: '2mm', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px' }}>
            {/* <span style={{ fontSize: '10px', color: '#555' }}>{appro.reference}</span> */}
            <span style={{
              padding: '1px 7px',
              border: '1.5px solid #16a34a',
              color: '#16a34a',
              fontWeight: 'bold',
              fontSize: '10px',
              borderRadius: '3px',
              textTransform: 'uppercase',
            }}>
              Validé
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
          BON D'ENTRÉE EN STOCK
        </div>
        <div style={{ fontSize: '9px', color: '#555', marginTop: '0.5mm' }}>
          Réf : <strong>{appro.reference}</strong>
        </div>
      </div>

      {/* ── Infos fournisseur + opérateur ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2mm',
        marginBottom: '3mm',
        fontSize: '10px',
        border: '1px solid #ddd',
        borderRadius: '2mm',
        padding: '2mm 3mm',
      }}>
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '1mm', fontSize: '9px', color: '#555', textTransform: 'uppercase' }}>
            Fournisseur
          </div>
          <div><strong>{appro.fournisseur.nom}</strong></div>
          {appro.fournisseur.telephone  && <div>Tél : {appro.fournisseur.telephone}</div>}
          {appro.fournisseur.provenance && <div>Provenance : {appro.fournisseur.provenance}</div>}
          {appro.fournisseur.adresse    && <div>Adresse : {appro.fournisseur.adresse}</div>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '1mm', fontSize: '9px', color: '#555', textTransform: 'uppercase' }}>
            Enregistré par
          </div>
          <div><strong>{appro.user.prenom} {appro.user.nom}</strong></div>
          <div style={{ marginTop: '1mm' }}>Date : <strong>{formatDate(appro.created_at)}</strong></div>
          {appro.note && <div style={{ marginTop: '1mm', fontStyle: 'italic', color: '#666' }}>{appro.note}</div>}
        </div>
      </div>

      {/* ── Tableau articles ── */}
      <div style={{ flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
          <thead>
            <tr>
              <th style={thStyle({ width: '5mm' })}>N°</th>
              <th style={thStyle({})}>Article</th>
              <th style={thStyle({ width: '10mm' })}>Qté</th>
              <th style={thStyle({ width: '22mm' })}>Prix achat</th>
              <th style={thStyle({ width: '24mm' })}>Total</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, i) => {
              const designation = l.variante?.produit?.designation ?? '—'
              const attributs   = l.variante?.attributs && Object.keys(l.variante.attributs).length > 0
                ? Object.values(l.variante.attributs).join(' / ')
                : ''
              const label = attributs ? `${designation} (${attributs})` : designation
              const total = Number(l.prix_achat) * l.quantite

              return (
                <tr key={l.id}>
                  <td style={tdStyle({ textAlign: 'center' })}>{i + 1}</td>
                  <td style={tdStyle({})}>{label}</td>
                  <td style={tdStyle({ textAlign: 'center' })}>{l.quantite}</td>
                  <td style={tdStyle({ textAlign: 'right' })}>{fmt(Number(l.prix_achat))}</td>
                  <td style={tdStyle({ textAlign: 'right' })}>{fmt(total)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── Pied : bloc gauche (montant en lettres) + bloc droit (total) ── */}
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
              Entrée arrêtée à la somme de :
            </div>
            <div style={{ fontSize: '8px', color: '#444' }}>
              {montantLettreCapitalized}
            </div>
          </div>
        </div>

        {/* Droite : total général */}
        <div style={{ width: '55mm', fontSize: '9px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2.5mm 4mm', backgroundColor: '#f9fafb', borderBottom: '0.5px solid #ccc' }}>
            <span style={{ fontWeight: 'bold', fontSize: '10px' }}>TOTAL GÉNÉRAL</span>
            <span style={{ fontWeight: 'bold', fontSize: '10px' }}>{fmt(totalGeneral)} FCFA</span>
          </div>
          <div style={{ padding: '2mm 4mm', fontSize: '8px', color: '#555' }}>
            {lignes.length} article{lignes.length > 1 ? 's' : ''}
            {' · '}
            {lignes.reduce((s, l) => s + l.quantite, 0)} unité{lignes.reduce((s, l) => s + l.quantite, 0) > 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* ── Signatures ── */}
      <div style={{
        fontSize: '9px',
        marginTop: '4mm',
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
      }}>
        {boutique.mention_legale && (
          <div style={{ textAlign: 'center', fontStyle: 'italic', marginBottom: '1mm' }}>
            {boutique.mention_legale}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontStyle: 'italic' }}>
          <span>Le Responsable</span>
          <span>Le Fournisseur</span>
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
        <span>Bon d'entrée en stock</span>
        <span>{appro.reference}</span>
      </div>
    </div>
  )
})

RecuApprovisionnement.displayName = 'RecuApprovisionnement'
export default RecuApprovisionnement