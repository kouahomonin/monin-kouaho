import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Crown,
  Diamond,
  Globe2,
  Headphones,
  LockKeyhole,
  Menu,
  Play,
  Plus,
  Radio,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  WalletCards,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

type Page = 'accueil' | 'ecouter' | 'boutique' | 'coffre'
type AccessMode = 'courant' | 'premium' | 'exclusif'

type Video = {
  id: number
  title: string
  platform: 'YouTube' | 'Instagram' | 'Facebook'
  youtubeId: string
  accessMode: AccessMode
  priceCents: number
  createdAt?: string
}

const fallbackVideos: Video[] = [
  { id: 1, title: '10 commandements de notre père céleste', platform: 'YouTube', youtubeId: '6d1ewX78rrw', accessMode: 'courant', priceCents: 299 },
  { id: 2, title: 'Retour dans le futur', platform: 'YouTube', youtubeId: 'dQw4w9WgXcQ', accessMode: 'premium', priceCents: 999 },
  { id: 3, title: 'Lettre à une femme', platform: 'Instagram', youtubeId: '9bZkp7q19f0', accessMode: 'courant', priceCents: 299 },
  { id: 4, title: 'Prototype casque vidéo connecté', platform: 'YouTube', youtubeId: 'kJQP7kiw5Fk', accessMode: 'premium', priceCents: 999 },
  { id: 5, title: "Plug m'a dit fait le move", platform: 'Facebook', youtubeId: 'RgKAFK5djSk', accessMode: 'courant', priceCents: 299 },
  { id: 6, title: 'Président roi', platform: 'YouTube', youtubeId: 'OPf0YbXqDm0', accessMode: 'exclusif', priceCents: 2499 },
  { id: 7, title: 'Général au rapport', platform: 'Instagram', youtubeId: '09R8_2nJtjg', accessMode: 'premium', priceCents: 999 },
  { id: 8, title: 'Ta beauté me rend fou', platform: 'YouTube', youtubeId: 'hT_nvWreIhg', accessMode: 'courant', priceCents: 299 },
]

const navItems: { id: Page; label: string }[] = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'ecouter', label: 'Écouter' },
  { id: 'boutique', label: 'Boutique' },
  { id: 'coffre', label: 'Coffre' },
]

export const Route = createFileRoute('/')({ component: StorePage })

