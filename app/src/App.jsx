import { useEffect, useState } from 'react'
import { getDestinatii, patchVizitat, postDestinatie, stergeDestinatie } from './api/destinatii.js'
import BaraCont from './components/BaraCont.jsx'
import Cautare from './components/Cautare.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import Rezumat from './components/Rezumat.jsx'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import { getNevizitate } from './utils/destinatii.js'
import './App.css'

function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
  }
  return `Operația nu a reușit: ${error.message}`
}

export default function App() {
  const [sesiune, setSesiune] = useState(citesteSesiune)
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState('')
  const [eroareActiune, setEroareActiune] = useState('')
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')

  useEffect(() => {
    let efectActiv = true

    async function incarcaDestinatii() {
      setIncarcare(true)
      setEroare('')

      try {
        const rezultat = await getDestinatii()
        if (!efectActiv) return
        setDestinatii(Array.isArray(rezultat) ? rezultat : rezultat.data || [])
      } catch (error) {
        if (efectActiv) {
          setEroare(error.message)
        }
      } finally {
        if (efectActiv) {
          setIncarcare(false)
        }
      }
    }

    incarcaDestinatii()

    return () => {
      efectActiv = false
    }
  }, [])

  function handleIntrare(token, email) {
    const noua = { rol: 'utilizator', email, token }
    scrieSesiune(noua)
    setSesiune(noua)
    setEroareActiune('')
  }

  function handleVizitator() {
    const noua = { rol: 'vizitator' }
    scrieSesiune(noua)
    setSesiune(noua)
    setEroareActiune('')
  }

  function handleIesire() {
    stergeSesiune()
    setSesiune(null)
    setEroareActiune('')
  }

  if (!sesiune) {
    return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
  }

  const autentificat = sesiune.rol === 'utilizator'

  async function handleToggleVisit(id) {
    const destinatie = destinatii.find((item) => item.id === id)
    if (!destinatie) return

    setEroareActiune('')

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      setDestinatii((listaCurenta) =>
        listaCurenta.map((item) => (item.id === id ? salvata : item))
      )
    } catch (error) {
      setEroareActiune(explica(error))
    }
  }

  async function handleAdd(destinatieNoua) {
    setSeTrimite(true)
    setEroareActiune('')

    try {
      const salvata = await postDestinatie(destinatieNoua, sesiune.token)
      setDestinatii((listaCurenta) => [...listaCurenta, salvata])
      return true
    } catch (error) {
      setEroareActiune(explica(error))
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleDelete(id) {
    setEroareActiune('')

    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((listaCurenta) => listaCurenta.filter((item) => item.id !== id))
    } catch (error) {
      setEroareActiune(explica(error))
    }
  }

  const nevizitate = getNevizitate(destinatii)
  const zileDeVizitat = nevizitate.reduce((total, destinatie) => total + destinatie.zile, 0)
  const textCautat = cautare.trim().toLowerCase()
  const destinatiiAfisate = destinatii.filter(
    (destinatie) =>
      destinatie.oras.toLowerCase().includes(textCautat) ||
      destinatie.tara.toLowerCase().includes(textCautat)
  )

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />

      {eroareActiune && <p className="stare eroare">{eroareActiune}</p>}

      {incarcare ? (
        <p className="stare">Se încarcă destinațiile...</p>
      ) : eroare ? (
        <p className="stare eroare">Nu s-au putut încărca destinațiile: {eroare}</p>
      ) : (
        <>
          <Rezumat total={destinatii.length} nevizitate={nevizitate.length} zile={zileDeVizitat} />

          {autentificat ? (
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          ) : (
            <p className="doar-citire">
              Ești vizitator. Intră în cont ca să adaugi, să marchezi sau să ștergi destinații.
            </p>
          )}

          <Cautare valoare={cautare} onChange={setCautare} />
          <PanouStatistici />

          {destinatiiAfisate.length > 0 ? (
            <ListaDestinatii
              destinatii={destinatiiAfisate}
              onToggle={handleToggleVisit}
              onSterge={handleDelete}
              autentificat={autentificat}
            />
          ) : destinatii.length === 0 ? (
            <p className="gol">Nu există destinații. Adaugă una folosind formularul.</p>
          ) : (
            <p className="gol">Niciun rezultat pentru „{cautare.trim()}”.</p>
          )}
        </>
      )}
    </main>
  )
}
