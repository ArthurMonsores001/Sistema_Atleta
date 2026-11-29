import { useState } from 'react'
import { useApp } from './store/AppContext.tsx'
import { Header } from './components/Header.tsx'
import { Sidebar } from './components/Sidebar.tsx'
import { PinDialog } from './components/PinDialog.tsx'
import { NovoJogadorDialog } from './components/NovoJogadorDialog.tsx'
import { Elenco } from './pages/Elenco.tsx'
import { Jogador } from './pages/Jogador.tsx'

export default function App() {
  const { estado } = useApp()
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [pinAberto, setPinAberto] = useState(false)
  const [novoAberto, setNovoAberto] = useState(false)
  const jogador = estado.jogadores.find((j) => j.id === selecionado)

  function abrir(id: string | null) {
    setSelecionado(id)
    if (window.matchMedia('(max-width: 900px)').matches) {
      requestAnimationFrame(() => document.getElementById('conteudo')?.scrollIntoView({ block: 'start' }))
    }
  }

  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header onPedirPsicologo={() => setPinAberto(true)} />
      <div className="layout">
        <Sidebar selecionado={jogador?.id} onAbrir={abrir} onCadastrar={() => setNovoAberto(true)} />
        <main id="conteudo" className="conteudo" tabIndex={-1}>
          {jogador ? (
            <Jogador
              key={jogador.id}
              jogador={jogador}
              onPedirPsicologo={() => setPinAberto(true)}
              onExcluido={() => abrir(null)}
            />
          ) : (
            <Elenco onAbrir={abrir} />
          )}
        </main>
      </div>
      <footer className="rodape">
        <p>Elenco fictício para demonstração. Os dados ficam salvos só neste navegador.</p>
        <p>
          Os perfis de acesso são simulados na interface. Numa versão real, o controle precisa ser feito no servidor, com
          login por profissional, porque as notas psicológicas são dados sensíveis (LGPD).
        </p>
      </footer>
      <PinDialog aberto={pinAberto} onFechar={() => setPinAberto(false)} />
      <NovoJogadorDialog aberto={novoAberto} onFechar={() => setNovoAberto(false)} onCriado={abrir} />
    </>
  )
}