function formatPrice(cents: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

function extractYouTubeId(value: string) {
  const match = value.match(/(?:v=|be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{6,20})/)
  return match?.[1] ?? (/^[a-zA-Z0-9_-]{6,20}$/.test(value) ? value : null)
}

function StorePage() {
  const [page, setPage] = useState<Page>('accueil')
  const [videos, setVideos] = useState<Video[]>(fallbackVideos)
  const [current, setCurrent] = useState<Video | null>(null)
  const [filter, setFilter] = useState<'all' | AccessMode>('all')
  const [owner, setOwner] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<Video | null>(null)
  const [vaultOpen, setVaultOpen] = useState(false)

  useEffect(() => {
    fetch('/api/videos')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((items: Video[]) => setVideos(items.length ? items : fallbackVideos))
      .catch(() => setVideos(fallbackVideos))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const filteredVideos = useMemo(
    () => (filter === 'all' ? videos : videos.filter((video) => video.accessMode === filter)),
    [filter, videos],
  )

  function navigate(nextPage: Page) {
    setPage(nextPage)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function playVideo(video: Video) {
    setCurrent(video)
    navigate('ecouter')
    setToast('Lecture lancée sur le site')
  }

  async function shareVideo(video: Video) {
    const link = `${window.location.origin}${window.location.pathname}?watch=${video.youtubeId}`
    try {
      await navigator.clipboard.writeText(link)
      setToast('Lien copié dans le presse-papiers')
    } catch {
      setToast(link)
    }
  }

  async function addVideo(input: Omit<Video, 'id'>) {
    try {
      const response = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error()
      const created = (await response.json()) as Video
      setVideos((items) => [created, ...items])
      setCurrent(created)
      setToast('Nouveau clip publié')
      return true
    } catch {
      const localVideo = { ...input, id: Date.now() }
      setVideos((items) => [localVideo, ...items])
      setCurrent(localVideo)
      setToast('Clip ajouté pour cette session')
      return true
    }
  }

  async function deleteVideo(video: Video) {
    try {
      await fetch(`/api/videos?id=${video.id}`, { method: 'DELETE' })
    } finally {
      setVideos((items) => items.filter((item) => item.id !== video.id))
      if (current?.id === video.id) setCurrent(null)
      setDeleteTarget(null)
      setToast('Vidéo supprimée')
    }
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('accueil')} aria-label="Retour à l'accueil">
          <span className="brand-mark"><span>V</span></span>
          <span className="brand-copy">VIGS BABY <strong>WOOJER</strong></span>
        </button>

        <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Navigation principale">
          {navItems.map((item) => (
            <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button className="owner-toggle" data-active={owner} onClick={() => { setOwner((value) => !value); setToast(owner ? 'Mode propriétaire désactivé' : 'Mode propriétaire activé') }}>
            <span className="status-dot" /> Propriétaire {owner ? 'ON' : 'OFF'}
          </button>
          <button className="primary-button compact" onClick={() => { navigate('ecouter'); if (!owner) setOwner(true) }}>
            <Plus size={15} /> Ajouter
          </button>
          <button className="menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Ouvrir le menu">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        {page === 'accueil' && <HomePage videos={videos} onListen={() => navigate('ecouter')} onShop={() => navigate('boutique')} onPlay={playVideo} />}
        {page === 'ecouter' && (
          <ListenPage
            videos={filteredVideos}
            loading={loading}
            current={current}
            filter={filter}
            owner={owner}
            onFilter={setFilter}
            onPlay={playVideo}
            onShare={shareVideo}
            onAdd={addVideo}
            onDelete={(video) => owner ? setDeleteTarget(video) : setToast('Active le mode propriétaire')}
          />
        )}
        {page === 'boutique' && <ShopPage onToast={setToast} />}
        {page === 'coffre' && <VaultPage open={vaultOpen} onOpen={() => setVaultOpen(true)} onToast={setToast} />}
      </main>

      <footer>
        <div><span className="brand-mark small"><span>V</span></span><strong>VIGS BABY WOOJER</strong></div>
        <p>Musique indépendante. Vision sans détour.</p>
        <span>© 2026 — Tous droits réservés</span>
      </footer>

      {deleteTarget && (
        <Modal onClose={() => setDeleteTarget(null)}>
          <div className="modal-icon danger"><Trash2 /></div>
          <p className="eyebrow">Confirmation</p>
          <h3>Supprimer ce clip ?</h3>
          <p>« {deleteTarget.title} » sera retiré du catalogue.</p>
          <div className="modal-actions">
            <button className="ghost-button" onClick={() => setDeleteTarget(null)}>Annuler</button>
            <button className="danger-button" onClick={() => deleteVideo(deleteTarget)}>Supprimer</button>
          </div>
        </Modal>
      )}

      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  )
}

function HomePage({ videos, onListen, onShop, onPlay }: { videos: Video[]; onListen: () => void; onShop: () => void; onPlay: (video: Video) => void }) {
  return (
    <>
      <section className="hero section-pad">
        <div className="hero-copy reveal">
          <div className="eyebrow"><span /> Artiste indépendant · Paris</div>
          <h1>VIGS BABY<br /><em>WOOJER</em></h1>
          <p className="hero-lead">Des clips sans filtre. Une énergie royale. Entre dans l’univers officiel et écoute chaque sortie directement ici.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={onListen}><Play size={17} fill="currentColor" /> Écouter maintenant</button>
            <button className="text-button" onClick={onShop}>Voir la boutique <ArrowUpRight size={17} /></button>
          </div>
          <div className="hero-stats">
            <div><strong>{String(videos.length).padStart(2, '0')}</strong><span>Clips disponibles</span></div>
            <div><strong>03</strong><span>Niveaux d’accès</span></div>
            <div><strong>24/7</strong><span>Lecture directe</span></div>
          </div>
        </div>

        <div className="hero-art reveal delay-1" aria-label="Monogramme VIGS Baby Woojer">
          <div className="sun-disc" />
          <div className="portrait-card">
            <div className="portrait-noise" />
            <span className="portrait-v">V</span>
            <div className="vertical-copy">BABY WOOJER — 2026</div>
            <div className="edition-stamp">ÉDITION<br /><strong>OR</strong></div>
          </div>
          <div className="floating-note"><Radio size={15} /><span>En direct</span><strong>Nouvelle fréquence</strong></div>
        </div>
      </section>

      <section className="manifesto section-pad">
        <p className="eyebrow">La sélection</p>
        <div className="section-heading">
          <h2>À écouter<br />sans attendre.</h2>
          <button className="circle-button" onClick={onListen}><ArrowDownRight /></button>
        </div>
        <div className="featured-grid">
          {videos.slice(0, 3).map((video, index) => <FeaturedCard key={video.id} video={video} index={index} onPlay={onPlay} />)}
        </div>
      </section>

      <section className="quote-band">
        <Sparkles size={28} />
        <p>« On ne suit pas le courant.<br /><strong>On crée la fréquence.</strong> »</p>
        <span>V.B.W.</span>
      </section>
    </>
  )
}

function FeaturedCard({ video, index, onPlay }: { video: Video; index: number; onPlay: (video: Video) => void }) {
  return (
    <article className={`featured-card tone-${index + 1}`} onClick={() => onPlay(video)}>
      <img src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" />
      <div className="card-shade" />
      <span className="card-number">0{index + 1}</span>
      <button className="play-orb" aria-label={`Lire ${video.title}`}><Play fill="currentColor" /></button>
      <div className="featured-meta"><span>{video.platform}</span><h3>{video.title}</h3></div>
    </article>
  )
}

function ListenPage(props: {
  videos: Video[]
  loading: boolean
  current: Video | null
  filter: 'all' | AccessMode
  owner: boolean
  onFilter: (filter: 'all' | AccessMode) => void
  onPlay: (video: Video) => void
  onShare: (video: Video) => void
  onAdd: (video: Omit<Video, 'id'>) => Promise<boolean>
  onDelete: (video: Video) => void
}) {
  const { videos, loading, current, filter, owner, onFilter, onPlay, onShare, onAdd, onDelete } = props
  const [mode, setMode] = useState<AccessMode>('courant')
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [platform, setPlatform] = useState<Video['platform']>('YouTube')
  const [error, setError] = useState('')

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const youtubeId = extractYouTubeId(url.trim())
    if (!youtubeId) {
      setError('Ajoute un lien YouTube valide ou un identifiant vidéo.')
      return
    }
    setError('')
    await onAdd({
      title: title.trim() || 'Nouveau clip VIGS',
      platform,
      youtubeId,
      accessMode: mode,
      priceCents: mode === 'courant' ? 299 : mode === 'premium' ? 999 : 2499,
    })
    setUrl('')
    setTitle('')
  }

  return (
    <div className="page-wrap section-pad">
      <div className="page-intro">
        <div><p className="eyebrow">Studio de diffusion</p><h1>Écouter.</h1></div>
        <p>Choisis un clip, partage-le ou publie une nouvelle vidéo depuis tes réseaux.</p>
      </div>

      <section className="player-shell">
        <div className="player-screen">
          {current ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${current.youtubeId}?autoplay=1`} title={current.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <div className="player-empty"><button><Play fill="currentColor" /></button><strong>Sélectionne un clip</strong><span>Lecture directe, sans quitter le site</span></div>
          )}
        </div>
        <div className="now-playing">
          <div className="equalizer"><i /><i /><i /><i /></div>
          <div><span>En lecture</span><strong>{current?.title ?? 'Aucune vidéo sélectionnée'}</strong></div>
          {current && <><span className={`access-pill ${current.accessMode}`}>{current.accessMode}</span><strong className="now-price">{formatPrice(current.priceCents)}</strong><button className="icon-button" onClick={() => onShare(current)}><Share2 size={17} /></button></>}
        </div>
      </section>

      <section className="publish-panel">
        <div className="publish-heading"><div><p className="eyebrow">Publication</p><h2>Ajouter un clip</h2></div><span className="owner-note"><span className={owner ? 'online' : ''} /> {owner ? 'Mode propriétaire actif' : 'Mode aperçu'}</span></div>
        <form onSubmit={submit}>
          <div className="mode-picker">
            {(['courant', 'premium', 'exclusif'] as AccessMode[]).map((item) => (
              <button type="button" key={item} className={mode === item ? 'selected' : ''} onClick={() => setMode(item)}>
                {item === 'courant' ? <Globe2 /> : item === 'premium' ? <Crown /> : <Diamond />}
                <span><strong>{item}</strong><small>{item === 'courant' ? 'Visible par tous' : item === 'premium' ? 'Accès membres' : 'Pièce rare'}</small></span>
              </button>
            ))}
          </div>
          <div className="publish-fields">
            <label><span>Lien vidéo</span><input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="youtube.com/watch?v=..." /></label>
            <label><span>Titre</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nom du clip" /></label>
            <label><span>Plateforme</span><select value={platform} onChange={(event) => setPlatform(event.target.value as Video['platform'])}><option>YouTube</option><option>Instagram</option><option>Facebook</option></select></label>
            <button className="primary-button publish-submit" type="submit"><Send size={16} /> Publier</button>
          </div>
          {error && <p className="form-error">{error}</p>}
        </form>
      </section>

      <section className="catalogue">
        <div className="catalogue-head"><div><p className="eyebrow">Playlist reliée</p><h2>Les clips</h2></div><div className="filter-row">
          {(['all', 'courant', 'premium', 'exclusif'] as const).map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => onFilter(item)}>{item === 'all' ? 'Tous' : item}</button>)}
        </div></div>
        {loading ? <div className="video-grid">{Array.from({ length: 8 }).map((_, index) => <div className="video-skeleton" key={index} />)}</div> : videos.length ? (
          <div className="video-grid">{videos.map((video) => <VideoCard key={video.id} video={video} owner={owner} onPlay={onPlay} onShare={onShare} onDelete={onDelete} />)}</div>
        ) : <div className="empty-state"><Headphones /><h3>Aucun clip dans cette sélection</h3><p>Change le filtre ou publie une nouvelle vidéo.</p></div>}
      </section>
    </div>
  )
}

function VideoCard({ video, owner, onPlay, onShare, onDelete }: { video: Video; owner: boolean; onPlay: (video: Video) => void; onShare: (video: Video) => void; onDelete: (video: Video) => void }) {
  return (
    <article className="video-card">
      <button className="video-thumb" onClick={() => onPlay(video)}>
        <img src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" />
        <span className="platform-tag">{video.platform}</span>
        <span className="play-orb small"><Play fill="currentColor" /></span>
      </button>
      <div className="video-card-body">
        <span className={`access-pill ${video.accessMode}`}>{video.accessMode}</span>
        <h3>{video.title}</h3>
        <div><strong>{formatPrice(video.priceCents)}</strong><span className="card-actions"><button onClick={() => onShare(video)} aria-label="Partager"><Share2 /></button>{owner && <button onClick={() => onDelete(video)} aria-label="Supprimer"><Trash2 /></button>}</span></div>
      </div>
    </article>
  )
}

function ShopPage({ onToast }: { onToast: (message: string) => void }) {
  const offers = [
    { icon: <Play />, label: 'À l’unité', price: '2,99 €', suffix: 'par clip', text: 'Choisis exactement le morceau qui te parle.', dark: false },
    { icon: <Crown />, label: 'Premium', price: '9,99 €', suffix: 'par mois', text: 'Accès illimité aux clips premium et aux avant-premières.', dark: true },
    { icon: <Diamond />, label: 'Diamond', price: '24,99 €', suffix: 'par mois', text: 'Le coffre complet, les exclusivités et les futures sorties.', dark: false },
  ]
  return (
    <div className="page-wrap section-pad shop-page">
      <div className="page-intro"><div><p className="eyebrow">Accès privilégié</p><h1>Boutique.</h1></div><p>Entre dans le cercle. Chaque formule soutient directement la création indépendante.</p></div>
      <div className="pricing-grid">
        {offers.map((offer) => <article key={offer.label} className={offer.dark ? 'featured' : ''}><div className="offer-icon">{offer.icon}</div><p className="eyebrow">{offer.label}</p><h2>{offer.price}</h2><span>{offer.suffix}</span><p>{offer.text}</p><ul><li><Check /> Lecture directe</li><li><Check /> Qualité HD</li><li><Check /> Accès immédiat</li></ul><button onClick={() => onToast(`Option ${offer.label} sélectionnée`)}>Choisir <ChevronRight /></button></article>)}
      </div>
      <div className="pack-banner"><div><ShoppingBag /><span><strong>Pack 10 Best</strong>La sélection essentielle en un seul achat.</span></div><strong>19,99 €</strong><button onClick={() => onToast('Pack 10 Best sélectionné')}>Découvrir <ArrowUpRight /></button></div>
    </div>
  )
}

function VaultPage({ open, onOpen, onToast }: { open: boolean; onOpen: () => void; onToast: (message: string) => void }) {
  const [showModal, setShowModal] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function unlock(event: React.FormEvent) {
    event.preventDefault()
    if (password === '19841984') {
      onOpen(); setShowModal(false); setError(''); setPassword(''); onToast('Coffre déverrouillé')
    } else setError('Code incorrect. Réessaie.')
  }

  return (
    <div className="page-wrap section-pad vault-page">
      <div className="page-intro"><div><p className="eyebrow">Espace privé</p><h1>Le coffre.</h1></div><p>Un aperçu confidentiel des revenus du store, réservé au propriétaire.</p></div>
      <section className={`vault-card ${open ? 'is-open' : ''}`}>
        <div className="vault-decoration"><span>V</span></div>
        <div className="vault-content">
          <div className="vault-icon">{open ? <WalletCards /> : <LockKeyhole />}</div>
          <p className="eyebrow">{open ? 'Solde disponible' : 'Accès sécurisé'}</p>
          <h2>{open ? '3 847,00 €' : 'Zone propriétaire'}</h2>
          <p>{open ? 'Dernière mise à jour : aujourd’hui' : 'Déverrouille le tableau de bord pour consulter le solde.'}</p>
          {open ? <button className="primary-button" onClick={() => onToast('Demande de virement enregistrée')}>Tout retirer <ArrowUpRight /></button> : <button className="primary-button" onClick={() => setShowModal(true)}>Déverrouiller <ChevronRight /></button>}
        </div>
      </section>
      <p className="vault-disclaimer">Interface de démonstration — aucun paiement ni virement réel n’est traité.</p>
      {showModal && <Modal onClose={() => setShowModal(false)}><form onSubmit={unlock}><div className="modal-icon"><LockKeyhole /></div><p className="eyebrow">Authentification</p><h3>Ouvrir le coffre</h3><p>Saisis le code propriétaire.</p><label className="modal-field"><span>Code secret</span><input autoFocus type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="ghost-button" onClick={() => setShowModal(false)}>Annuler</button><button className="primary-button" type="submit">Ouvrir</button></div></form></Modal>}
    </div>
  )
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="modal-card"><button className="modal-close" onClick={onClose}><X /></button>{children}</div></div>
}
