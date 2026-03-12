

## Integrar identidade visual do Brand Book

O PDF é o Brand Book oficial do Tea Mind Business Hub. As duas imagens são variantes do logo (verde escuro e dourado). O plano é alinhar o diagnóstico com a identidade visual oficial.

### Mudanças

#### 1. Copiar logos para o projeto
- Copiar `Tea_Hub_Logo.png` (verde) para `src/assets/tea-hub-logo.png` — uso primário nas telas
- Copiar `Tea_Hub_Logo_2.png` (dourado) para `src/assets/tea-hub-logo-gold.png` — uso na tela de resultado

#### 2. Atualizar paleta de cores (`src/index.css`)
Alinhar com o Brand Book:
- **Deep Strategic Green** `#1C2B22` → foreground/dark
- **Gold** `#C6A75E` → accent (já próximo, ajustar valor exato)
- **Editorial Off White** `#F3EFE7` → background
- **Midnight Blue** → variante dark mode
- Manter tipografia atual (Cormorant Garamond + Inter) — já alinhada com o Brand Book

#### 3. Substituir ícone Leaf pelo logo real
- **WelcomeScreen**: Trocar `<Leaf>` dentro do círculo pelo logo verde importado
- **ConversationalFlow**: Adicionar logo pequeno no header, substituindo o texto "Tea Mind Business Hub"
- **ResultScreen**: Trocar `<Leaf>` pelo logo dourado no header do resultado

#### 4. Ajustar tom visual
- Remover `bg-primary/10` circle wrapper — o logo já tem presença própria
- Aumentar tamanho do logo para ~80px na welcome, ~40px no header do fluxo, ~60px no resultado

### Arquivos alterados
- `src/index.css` — paleta ajustada ao Brand Book
- `src/components/diagnostic/WelcomeScreen.tsx` — logo real + cores
- `src/components/diagnostic/ConversationalFlow.tsx` — logo no header
- `src/components/diagnostic/ResultScreen.tsx` — logo dourado

