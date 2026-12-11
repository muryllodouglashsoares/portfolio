/**
 * Barra de navegador do mockup, compartilhada pelo card e pela apresentação ampliada.
 * `label` substitui o rótulo gerado a partir do título (usado por projetos sem
 * endereço público, para a barra não sugerir um site que não existe).
 */
export function BrowserChrome({ title, label }: { title: string; label?: string }) {
  return (
    <div className="browser-bar">
      <div>
        <i />
        <i />
        <i />
      </div>
      <span>{label ?? `${title.toLowerCase().replace(/\s+/g, "-")}.app`}</span>
      <b />
    </div>
  )
}
