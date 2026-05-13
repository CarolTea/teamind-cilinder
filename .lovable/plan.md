## Atualizar links e preços das três Especializações

Vou atualizar `src/lib/diagnosticEngine.ts` com os dados que você passou.

### Mudanças por programa

**`esp_eventos`** (Especialização em Eventos com Chá)
- `price`: `R$ 1.530` → `R$ 1.520`
- `installments`: adicionar `12x R$ 161,87 ou à vista com desconto`
- `link`: adicionar `https://pay.hotmart.com/L104513681S?off=7fonwm91`

**`esp_harm`** (Especialização em Harmonização com Chás)
- `price`: `R$ 1.530` → `R$ 1.620`
- `installments`: adicionar `12x R$ 172,51 ou à vista com desconto`
- `link`: adicionar `https://pay.hotmart.com/W104514736G`

**`esp_neuro`** (Especialização em Neurogastronomia)
- `price`: manter `R$ 1.997`
- `installments`: adicionar `12x R$ 212,66 ou à vista com desconto`
- `link`: adicionar `https://pay.hotmart.com/Q104515097L?off=ibi91ill`

### Cards "Você também pode começar por aqui" (referências cruzadas)
Como mudaram os preços de Eventos e Harmonização, atualizar também as menções nos `secondary` de outros programas:
- `R$ 1.530` para Eventos → `R$ 1.520`
- `R$ 1.530` para Harmonização → `R$ 1.620`

(aparecem em `esp_eventos`, `esp_harm`, `esp_neuro`)

---

## Programas sem link ou sem preço de venda

Auditando os outros programas, encontrei estes casos que **ainda precisam de link/preço** para que o botão CTA leve direto à compra:

1. **Combo Tea Mind IAs — Plano Anual** (`ias_combo`) — `R$ 998/ano`, sem link e sem parcelamento.
2. **Tea Mind | Sensory AI** (`ia_sensory`) — `R$ 75/mês`, sem link.
3. **Tea Mind | Blend AI** (`ia_blender`) — `R$ 75/mês`, sem link.
4. **Tea Mind | Business AI** (`ia_business`) — `R$ 75/mês`, sem link.
5. **Tea Mind Arquitetura Comercial** (`arquitetura`) — preço `Consulte`, sem link. *(Acredito que seja proposital por estar em pré-lançamento — confirma?)*

Os demais (Atuação, Laboratório, Sprint, Full, Livro, Xícara Perfeita, Iced Tea Academy) já estão com link e parcelamento corretos.

**Pode me passar os links e parcelamentos das 4 IAs?** E confirma se Arquitetura Comercial deve continuar como "Consulte" + WhatsApp ou se já tem link de venda.